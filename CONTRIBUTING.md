# Contributing to tempro

Thanks for your interest in tempro. This guide applies to every repository in
the [tempro-app](https://github.com/tempro-app) organization unless a
repository has its own, more specific `CONTRIBUTING.md`.

## Before you start

1. **Open or find an issue first.** Describe the problem or the feature and
   wait for a maintainer to confirm the approach before writing large changes.
2. **Sign the CLA.** The first time you open a pull request you will be asked
   to accept the [Contributor License Agreement](CLA.md).
3. **Follow the [Code of Conduct](CODE_OF_CONDUCT.md).**

## How we work

- **Test-driven development.** Write a failing test, make it pass with the
  simplest code, then refactor. Pull requests without tests for new behavior
  are not merged.
- **Small, focused pull requests.** One concern per PR. Keep refactors
  separate from behavior changes.
- **Conventional Commits** for commit messages and PR titles:
  `feat(core): add booking policy`, `fix(api): return 404 for unknown slug`.
- **Clean boundaries.** Domain code (`tempro-core`) never depends on IO,
  frameworks or databases. Adapters depend on the domain, not the opposite.
- **No secrets in Git.** Never commit `.env` files, keys, certificates or
  credentials. Where a repository ships a `.env.example`, copy it to `.env`.
- **English** for code, comments, commit messages and documentation.

## Quality bar

Every repository runs its checks in CI and they must pass. Some checks are
specific to one repository (noted below):

| Area | Checks |
|---|---|
| Rust | `cargo fmt --check`, `cargo clippy -- -D warnings`, tests, `cargo-deny`; in the server repository also 100% line coverage for `tempro-core` |
| TypeScript | ESLint, `tsc` strict, Vitest with coverage thresholds |
| Kotlin | Unit tests in `commonTest`, desktop and Android builds |
| Infrastructure | `yamllint`, `ansible-lint`, `helm lint` |
| Templates | `template.toml` validated against the JSON Schema |

## Pull request checklist

- [ ] Linked issue
- [ ] Tests written first and passing locally
- [ ] Docs and `CHANGELOG.md` updated when behavior changes
- [ ] No secrets, generated files or editor/tooling files committed

## Reporting security issues

Do **not** open public issues for vulnerabilities. See [SECURITY.md](SECURITY.md).
