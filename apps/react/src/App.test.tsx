import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(cleanup);

describe("App", () => {
  it("renders the example heading", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: "React on Cloudflare" }),
    ).toBeTruthy();
  });

  it("updates the count when the increment button is clicked", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Increment" }));

    expect(screen.getByText("Count: 1")).toBeTruthy();
  });
});
