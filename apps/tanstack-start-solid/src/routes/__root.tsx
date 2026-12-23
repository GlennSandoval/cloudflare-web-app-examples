import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/solid-router";
import { Suspense } from "solid-js";
import { HydrationScript } from "solid-js/web";
import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TanStack Start + Solid.js on Cloudflare" },
      {
        name: "description",
        content:
          "Full-stack Solid.js with TanStack Start, server functions and SSR on Cloudflare Workers.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument() {
  return (
    <html lang="en">
      <head>
        <HydrationScript />
        <HeadContent />
      </head>
      <body>
        <header class="site-header">
          <span class="brand">TanStack Start + Solid.js example</span>
          <nav aria-label="Main">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              activeProps={{ class: "active" }}
            >
              Home
            </Link>
            <Link to="/greeting" activeProps={{ class: "active" }}>
              Greeting
            </Link>
          </nav>
        </header>
        <main class="page">
          <Suspense>
            <Outlet />
          </Suspense>
        </main>
        <Scripts />
      </body>
    </html>
  );
}
