import { beforeEach, describe, expect, it } from "vitest";

import { assistantReplyMock, parseAmount } from "@/mocks/assistant";
import { resetBillsMock } from "@/mocks/bills";
import { buildPlanMock, resetPlanMock } from "@/mocks/plan";

const now = new Date(2026, 8, 28, 9, 0);
const ask = (...texts: string[]) =>
  assistantReplyMock(
    {
      messages: texts.map((text, i) => ({
        role: i % 2 === 0 ? ("user" as const) : ("assistant" as const),
        text,
      })),
    },
    "safe",
    now
  );

beforeEach(() => {
  resetPlanMock();
  resetBillsMock();
});

describe("assistant mock", () => {
  it("reads rupiah the way people type it", () => {
    expect(parseAmount("sepatu 450 ribu")).toBe(450_000);
    expect(parseAmount("450rb")).toBe(450_000);
    expect(parseAmount("1,2 juta")).toBe(1_200_000);
    expect(parseAmount("Rp 450.000")).toBe(450_000);
    expect(parseAmount("sisa uangku")).toBeNull();
  });

  it("asks for the price before it judges a purchase", () => {
    const answer = ask("Mau beli sepatu lari");
    expect(answer.purchase_check).toBeUndefined();
    expect(answer.text).toMatch(/Berapa harga sepatu lari/);
  });

  it("weighs a purchase against what is really left", () => {
    const answer = ask("Mau beli sepatu lari 450 ribu, aman?");
    const check = answer.purchase_check!;
    expect(check.item).toBe("Sepatu lari");
    expect(check.amount).toBe(450_000);
    expect(check.daily_limit_now).toBe(
      buildPlanMock("safe", now).allocation.daily_limit
    );
    expect(check.daily_limit_after).toBeLessThan(check.daily_limit_now);
    expect(check.reasons.length).toBeGreaterThan(0);
  });

  it("a price on its own answers the last question", () => {
    const answer = ask(
      "Mau beli headphone",
      "Berapa harga headphone?",
      "1 juta"
    );
    expect(answer.purchase_check?.item).toBe("Headphone");
    expect(answer.purchase_check?.amount).toBe(1_000_000);
  });

  it("puts a weighed purchase on the wishlist only when asked", () => {
    const before = buildPlanMock("safe", now).wishlist.items.length;
    ask("Mau beli kamera 5 juta", "…", "Masukkan ke wishlist");
    expect(buildPlanMock("safe", now).wishlist.items).toHaveLength(before + 1);
  });

  it("interviews before planning savings", () => {
    expect(ask("Bantu aku nabung").text).toMatch(/untuk apa/);
  });
});
