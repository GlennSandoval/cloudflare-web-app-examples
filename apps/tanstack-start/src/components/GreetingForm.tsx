import type { SubmitEvent } from "react";
import { useState } from "react";

export type GreetingResult = {
  message: string;
  serverTime: string;
};

type GreetingFormProps = {
  onGreet: (name: string) => Promise<GreetingResult>;
};

export function GreetingForm({ onGreet }: GreetingFormProps) {
  const [name, setName] = useState("");
  const [result, setResult] = useState<GreetingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      setResult(await onGreet(name));
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "Unable to greet.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="greeting-form">
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Your name</label>
        <div className="field-row">
          <input
            id="name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ada"
            maxLength={60}
          />
          <button type="submit" disabled={pending}>
            {pending ? "Greeting..." : "Greet me"}
          </button>
        </div>
      </form>
      {result && (
        <p className="result" role="status">
          <strong>{result.message}</strong>
          <span>Server time: {result.serverTime}</span>
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
