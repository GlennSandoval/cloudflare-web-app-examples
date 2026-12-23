import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GreetingForm } from "./GreetingForm";

afterEach(cleanup);

describe("GreetingForm", () => {
  it("submits the typed name and shows the response", async () => {
    const onGreet = vi.fn(async () => ({
      message: "Hello, Ada!",
      serverTime: "2026-12-23T00:00:00.000Z",
    }));
    render(() => <GreetingForm onGreet={onGreet} />);

    fireEvent.input(screen.getByLabelText("Your name"), {
      target: { value: "Ada" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Greet me" }));

    const status = await screen.findByRole("status");
    expect(status.textContent).toContain("Hello, Ada!");
    expect(onGreet).toHaveBeenCalledWith("Ada");
  });

  it("shows an error returned by the server function", async () => {
    const onGreet = vi.fn(async () => {
      throw new Error("Enter a name first.");
    });
    render(() => <GreetingForm onGreet={onGreet} />);

    fireEvent.click(screen.getByRole("button", { name: "Greet me" }));

    expect((await screen.findByRole("alert")).textContent).toBe(
      "Enter a name first.",
    );
  });
});
