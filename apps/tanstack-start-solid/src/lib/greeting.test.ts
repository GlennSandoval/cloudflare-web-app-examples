import { describe, expect, it } from "vitest";
import { formatGreeting, MAX_NAME_LENGTH, normalizeName } from "./greeting";

describe("normalizeName", () => {
  it("trims whitespace and collapses internal spaces", () => {
    expect(normalizeName("  Ada   Lovelace  ")).toBe("Ada Lovelace");
  });

  it("limits the name to the maximum length", () => {
    expect(normalizeName("a".repeat(MAX_NAME_LENGTH + 5))).toHaveLength(
      MAX_NAME_LENGTH,
    );
  });

  it("returns an empty string for whitespace-only input", () => {
    expect(normalizeName("   ")).toBe("");
  });
});

describe("formatGreeting", () => {
  it("combines the binding greeting and name", () => {
    expect(formatGreeting("Hello", "Ada")).toBe("Hello, Ada!");
  });
});
