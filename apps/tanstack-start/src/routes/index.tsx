import { createFileRoute } from "@tanstack/react-router";
import { getServerInfo } from "../utils/greeting.functions";

const stack = [
  [
    "TanStack Start",
    "Full-stack React framework with SSR and server functions.",
  ],
  ["TanStack Router", "Type-safe file-based routing."],
  ["Cloudflare Workers", "Runs SSR and server functions at the edge."],
  ["Vite 8", "Development server and production build."],
];

export const Route = createFileRoute("/")({
  loader: () => getServerInfo(),
  component: HomePage,
});

function HomePage() {
  const info = Route.useLoaderData();

  return (
    <>
      <section className="hero">
        <p className="eyebrow">TanStack Start example</p>
        <h1>TanStack Start on Cloudflare</h1>
        <p className="lede">
          Full-stack React with file-based routing, server functions and
          server-side rendering on Cloudflare Workers.
        </p>
      </section>

      <section className="card" aria-labelledby="server-heading">
        <h2 id="server-heading">Server-rendered by a Worker</h2>
        <p>
          This route loader calls a server function that reads a Cloudflare
          binding and returns data for the first HTML response.
        </p>
        <dl className="facts">
          <div>
            <dt>Binding value</dt>
            <dd>
              <code>APP_GREETING</code> = {info.greeting}
            </dd>
          </div>
          <div>
            <dt>Server time</dt>
            <dd>{info.serverTime}</dd>
          </div>
        </dl>
      </section>

      <section className="card" aria-labelledby="stack-heading">
        <h2 id="stack-heading">Stack</h2>
        <dl className="facts">
          {stack.map(([name, description]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
