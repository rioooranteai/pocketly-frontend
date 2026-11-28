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
import type { AssistantPurchaseCheck, FinancialStatus } from "@/types/api";

/** A purchase weighed against what is really left until payday. */
function purchaseCheck(
  item: string,
  amount: number,
  remaining: number,
  dailyNow: number,
  daysToPayday: number
): AssistantPurchaseCheck {
  const after = Math.max(0, Math.floor((remaining - amount) / daysToPayday));
  const verdict: FinancialStatus =
    remaining - amount <= 0
      ? "stop"
      : after >= dailyNow * 0.8
        ? "safe"
        : "warning";
  return {
    item,
    amount,
    verdict,
    daily_limit_now: dailyNow,
    daily_limit_after: after,
    reasons: [
      `Uang sisa sampai gajian ${money(Math.max(0, remaining))}, setelah tagihan dan tabungan dipisahkan.`,
      `${item} ${money(amount)} ${
        remaining - amount <= 0
          ? `lebih besar dari sisa itu — kurang ${money(amount - remaining)}.`
          : `menyisakan ${money(remaining - amount)} untuk ${daysToPayday} hari.`
      }`,
      `Jatah harianmu jadi ${money(after)} (sekarang ${money(dailyNow)}).`,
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
export const purchaseRule: ReplyRule = ({ question, text, history, plan }) => {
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

  const a = plan.allocation;
  const check = purchaseCheck(
    item,
    amount,
    a.remaining,
    a.daily_limit,
    plan.days_to_payday
  );
  return reply(LEAD[check.verdict](item), {
    purchase_check: check,
    suggestions:
      check.verdict === "safe"
        ? ["Sisa uangku berapa?"]
        : ["Masukkan ke wishlist", "Kalau harganya 200 ribu?"],
  });
};
