import { createFileRoute } from "@tanstack/solid-router";
import { GreetingForm } from "../components/GreetingForm";
import { greetPerson } from "../utils/greeting.functions";

export const Route = createFileRoute("/greeting")({
  component: GreetingPage,
});

function GreetingPage() {
  return (
    <>
      <section class="hero">
        <p class="eyebrow">Server function</p>
        <h1>Greet from the server</h1>
        <p class="lede">
          Submit the form to call a typed TanStack Start server function running
          on Cloudflare Workers.
        </p>
      </section>

      <section class="card" aria-labelledby="greeting-heading">
        <h2 id="greeting-heading">Try it</h2>
        <GreetingForm onGreet={(name) => greetPerson({ data: { name } })} />
      </section>
    </>
  );
}
