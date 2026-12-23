# TanStack Start on Cloudflare

A full-stack React application built with TanStack Start and deployed to
Cloudflare Workers. It demonstrates SSR, file-based routing, server functions
and a Cloudflare binding in one app.

## Tech stack

- **TanStack Start 1** for SSR, server functions and the full-stack build.
- **TanStack Router** for type-safe file-based routing. Routes live in
  `src/routes/`; `src/routeTree.gen.ts` is generated from them.
- **React 19** with TypeScript for UI components.
- **Vite 8** with `@vitejs/plugin-react` and the TanStack Start Vite plugin.
- **`@cloudflare/vite-plugin` 2** with the `ssr` environment, so the SSR Worker
  and client assets build together and run locally in the Workers runtime.
- **Cloudflare Workers** as the SSR runtime. `cloudflare.config.ts` points the
  Worker at `@tanstack/react-start/server-entry`.
- **`cf` CLI 1.3** for local development, builds and deployment.
- **Biome** for linting and formatting.
- **Vitest** and Testing Library for unit and component tests.

## How it works

- `src/routes/__root.tsx` is the HTML shell, including the stylesheet, meta
  tags and navigation.
- `src/routes/index.tsx` calls the `getServerInfo` server function from its
  route loader. The server function reads the `APP_GREETING` Cloudflare binding
  (`bindings.text("Hello")` in `cloudflare.config.ts`). The first request is
  rendered to HTML by the Worker before React hydrates in the browser.
- `src/routes/greeting.tsx` renders a form. Submitting it calls the
  `greetPerson` server function, which validates and normalises the name on the
  server and returns a greeting using the same binding.
- `src/utils/greeting.functions.ts` holds the server functions. TanStack Start
  replaces their implementations with RPC stubs in the client bundle, so
  server-only code and `cloudflare:workers` imports never reach the browser.
- Client-side navigation uses TanStack Router links; deep links are handled by
  the server route matching and SSR.

## Commands

Run from the repository root:

```sh
pnpm --filter tanstack-start dev      # Start local development server
pnpm --filter tanstack-start check    # Generate Worker types, Biome and TypeScript checks
pnpm --filter tanstack-start test     # Run Vitest unit and component tests
pnpm --filter tanstack-start build    # Build and type check Cloudflare output
pnpm --filter tanstack-start deploy   # Build and deploy to your Cloudflare account
```

## Pros

- **Full-stack React in one codebase.** File-based routes, loaders, server
  functions and SSR are provided by the framework rather than assembled from
  separate libraries.
- **Type-safe client/server boundary.** Server function inputs and outputs are
  type checked, and route paths and params are typed by TanStack Router.
- **SSR and streaming out of the box.** Pages return useful HTML on the first
  request while still hydrating into a client-side React app.
- **Direct Cloudflare integration.** Server functions run on Workers and can
  import `env` from `cloudflare:workers` to use bindings such as KV, D1 or R2.
- **Good fit for Vite.** The TanStack Start Vite plugin and Cloudflare Vite
  plugin share one dev/build pipeline.

## Cons

- **More concepts than plain React.** Routes, loaders, server functions, the
  route tree generator and SSR/hydration boundaries add learning overhead.
- **Framework coupling.** Moving off TanStack Start means rewriting routing,
  loaders and server function calls; the app is not just a React SPA.
- **Build and deployment complexity.** The build has client and SSR
  environments, generated route files and Worker types, so diagnostics can span
  several tools.
- **Server-side runtime constraints apply.** Code in server functions runs in
  the Workers runtime, not Node.js, and must respect Workers compatibility and
  limits.
- **Larger surface than a static SPA for simple apps.** If you only need
  browser-only interactivity, the plain React example is simpler and needs no
  per-request Worker.

## When to use it

Use TanStack Start when you want SSR or streaming HTML, file-based routing
with typed links and params, and server functions that access Cloudflare
bindings without maintaining a separate API Worker. For a client-only app, the
React example is the lighter starting point.
