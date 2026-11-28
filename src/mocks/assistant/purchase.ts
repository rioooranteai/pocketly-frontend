import type { ReplyRule } from "@/mocks/assistant/context";
import {
  BUY_WORDS,
  has,
  itemOf,
  lastItem,
  money,
  parseAmount,
  reply,
} from "@/mocks/assistant/text";
import { STATIC_PREVIEW } from "@/mocks/plan/preview";
import type { AssistantPurchaseCheck, FinancialStatus } from "@/types/api";

/**
 * The verdict card, as the backend would send it. Static on purpose:
 * weighing a purchase is the backend's job, so only the item and price
 * echo what was asked; the figures match the dummy preview's.
 */
function purchaseCheck(item: string, amount: number): AssistantPurchaseCheck {
  const now = STATIC_PREVIEW.daily_limit_now;
  const after = STATIC_PREVIEW.daily_limit_after;
  return {
    item,
    amount,
    verdict: "warning",
    daily_limit_now: now,
    daily_limit_after: after,
    reasons: [
      `${item} ${money(amount)} dihitung terhadap uang sisa sampai gajian, setelah tagihan dan tabungan dipisahkan.`,
      `Jatah harianmu jadi ${money(after)} (sekarang ${money(now)}).`,
    ],
  };
}

const LEAD: Record<FinancialStatus, (item: string) => string> = {
  safe: (item) => `${item} aman dibeli. Jatah harianmu tetap longgar.`,
  warning: (item) =>
    `${item} bisa dibeli, tapi jatah harianmu jadi ketat sampai gajian.`,
  stop: (item) =>
    `${item} belum aman dibeli sekarang — uang sisamu belum cukup.`,
};

/** "Aman nggak kalau beli …?" — needs a price before any verdict. */
export const purchaseRule: ReplyRule = ({ question, text, history }) => {
  if (!has(text, ...BUY_WORDS) && !parseAmount(text)) return null;
  const amount = parseAmount(question);
  // A price on its own answers the last "berapa harganya?".
  const item = has(text, ...BUY_WORDS)
    ? itemOf(question)
    : (lastItem(history) ?? "Barang ini");

  if (!amount && (item === "Barang ini" || item === "Sesuatu")) {
    return reply("Mau beli apa, dan berapa harganya?", {
      suggestions: ["Sepatu lari 450 ribu", "Headphone 1,2 juta"],
    });
  }
  if (!amount) {
    return reply(
      `Boleh, aku cek dulu. Berapa harga ${item === "Barang ini" ? "barangnya" : item.toLowerCase()}?`,
      { suggestions: ["100 ribu", "450 ribu", "1 juta"] }
    );
  }

  const check = purchaseCheck(item, amount);
  return reply(LEAD[check.verdict](item), {
    purchase_check: check,
    suggestions:
      check.verdict === "safe"
        ? ["Sisa uangku berapa?"]
        : ["Masukkan ke wishlist", "Kalau harganya 200 ribu?"],
  });
};
