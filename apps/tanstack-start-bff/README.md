# TanStack Start BFF on Cloudflare

A full-stack React application that demonstrates a backend for frontend (BFF)
on Cloudflare Workers. The React client talks to a REST API in the same Worker;
the BFF calls mocked database and backend services, computes an aggregated view
and returns JSON. Swagger UI documents the REST API.

## Tech stack

- **TanStack Start 1** with **TanStack Router** for SSR, file-based routes and
  the Vite build. App routes and REST server routes live together in
  `src/routes/`.
- **React 19** with TypeScript for the client UI.
- **Cloudflare Workers** as the BFF runtime. `cloudflare.config.ts` points the
  Worker at `@tanstack/react-start/server-entry` and enables Workers Logs,
  traces and issues.
- **Vite 8** with `@vitejs/plugin-react` and `@cloudflare/vite-plugin` (SSR
  environment) for development and production builds.
- **`cf` CLI 1.3** for local development, builds and deployment.
- **Swagger UI** (`swagger-ui-dist`) served from static assets, plus an
  OpenAPI 3.1 document at `/api/openapi.json`.
- **Biome** for linting and formatting.
- **Vitest** and Testing Library for API handler, component and service tests.

## Architecture

```mermaid
flowchart LR
  Browser["React client"]
  UI["TanStack Start routes"]
  API["REST API /api/*"]
  BFF["BFF service"]
  DB["Mock database"]
  Backend["Mock backend API"]
  Docs["Swagger UI /api/docs"]

  Browser --> UI
  UI -->|fetch JSON| API
  API --> BFF
  BFF --> DB
  BFF --> Backend
  Browser --> Docs
  Docs -->|OpenAPI 3.1| API
```

- The React client only calls the REST API (`/api/dashboard`, `/api/orders` and
  `/api/orders/{id}`). It does not import server code or call the mock services.
- `src/server/api.ts` validates query parameters and translates BFF results and
  errors into HTTP responses. `src/server/bff.ts` contains the compute: it joins
  mock database rows with shipment data from the mock backend, computes metrics,
  sorts and paginates orders, and builds order detail responses.
- `src/server/mock-db.ts` represents database calls with simulated latency and
  in-memory customers and orders. `src/server/mock-backend.ts` represents
  backend API calls with shipment records, tracking events and simulated
  latency.
- `src/server/openapi.ts` defines the OpenAPI document. `src/server/docs.ts`
  renders the Swagger UI page, and `scripts/copy-swagger-ui.mjs` copies the
  Swagger UI assets from `swagger-ui-dist` into a gitignored `public/swagger-ui/`
  directory before dev, build and deploy.

## REST API

| Method | Path                | Purpose                                                                                             |
| ------ | ------------------- | --------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/dashboard`    | Aggregated metrics, status breakdown, top customers and at-risk shipments                           |
| `GET`  | `/api/orders`       | Orders with customer names and shipment summaries. Supports `status` and `limit` (1–50, default 20) |
| `GET`  | `/api/orders/{id}`  | One order with customer record and shipment event history                                           |
| `GET`  | `/api/openapi.json` | OpenAPI 3.1 specification                                                                           |
| `GET`  | `/api/docs`         | Swagger UI documentation                                                                            |

Dashboard compute uses these definitions:

- **Recognised revenue** sums `paid`, `shipped` and `delivered` orders.
- **Fulfilment rate** is `(shipped + delivered) / (all orders except refunded)`.
- **At-risk shipments** are shipments with status `delayed` or `exception`, after
  the BFF joins orders from the mock database with shipments from the mock
  backend.

Errors use a consistent shape:

```json
{
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "Order \"ord-9999\" was not found."
  }
}
```

## Commands

Run from the repository root:

```sh
pnpm --filter tanstack-start-bff dev      # Start local development server
pnpm --filter tanstack-start-bff check    # Generate Worker types, Biome and TypeScript checks
pnpm --filter tanstack-start-bff test     # Run Vitest tests
pnpm --filter tanstack-start-bff build    # Build and type check Cloudflare output
pnpm --filter tanstack-start-bff deploy   # Build and deploy to your Cloudflare account
```

With the dev server running, open `/api/docs` for Swagger UI and
`/api/openapi.json` for the spec.

## Pros

- **Clear client/server boundary.** The React client has one typed REST contract
  and does not know about database rows or downstream APIs. The Worker can
  reshape and aggregate responses for the UI.
- **Compute close to the user.** The BFF runs on Cloudflare Workers, so
  aggregation and response shaping happen at the edge rather than in the
  browser.
- **Resilient contract for downstream changes.** Mock database and backend
  services are isolated behind `src/server/bff.ts`; replacing them with real
  bindings or upstream APIs does not change the client.
- **Documented API.** The OpenAPI document and Swagger UI give a contract that
  can be inspected, tested and later consumed by other clients.
- **Testable seams.** BFF functions accept injected database and backend
  services, so API tests use zero-latency mocks without network calls.

## Cons

- **More moving parts than server functions.** REST handlers, validation, an
  OpenAPI document and a service layer are additional code to maintain compared
  with the TanStack Start server function example.
- **Duplicated contract definitions.** TypeScript response types and the
  OpenAPI schemas are maintained separately; generated schemas or a shared
  source would reduce drift.
- **Mock services are not durable.** Mock customers, orders and shipments are
  in module memory and reset when a Worker isolate restarts. They are for
  demonstrating the BFF pattern, not production persistence.
- **No production auth or rate limiting.** The example uses same-origin
  requests without authentication, authorization or abuse protection.
- **No shared client cache.** Each page fetches from the REST API with local
  component state; a larger app would add a query cache or router loader
  strategy.

## When to use it

Use this pattern when a web app needs a dedicated backend contract in front of
one or more existing APIs or data sources, wants to aggregate or reshape that
data for a specific UI, and wants the API documented for other clients. For
simpler apps that only need server calls from React, server functions are less
code. For a client-only app, the plain React example is simpler still.
