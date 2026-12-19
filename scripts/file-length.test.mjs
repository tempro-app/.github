import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  DEFAULT_EXTENSIONS,
  DEFAULT_MAX_LINES,
  countLines,
  findViolations,
  isSourceFile,
  parseConfig,
} from './file-length.mjs';

test('countLines handles empty text and a missing final newline', () => {
  assert.equal(countLines(''), 0);
  assert.equal(countLines('a\n'), 1);
  assert.equal(countLines('a\nb'), 2);
  assert.equal(countLines('a\nb\n'), 2);
  assert.equal(countLines('a\r\nb\r\n'), 2);
});

test('a file at the limit passes and one over it fails', () => {
  assert.deepEqual(findViolations([{ path: 'a.rs', lines: 10 }], 10, {}), []);
  const problems = findViolations([{ path: 'a.rs', lines: 11 }], 10, {});
  assert.equal(problems.length, 1);
  assert.match(problems[0], /a\.rs: 11 lines \(limit 10\)/);
});

test('a frozen file may stay at or shrink below its recorded size', () => {
  const frozen = { 'big.rs': 20 };
  assert.deepEqual(findViolations([{ path: 'big.rs', lines: 20 }], 10, frozen), []);
  assert.deepEqual(findViolations([{ path: 'big.rs', lines: 15 }], 10, frozen), []);
});

test('a frozen file fails when it grows', () => {
  const problems = findViolations([{ path: 'big.rs', lines: 21 }], 10, { 'big.rs': 20 });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /must not grow/);
});

test('a frozen file back within the limit must leave the list', () => {
  const problems = findViolations([{ path: 'big.rs', lines: 10 }], 10, { 'big.rs': 20 });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /remove it from "frozen"/);
});

test('a frozen entry for a missing file fails', () => {
  const problems = findViolations([], 10, { 'gone.rs': 20 });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /not found/);
});

test('no config means the defaults', () => {
  assert.deepEqual(parseConfig(undefined), {
    maxLines: DEFAULT_MAX_LINES,
    frozen: {},
    extensions: DEFAULT_EXTENSIONS,
  });
});

test('a config sets the limit, the frozen files and extra extensions', () => {
  const config = parseConfig(
    JSON.stringify({ max_lines: 400, frozen: { 'a.rs': 700 }, extra_extensions: ['kt', 'kts'] }),
  );
  assert.equal(config.maxLines, 400);
  assert.deepEqual(config.frozen, { 'a.rs': 700 });
  assert.deepEqual(config.extensions, [...DEFAULT_EXTENSIONS, 'kt', 'kts']);
});

test('a malformed config is rejected', () => {
  assert.throws(() => parseConfig('{'), /not valid JSON/);
  assert.throws(() => parseConfig('{"max_lines": 0}'), /max_lines/);
  assert.throws(() => parseConfig('{"max_lines": "600"}'), /max_lines/);
  assert.throws(() => parseConfig('{"frozen": {"a.rs": -1}}'), /frozen/);
  assert.throws(() => parseConfig('{"extra_extensions": [".kt"]}'), /extra_extensions/);
  assert.throws(() => parseConfig('{"maxLines": 600}'), /unknown key "maxLines"/);
});

test('only files with a source extension are checked', () => {
  const extensions = ['rs', 'kt'];
  assert.equal(isSourceFile('src/main.rs', extensions), true);
  assert.equal(isSourceFile('App.kt', extensions), true);
  assert.equal(isSourceFile('build.gradle.kts', extensions), false);
  assert.equal(isSourceFile('README.md', extensions), false);
  assert.equal(isSourceFile('rs', extensions), false);
});
