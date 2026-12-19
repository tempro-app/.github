# tempro-app/.github

Organization-wide files for [tempro](https://github.com/tempro-app), an
open-source booking platform for hair salons and barbershops.

> **Status: early development.**

## Contents

| Path | Purpose |
|---|---|
| `profile/README.md` | Organization profile shown on GitHub |
| `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CLA.md` | Default community health files for every repository |
| `.github/ISSUE_TEMPLATE/`, `.github/PULL_REQUEST_TEMPLATE.md` | Default issue and PR templates |
| `.github/workflows/rust-ci.yml` | Reusable workflow: rustfmt, clippy (`-D warnings`), nextest, cargo-deny |
| `.github/workflows/node-ci.yml` | Reusable workflow: pnpm install, ESLint, typecheck, Vitest, build |
| `.github/workflows/file-length.yml`, `scripts/file-length.mjs` | Reusable workflow: fails when a source file exceeds 600 lines |
| `.github/workflows/ci.yml` | This repository's own CI: tests the shared scripts |

## Using the reusable workflows

```yaml
jobs:
  rust:
    uses: tempro-app/.github/.github/workflows/rust-ci.yml@main
  web:
    uses: tempro-app/.github/.github/workflows/node-ci.yml@main
    with:
      working-directory: web/panel
  file-length:
    uses: tempro-app/.github/.github/workflows/file-length.yml@main
```

### File length limit

Every source file must stay within 600 lines. A repository can tune the check
with an optional `.file-length.json` at its root:

```json
{
  "max_lines": 600,
  "frozen": { "src/legacy.rs": 763 },
  "extra_extensions": ["kt", "kts"]
}
```

- `frozen` lists files that were already over the limit when the check was
  adopted. Each may shrink but never grow, and must be removed once it is back
  within the limit. Never add new entries: split the file instead.
- `extra_extensions` adds to the default ones (`rs`, `ts`, `tsx`, `js`, `jsx`,
  `mjs`, `cjs`, `sql`).

Run it locally from a checkout of this repository next to yours:
`node ../.github/scripts/file-length.mjs .`

### Versioning of the reusable workflows

Callers reference the workflows at `@main` while there are no releases, so a
change here affects every repository at once: keep changes backwards
compatible and protect `main`. Once releases exist, tag them (for example
`v1`) and have callers pin the tag instead of `@main`.

### Pinning third-party actions

Third-party actions that receive write permissions or secrets must be pinned
to a full commit SHA (with the version in a comment), because a moved tag
would run with those privileges. The reusable workflows here only get
`contents: read` and no secrets, so their actions stay on major-version tags
(`@v2`) and are updated by Dependabot. Pin them to SHAs if that changes.

## Running checks

The shared scripts are tested with `node --test "scripts/*.test.mjs"` (Node 24).
Workflow syntax can be checked locally with
[actionlint](https://github.com/rhysd/actionlint): `actionlint .github/workflows/*.yml`.

## License

[GNU Affero General Public License v3.0](LICENSE).
