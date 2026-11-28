import { formatCurrency, toRfc3339 } from "@/lib/utils";
import type { AssistantChatRequest, AssistantMessage } from "@/types/api";

/** Reading the user's words: prices, the thing to buy, and replying. */

export const money = (amount: number) => formatCurrency(amount, "id");

export const BUY_WORDS = ["beli", "membeli", "checkout"];

let sequence = 0;

export function reply(
  text: string,
  extra: Partial<AssistantMessage> = {}
): AssistantMessage {
  sequence += 1;
  return {
    id: `assistant-${Date.now().toString(36)}-${sequence}`,
    role: "assistant",
    text,
    created_at: toRfc3339(new Date()),
    ...extra,
  };
}

export const has = (text: string, ...words: string[]) =>
  words.some((word) => new RegExp(`\\b${word}`).test(text));

/** "450 ribu", "450rb", "1,2 juta", "Rp 450.000", "450k" → rupiah. */
export function parseAmount(text: string): number | null {
  const match = text
    .toLowerCase()
    .match(/(?:rp\.?\s*)?(\d+(?:[.,]\d+)*)\s*(juta|jt|ribu|rb|k)?\b/);
  if (!match) return null;
  const [, digits, unit] = match;
  let value: number;
  if (unit) {
    value = Number(digits.replace(",", "."));
    value *= unit === "juta" || unit === "jt" ? 1_000_000 : 1_000;
  } else {
    // Without a unit, dots and commas are thousands separators.
    value = Number(digits.replace(/[.,]/g, ""));
  }
  return Number.isFinite(value) && value > 0 ? Math.round(value) : null;
}

/** "mau beli sepatu lari 450 ribu" → "Sepatu lari". */
export function itemOf(text: string): string {
  const after = text.toLowerCase().split(/\b(?:beli|membeli|checkout)\b/)[1];
  const name = (after ?? text)
    .replace(/(?:rp\.?\s*)?\d+(?:[.,]\d+)*\s*(?:juta|jt|ribu|rb|k)?\b.*/, "")
    .replace(
      /\b(seharga|harga|harganya|yang|sebuah|aman|nggak|gak|ga|tidak)\b/g,
      ""
    )
    .replace(/[?.!,]/g, "")
    .trim();
  if (!name) return "Barang ini";
  return name.charAt(0).toUpperCase() + name.slice(1);
}

type History = AssistantChatRequest["messages"];

/** The thing the user last asked about buying, if any. */
export function lastItem(history: History): string | null {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const { role, text } = history[i];
    if (role === "user" && has(text.toLowerCase(), ...BUY_WORDS)) {
      return itemOf(text);
    }
  }
  return null;
}

/** The last purchase weighed (item and price), for "masukkan wishlist". */
export function lastCheck(
  history: History
): { item: string; amount: number } | null {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const { role, text } = history[i];
    const amount = role === "user" ? parseAmount(text) : null;
    if (amount) {
      return {
        item: lastItem(history.slice(0, i + 1)) ?? "Barang ini",
        amount,
      };
    }
  }
  return null;
}
