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
      { title: "TanStack Start on Cloudflare" },
      {
        name: "description",
        content:
          "Full-stack React with TanStack Start, server functions and SSR on Cloudflare Workers.",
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
          <span className="brand">TanStack Start example</span>
          <nav aria-label="Main">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              activeProps={{ className: "active" }}
            >
              Home
            </Link>
            <Link to="/greeting" activeProps={{ className: "active" }}>
              Greeting
            </Link>
          </nav>
        </header>
        <main className="page">{children}</main>
        <Scripts />
      </body>
    </html>
  );
}
