# React on Cloudflare

A client-side React single-page app built with Vite and deployed to Cloudflare
Workers Static Assets. This is the simplest example in the repository: no
meta-framework, no server-side rendering and no Worker code.

## Tech stack

- **React 19** with TypeScript for the browser application.
- **Vite 8** with `@vitejs/plugin-react` for development and builds.
- **`@cloudflare/vite-plugin` 2** to run Vite development and preview inside
  the Workers runtime and to connect build output to Cloudflare.
- **Cloudflare Workers Static Assets** as an assets-only Worker. There is no
  Worker script; `worker.assets.notFoundHandling` in `cloudflare.config.ts` is
  set to `single-page-application` so unmatched paths return `index.html`.
- **`cf` CLI 1.3** for local development, builds and deployment.
- **Biome** for linting and formatting.
- **Vitest**, Testing Library and jsdom for component tests.

## How it works

- `cf dev` starts the Vite development server through the Cloudflare Vite
  plugin. The page updates with HMR as you edit `src/App.tsx`.
- `cf build` runs Vite's client build and writes Cloudflare Build Output under
  `.cloudflare/output/v1/`.
- When deployed, Cloudflare serves the built files from its edge network.
  Non-navigation requests for missing files return a 404; navigation requests
  fall back to `index.html` for client-side routing.
- The application itself is ordinary React. It has no access to Workers
  bindings because there is no Worker script running per request.

## Commands

Run from the repository root:

```sh
pnpm --filter react dev      # Start local development server
pnpm --filter react check    # Biome checks and TypeScript type checking
pnpm --filter react test     # Run Vitest component tests
pnpm --filter react build    # Type check and build Cloudflare output
pnpm --filter react deploy   # Build and deploy to your Cloudflare account
```

## Pros

- **Smallest stack and fewest moving parts.** No meta-framework, SSR server or
  Worker entrypoint to understand.
- **Full control.** Choose your own router, data-fetching library and state
  management without framework conventions.
- **Fast, simple delivery.** Built assets are static files served from
  Cloudflare's edge with no per-request compute in this example.
- **Straightforward testing.** Component tests run in jsdom with Vitest; there
  is no Worker runtime behaviour to mock.
- **Easy to extend.** Add a Worker entrypoint or API Worker later when the app
  needs server-side logic or bindings.

## Cons

- **No server-side rendering or static HTML generation.** The initial HTML is
  an empty shell, so first contentful paint waits for JavaScript. Search
  engines can render JavaScript, but content-heavy or SEO-sensitive sites
  generally benefit from SSR or prerendering.
- **No framework features.** File-based routing, server functions, data
  loaders and SSR need separate libraries or custom code.
- **Larger client bundle than minimal-hydration alternatives.** Visitors
  download React and the full application bundle.
- **SPA fallback is all-or-nothing.** Any unmatched navigation path returns
  `index.html`, so client-side routing must handle unknown paths.
- **No server code by default.** Accessing Workers bindings such as KV, D1 or
  R2 requires adding a Worker entrypoint and moving that work server-side.

## When to use it

Good for interactive apps where the UI runs in the browser, such as
authenticated dashboards, internal tools and prototypes. Prefer TanStack Start
examples when you need SSR, server functions or framework-level routing.
