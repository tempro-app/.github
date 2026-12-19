// Fails when a source file of a repository is longer than the line limit.
//
// Usage: node scripts/file-length.mjs [repository-root]   (default: the cwd)
//
// The repository may hold a `.file-length.json` at its root:
//   {
//     "max_lines": 600,                  // optional, default 600
//     "frozen": { "path/file.rs": 763 }, // files already over the limit
//     "extra_extensions": ["kt", "kts"]  // optional, added to the defaults
//   }
//
// A frozen file may keep at most its recorded size and must not grow. Once it
// drops to the limit or below, remove it from "frozen" (the check fails until
// you do, so the exception cannot linger). Never add new entries: split the
// file instead.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_MAX_LINES = 600;
export const DEFAULT_EXTENSIONS = ['rs', 'ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs', 'sql'];
export const CONFIG_FILE = '.file-length.json';

const CONFIG_KEYS = new Set(['max_lines', 'frozen', 'extra_extensions']);

export function countLines(text) {
  if (text === '') return 0;
  const lines = text.split('\n').length;
  return text.endsWith('\n') ? lines - 1 : lines;
}

export function isSourceFile(path, extensions) {
  const dot = path.lastIndexOf('.');
  return dot > path.lastIndexOf('/') && extensions.includes(path.slice(dot + 1));
}

const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;

// text: the content of the config file, or undefined when there is none.
export function parseConfig(text) {
  if (text === undefined) {
    return { maxLines: DEFAULT_MAX_LINES, frozen: {}, extensions: DEFAULT_EXTENSIONS };
  }
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error(`${CONFIG_FILE} is not valid JSON`);
  }
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`${CONFIG_FILE} must hold a JSON object`);
  }
  for (const key of Object.keys(raw)) {
    if (!CONFIG_KEYS.has(key)) throw new Error(`${CONFIG_FILE}: unknown key "${key}"`);
  }
  const { max_lines = DEFAULT_MAX_LINES, frozen = {}, extra_extensions = [] } = raw;
  if (!isPositiveInteger(max_lines)) {
    throw new Error(`${CONFIG_FILE}: max_lines must be a positive integer`);
  }
  if (frozen === null || typeof frozen !== 'object' || Array.isArray(frozen)) {
    throw new Error(`${CONFIG_FILE}: frozen must map paths to line counts`);
  }
  for (const [path, cap] of Object.entries(frozen)) {
    if (!isPositiveInteger(cap)) {
      throw new Error(`${CONFIG_FILE}: frozen["${path}"] must be a positive integer`);
    }
  }
  const validExtension = (ext) => typeof ext === 'string' && /^[a-z0-9]+$/.test(ext);
  if (!Array.isArray(extra_extensions) || !extra_extensions.every(validExtension)) {
    throw new Error(`${CONFIG_FILE}: extra_extensions must be a list like ["kt", "kts"]`);
  }
  return {
    maxLines: max_lines,
    frozen,
    extensions: [...DEFAULT_EXTENSIONS, ...extra_extensions],
  };
}

// files: [{ path, lines }]. Returns one message per problem, empty when fine.
export function findViolations(files, max, frozen) {
  const problems = [];
  const seen = new Set();
  for (const { path, lines } of files) {
    const cap = frozen[path];
    if (cap === undefined) {
      if (lines > max) problems.push(`${path}: ${lines} lines (limit ${max}); split it`);
      continue;
    }
    seen.add(path);
    if (lines > cap) {
      problems.push(`${path}: ${lines} lines, frozen at ${cap}; it must not grow, split it`);
    } else if (lines <= max) {
      problems.push(`${path}: ${lines} lines, now within the limit; remove it from "frozen"`);
    }
  }
  for (const path of Object.keys(frozen)) {
    if (!seen.has(path)) problems.push(`${path}: listed in "frozen" but not found; remove it`);
  }
  return problems;
}

// Tracked files plus new ones not yet added (both minus .gitignore), skipping
// files deleted from the working tree but not yet from the index.
function sourceFiles(root, extensions) {
  const args = ['ls-files', '-z', '--cached', '--others', '--exclude-standard'];
  const out = execFileSync('git', args, { cwd: root, encoding: 'utf8' });
  return [...new Set(out.split('\0'))]
    .filter((path) => isSourceFile(path, extensions) && existsSync(join(root, path)))
    .map((path) => ({ path, lines: countLines(readFileSync(join(root, path), 'utf8')) }));
}

function readConfig(root) {
  const path = join(root, CONFIG_FILE);
  return parseConfig(existsSync(path) ? readFileSync(path, 'utf8') : undefined);
}

// Compares real paths, so running the script through a symlink or a junction
// still counts as running it directly.
const invokedDirectly =
  process.argv[1] !== undefined &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));

if (invokedDirectly) {
  const root = resolve(process.argv[2] ?? '.');
  const { maxLines, frozen, extensions } = readConfig(root);
  const problems = findViolations(sourceFiles(root, extensions), maxLines, frozen);
  if (problems.length > 0) {
    console.error(`File length check failed (max ${maxLines} lines per file):`);
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  console.log(`File length check passed (max ${maxLines} lines per file).`);
}
