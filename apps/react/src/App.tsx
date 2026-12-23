import { useState } from "react";
import "./App.css";

const stack = [
  ["React 19", "Component model and client-side state with no meta-framework."],
  ["Vite 8", "Development server and production build."],
  [
    "Cloudflare Workers Static Assets",
    "Serves the built files from Cloudflare's edge network.",
  ],
  ["TypeScript", "Type checking for application and configuration code."],
];

function App() {
  const [count, setCount] = useState(0);

  return (
    <main className="app">
      <header className="hero">
        <p className="eyebrow">React example</p>
        <h1>React on Cloudflare</h1>
        <p className="lede">
          A client-side React single-page app built with Vite and served as
          static assets by a Cloudflare Worker.
        </p>
      </header>

      <section className="card" aria-labelledby="counter-heading">
        <h2 id="counter-heading">Client state</h2>
        <p>
          React runs entirely in the browser. The Worker only serves files; no
          server code is needed for this example.
        </p>
        <div className="counter">
          <button type="button" onClick={() => setCount((value) => value - 1)}>
            Decrement
          </button>
          <output aria-live="polite">Count: {count}</output>
          <button type="button" onClick={() => setCount((value) => value + 1)}>
            Increment
          </button>
        </div>
      </section>

      <section className="card" aria-labelledby="stack-heading">
        <h2 id="stack-heading">Stack</h2>
        <dl className="stack">
          {stack.map(([name, description]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card" aria-labelledby="routing-heading">
        <h2 id="routing-heading">SPA routing</h2>
        <p>
          <code>notFoundHandling</code> is set to{" "}
          <code>single-page-application</code>, so unmatched paths return{" "}
          <code>index.html</code> and client-side routing can handle them.
        </p>
      </section>
    </main>
  );
}

export default App;
