# Cloudflare Web App Examples

Example projects showing different ways to build and deploy web apps on
Cloudflare. Each example is self-contained and compares a particular frontend
stack on Cloudflare, so you can see how the pieces fit together and choose
what suits your project.

Each example lives in its own directory under `apps/` and includes
documentation covering:

- The tech stack and how it maps to Cloudflare (Workers, static assets,
  routing, build and deploy).
- The trade-offs of the approach: pros, cons and when it is a good fit.

The repository is a pnpm workspace. Every app has its own `package.json` and
declares the dependencies it uses, while shared dependency versions are pinned
in the `catalog` section of `pnpm-workspace.yaml` and referenced as
`catalog:` in each app's `package.json`. A single lockfile at the repository
root keeps overlapping packages on the same versions without duplicating
installs.

## Examples

| Example | Stack | Status |
|---|---|---|
| [`apps/react`](apps/react/README.md) | React on Cloudflare | Available |
| [`apps/tanstack-start`](apps/tanstack-start/README.md) | TanStack Start (React) on Cloudflare | Available |
| [`apps/tanstack-start-solid`](apps/tanstack-start-solid/README.md) | TanStack Start with Solid.js on Cloudflare | Available |
| [`apps/tanstack-start-bff`](apps/tanstack-start-bff/README.md) | TanStack Start with a Worker REST BFF on Cloudflare | Available |

The examples cover the same starting point at increasing levels of framework
integration:

- **React only** — a client-side React app with no meta-framework, the
  simplest baseline.
- **TanStack Start (React)** — full-stack React with file-based routing,
  server functions and SSR via TanStack Start.
- **TanStack Start with Solid.js** — the same TanStack Start model with
  Solid.js as the UI library, for a smaller and more fine-grained reactive
  runtime.
- **TanStack Start BFF** — a React client backed by a Worker REST API with
  mock database and backend calls, compute in the Worker and Swagger docs.

## Conventions

Each app uses [Biome](https://biomejs.dev/) for linting and formatting, and
[Vitest](https://vitest.dev/) for tests.

Workers unit tests use the Workers Vitest integration
(`@cloudflare/vitest-plugin`, formerly `@cloudflare/vitest-pool-workers`).
Integration tests that exercise the built Worker use the Cloudflare test
server (`@cloudflare/test-server`) with `cf build` and Vitest as the runner.

## Tooling

The repository pins its tools in `mise.toml`:

- Node.js `24.24.0`
- pnpm `11.17.0` (used exclusively; do not use npm, yarn or bun)
- Cloudflare `cf` CLI `1.3.0` (used for Cloudflare operations)

See `AGENTS.md` for the full tooling rules.

Run commands for a single app with a package filter, for example:

```sh
pnpm --filter react dev
pnpm --filter tanstack-start build
```
