import { createFileRoute } from "@tanstack/react-router";
import { GreetingForm } from "../components/GreetingForm";
import { greetPerson } from "../utils/greeting.functions";

export const Route = createFileRoute("/greeting")({
  component: GreetingPage,
});

function GreetingPage() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Server function</p>
        <h1>Greet from the server</h1>
        <p className="lede">
          Submit the form to call a typed TanStack Start server function running
          on Cloudflare Workers.
        </p>
      </section>

      <section className="card" aria-labelledby="greeting-heading">
        <h2 id="greeting-heading">Try it</h2>
        <GreetingForm onGreet={(name) => greetPerson({ data: { name } })} />
      </section>
    </>
  );
}
