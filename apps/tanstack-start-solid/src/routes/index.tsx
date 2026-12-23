import { createFileRoute } from "@tanstack/solid-router";
import { For } from "solid-js";
import { getServerInfo } from "../utils/greeting.functions";

const stack = [
  [
    "TanStack Start",
    "Full-stack Solid.js framework with SSR and server functions.",
  ],
  ["TanStack Solid Router", "Type-safe file-based routing."],
  ["Solid.js", "Fine-grained reactivity without a virtual DOM."],
  ["Cloudflare Workers", "Runs SSR and server functions at the edge."],
];

export const Route = createFileRoute("/")({
  loader: () => getServerInfo(),
  component: HomePage,
});

function HomePage() {
  const info = Route.useLoaderData();

  return (
    <>
      <section class="hero">
        <p class="eyebrow">TanStack Start + Solid.js example</p>
        <h1>TanStack Start and Solid.js on Cloudflare</h1>
        <p class="lede">
          Full-stack Solid.js with file-based routing, server functions and
          server-side rendering on Cloudflare Workers.
        </p>
      </section>

      <section class="card" aria-labelledby="server-heading">
        <h2 id="server-heading">Server-rendered by a Worker</h2>
        <p>
          This route loader calls a server function that reads a Cloudflare
          binding and returns data for the first HTML response.
        </p>
        <dl class="facts">
          <div>
            <dt>Binding value</dt>
            <dd>
              <code>APP_GREETING</code> = {info().greeting}
            </dd>
          </div>
          <div>
            <dt>Server time</dt>
            <dd>{info().serverTime}</dd>
          </div>
        </dl>
      </section>

      <section class="card" aria-labelledby="stack-heading">
        <h2 id="stack-heading">Stack</h2>
        <dl class="facts">
          <For each={stack}>
            {([name, description]) => (
              <div>
                <dt>{name}</dt>
                <dd>{description}</dd>
              </div>
            )}
          </For>
        </dl>
      </section>
    </>
  );
}
