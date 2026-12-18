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

## Using the reusable workflows

```yaml
jobs:
  rust:
    uses: tempro-app/.github/.github/workflows/rust-ci.yml@main
  web:
    uses: tempro-app/.github/.github/workflows/node-ci.yml@main
    with:
      working-directory: web/panel
```

## Running checks

This repository has no code. Workflow syntax can be checked locally with
[actionlint](https://github.com/rhysd/actionlint): `actionlint .github/workflows/*.yml`.

## License

[GNU Affero General Public License v3.0](LICENSE).
