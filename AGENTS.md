# Agent instructions

## Tooling

Use the tools and versions pinned in `mise.toml` (`node`, `pnpm`, `cf`). Do not substitute system-installed or globally installed versions.

- Install dependencies with `pnpm`. Do not use `npm`, `yarn`, or `bun` for this project.
- Use `cf` for Cloudflare project and API operations (`cf init`, `cf dev`, `cf build`, `cf deploy`, `cf migrate`).
- When adding or changing a tool, pin an exact version in `mise.toml` and verify it with `mise install` and `mise exec -- <tool> --version`.
