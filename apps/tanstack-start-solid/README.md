# TanStack Start with Solid.js on Cloudflare

A full-stack Solid.js application built with TanStack Start and deployed to
Cloudflare Workers. It mirrors the React TanStack Start example but uses
Solid.js as the UI library, with signals and fine-grained reactivity.

## Tech stack

- **TanStack Start 1** for SSR, server functions and the full-stack build.
- **TanStack Solid Router** for type-safe file-based routing. Routes live in
  `src/routes/`; `src/routeTree.gen.ts` is generated from them.
- **Solid.js 1.9** for UI components, signals and fine-grained reactivity.
- **Vite 8** with `vite-plugin-solid` and the TanStack Start Vite plugin.
- **`@cloudflare/vite-plugin` 2** with the `ssr` environment, so the SSR Worker
  and client assets build together and run locally in the Workers runtime.
- **Cloudflare Workers** as the SSR runtime. `cloudflare.config.ts` points the
  Worker at `@tanstack/solid-start/server-entry`.
- **`cf` CLI 1.3** for local development, builds and deployment.
- **Biome** for linting and formatting.
- **Vitest** and `@solidjs/testing-library` for unit and component tests.

## How it works

- `src/routes/__root.tsx` is the HTML shell. It renders Solid's
  `HydrationScript` so the SSR markup hydrates in the browser, plus the
  stylesheet, meta tags and navigation.
- `src/routes/index.tsx` calls the `getServerInfo` server function from its
  route loader. The server function reads the `APP_GREETING` Cloudflare binding
  (`bindings.text("Hello")` in `cloudflare.config.ts`). The first request is
  rendered to HTML by the Worker before Solid hydrates in the browser.
- `src/routes/greeting.tsx` renders a form backed by Solid signals. Submitting
  it calls the `greetPerson` server function, which validates and normalises
  the name on the server and returns a greeting using the same binding.
- `src/utils/greeting.functions.ts` holds the server functions. TanStack Start
  replaces their implementations with RPC stubs in the client bundle, so
  server-only code and `cloudflare:workers` imports never reach the browser.
- Client-side navigation uses TanStack Router links; deep links are handled by
  the server route matching and SSR.

## Commands

Run from the repository root:

```sh
pnpm --filter tanstack-start-solid dev      # Start local development server
pnpm --filter tanstack-start-solid check    # Generate Worker types, Biome and TypeScript checks
pnpm --filter tanstack-start-solid test     # Run Vitest unit and component tests
pnpm --filter tanstack-start-solid build    # Build and type check Cloudflare output
pnpm --filter tanstack-start-solid deploy   # Build and deploy to your Cloudflare account
```

## Pros

- **Fine-grained reactivity.** Solid updates only the DOM nodes that depend on
  changed signals, without a virtual DOM or component re-render cycle.
- **Small runtime.** Solid's runtime is smaller than React's, which can reduce
  the JavaScript shipped to the browser and improve startup time.
- **Same TanStack Start model.** File-based routing, loaders, server functions,
  SSR and Cloudflare bindings work the same way as the React example, so teams
  can compare the UI libraries directly.
- **Type-safe client/server boundary.** Server function inputs and outputs are
  type checked, and route paths and params are typed by TanStack Solid Router.
- **Direct Cloudflare integration.** Server functions run on Workers and can
  import `env` from `cloudflare:workers` to use bindings such as KV, D1 or R2.

## Cons

- **Smaller ecosystem.** Fewer component libraries, UI kits and community
  examples target Solid.js than React, and many React libraries cannot be used
  without wrappers.
- **Different mental model.** Signals, accessors and Solid's props semantics
  differ from React hooks, so React knowledge does not transfer directly.
- **Less Cloudflare-specific guidance.** Cloudflare's framework guides and
  tooling default to the React variant. In particular, `cf init` in CLI 1.3
  detects TanStack Start but looks for `@tanstack/react-start`, so this example
  configures `cloudflare.config.ts` manually for `@tanstack/solid-start`.
- **More concepts than plain React.** Routes, loaders, server functions, the
  route tree generator and SSR/hydration boundaries add learning overhead on
  top of learning Solid.
- **Server-side runtime constraints apply.** Code in server functions runs in
  the Workers runtime, not Node.js, and must respect Workers compatibility and
  limits.

## When to use it

Use TanStack Start with Solid.js when you want SSR, typed routing and server
functions on Cloudflare and prefer Solid's fine-grained reactivity and small
runtime. If your team already knows React or relies on React-only libraries,
use the TanStack Start React example instead.
