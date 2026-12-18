# tempro

Open-source booking platform for hair salons and barbershops. **0% commission.**
Licensed under AGPL-3.0.

- Public booking page and an optional website for every business (templates, custom domain)
- Staff, services, schedules, time off and per-staff work statistics
- Real-time sync between the panel, the apps and in-salon TV screens
- Cloud (multi-tenant) or self-hosted (Docker, Windows, Linux, macOS), auto-updating
- Apps for Android, Windows and Linux desktop, and Android TV

> **Status: early development.** Not usable in production yet.

## Repositories

| Repository | What it contains |
|---|---|
| [server](https://github.com/tempro-app/server) | Rust server (one binary, several roles), business panel (React) and OpenAPI contract |
| [app](https://github.com/tempro-app/app) | Kotlin Multiplatform apps: Android, desktop (Windows, Linux), Android TV, web demo |
| [templates](https://github.com/tempro-app/templates) | Website templates for businesses (MiniJinja + CSS, no JavaScript) |
| [infra](https://github.com/tempro-app/infra) | Ansible roles, Helm chart and deployment guides |
| [website](https://github.com/tempro-app/website) | Project website, documentation and design documents |
| [.github](https://github.com/tempro-app/.github) | Community files and reusable CI workflows |

## Contributing

Read [CONTRIBUTING.md](https://github.com/tempro-app/.github/blob/main/CONTRIBUTING.md),
the [Code of Conduct](https://github.com/tempro-app/.github/blob/main/CODE_OF_CONDUCT.md)
and sign the [CLA](https://github.com/tempro-app/.github/blob/main/CLA.md).
Report vulnerabilities privately as described in
[SECURITY.md](https://github.com/tempro-app/.github/blob/main/SECURITY.md).
