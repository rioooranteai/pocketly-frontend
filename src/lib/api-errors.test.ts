import { describe, expect, it } from "vitest";

import { toUserMessage } from "@/lib/api-errors";

describe("toUserMessage", () => {
  it("translates known backend errors into the UI language", () => {
    expect(
      toUserMessage(401, "invalid email or password", undefined, "id")
    ).toBe("Email atau password salah.");
    expect(
      toUserMessage(401, "invalid email or password", undefined, "en")
    ).toBe("Incorrect email or password.");
  });

  it("pluralizes the rate-limit wait in English", () => {
    expect(toUserMessage(429, undefined, 1, "en")).toBe(
      "Too many attempts. Try again in 1 second."
    );
    expect(toUserMessage(429, undefined, 15, "en")).toBe(
      "Too many attempts. Try again in 15 seconds."
    );
  });

  it("numbers item errors and falls back by status", () => {
    expect(
      toUserMessage(400, "item 2: price must be >= 0", undefined, "en")
    ).toMatch(/^Item 2 is invalid/);
    expect(toUserMessage(503, undefined, undefined, "en")).toBe(
      "Something went wrong on the server. Please try again."
    );
    expect(toUserMessage(418, undefined, undefined, "en")).toBe(
      "Request failed (HTTP 418)."
    );
  });
});
