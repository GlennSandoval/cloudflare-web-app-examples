import {
  createRootRoute,
  HeadContent,
  Link,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TanStack Start BFF on Cloudflare" },
      {
        name: "description",
        content:
          "A backend for frontend on Cloudflare Workers, with a REST API, Swagger docs and a TanStack Start React client.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header className="site-header">
          <span className="brand">Order Operations BFF</span>
          <nav aria-label="Main">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              activeProps={{ className: "active" }}
            >
              Dashboard
            </Link>
            <Link to="/orders" activeProps={{ className: "active" }}>
              Orders
            </Link>
            <a href="/api/docs" target="_blank" rel="noreferrer">
              API docs
            </a>
          </nav>
        </header>
        <main className="page">{children}</main>
        <Scripts />
      </body>
    </html>
  );
}
