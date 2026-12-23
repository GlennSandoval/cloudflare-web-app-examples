import { createSignal, Show } from "solid-js";

export type GreetingResult = {
  message: string;
  serverTime: string;
};

type GreetingFormProps = {
  onGreet: (name: string) => Promise<GreetingResult>;
};

export function GreetingForm(props: GreetingFormProps) {
  const [name, setName] = createSignal("");
  const [result, setResult] = createSignal<GreetingResult | null>(null);
  const [error, setError] = createSignal<string | null>(null);
  const [pending, setPending] = createSignal(false);

  async function handleSubmit() {
    setPending(true);
    setError(null);

    try {
      setResult(await props.onGreet(name()));
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "Unable to greet.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div class="greeting-form">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit();
        }}
      >
        <label for="name">Your name</label>
        <div class="field-row">
          <input
            id="name"
            name="name"
            value={name()}
            onInput={(event) => setName(event.currentTarget.value)}
            placeholder="Ada"
            maxLength={60}
          />
          <button type="submit" disabled={pending()}>
            {pending() ? "Greeting..." : "Greet me"}
          </button>
        </div>
      </form>
      <Show when={result()}>
        {(current) => (
          <p class="result" role="status">
            <strong>{current().message}</strong>
            <span>Server time: {current().serverTime}</span>
          </p>
        )}
      </Show>
      <Show when={error()}>
        {(current) => (
          <p class="error" role="alert">
            {current()}
          </p>
        )}
      </Show>
    </div>
  );
}
