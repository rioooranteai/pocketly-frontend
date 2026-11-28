import { formatCurrency, toRfc3339 } from "@/lib/utils";
import { buildBillsMock } from "@/mocks/bills";
import { addAgentReportMock } from "@/mocks/agent";
import { addPlanWishMock, buildPlanMock } from "@/mocks/plan";
import type {
  AssistantChatRequest,
  AssistantMessage,
  AssistantPurchaseCheck,
  FinancialStatus,
  TransactionResponse,
} from "@/types/api";

/**
 * Dummy assistant for the proposed `POST /assistant/chat`. No model: it
 * reads the question with a few keyword rules and answers from the same
 * plan, bills and Dompet the rest of the app shows, so its numbers always
 * agree with the screens. Like the real one should, it asks before it
 * judges (a purchase needs a price) and never moves money by itself.
 */

const money = (amount: number) => formatCurrency(amount, "id");
let sequence = 0;

function reply(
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
function itemOf(text: string): string {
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

const has = (text: string, ...words: string[]) =>
  words.some((word) => new RegExp(`\\b${word}`).test(text));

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
  const reasons = [
    `Uang sisa sampai gajian ${money(Math.max(0, remaining))}, setelah tagihan dan tabungan dipisahkan.`,
    `${item} ${money(amount)} ${
      remaining - amount <= 0
        ? `lebih besar dari sisa itu — kurang ${money(amount - remaining)}.`
        : `menyisakan ${money(remaining - amount)} untuk ${daysToPayday} hari.`
    }`,
    `Jatah harianmu jadi ${money(after)} (sekarang ${money(dailyNow)}).`,
  ];
  return {
    item,
    amount,
    verdict,
    daily_limit_now: dailyNow,
    daily_limit_after: after,
    reasons,
  };
}

const BUY_WORDS = ["beli", "membeli", "checkout"];

/** The thing the user last asked about buying, if any. */
function lastItem(history: AssistantChatRequest["messages"]): string | null {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const { role, text } = history[i];
    if (role === "user" && has(text.toLowerCase(), ...BUY_WORDS)) {
      return itemOf(text);
    }
  }
  return null;
}

/** The last purchase weighed (item and price), for "masukkan wishlist". */
function lastCheck(
  history: AssistantChatRequest["messages"]
): { item: string; amount: number } | null {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const { role, text } = history[i];
    const amount = role === "user" ? parseAmount(text) : null;
    if (amount)
      return {
        item: lastItem(history.slice(0, i + 1)) ?? "Barang ini",
        amount,
      };
  }
  return null;
}

export function assistantReplyMock(
  body: AssistantChatRequest,
  status: FinancialStatus = "safe",
  now: Date = new Date(),
  transactions: TransactionResponse[] = []
): AssistantMessage {
  const history = body.messages;
  const question = history[history.length - 1]?.text ?? "";
  const text = question.toLowerCase();
  const plan = buildPlanMock(status, now, transactions);
  const a = plan.allocation;
  const days = plan.days_to_payday;
  const previous = history[history.length - 2];
  const asked = (phrase: string) =>
    previous?.role === "assistant" && previous.text.includes(phrase);

  // An answer to "berapa per bulan?": weigh the saving, don't set it.
  const monthly = asked("per bulan") ? parseAmount(question) : null;
  if (monthly) {
    const daily = Math.max(
      0,
      Math.floor((a.remaining - monthly) / Math.max(1, days))
    );
    return reply(
      `Kalau ${money(monthly)} disisihkan bulan ini, jatah harianmu jadi ${money(daily)} (sekarang ${money(a.daily_limit)}). Kalau cocok, buat tabungannya di Rencana. Setorannya nanti kuatur sendiri dan kulaporkan.`,
      { suggestions: ["Sisa uangku berapa?"] }
    );
  }

  // "Diskusikan" from an agent report: say what changed, then ask about
  // the user's reality — that is what the agent re-plans from.
  if (has(text, "perubahan rencana")) {
    return reply(
      "Tadi setoran Liburan Bali bulan ini kukurangi Rp150.000 dan jaket denim kutunda, supaya tagihan listrik tanggal 20 tetap aman. Ada yang beda dari kenyataanmu? Misalnya sepatu futsal itu untuk turnamen, atau ada uang masuk yang belum tercatat. Ceritakan saja, nanti rencananya kususun ulang.",
      {
        suggestions: [
          "Sepatunya untuk turnamen minggu depan",
          "Ada uang masuk yang belum kucatat",
        ],
      }
    );
  }

  // The user's reality, told after a report: the agent re-plans from it
  // and reports again, the same way as after anything else.
  if (has(text, "turnamen")) {
    addAgentReportMock({
      created_at: toRfc3339(now),
      trigger: { kind: "conversation", occurred_at: toRfc3339(now) },
      changes: [
        {
          kind: "savings_deposit",
          target: "Liburan Bali",
          from: 250_000,
          to: 320_000,
        },
        { kind: "daily_limit", from: 118_000, to: 112_000 },
      ],
      reason:
        "Sepatu futsal kutandai sebagai kebutuhan, bukan belanja impulsif, jadi tidak masuk pola belanjamu. Supaya Liburan Bali tidak terlalu tertinggal, setorannya kukembalikan sebagian. Gantinya, jatah harianmu turun Rp6.000 sampai gajian. Jaket denim tetap kutunda.",
    });
    return reply(
      "Oke, sepatu futsal kuanggap kebutuhan. Rencananya sudah kususun ulang, laporannya kukirim sekarang.",
      { suggestions: ["Sisa uangku berapa?"] }
    );
  }

  // Put the purchase weighed earlier on the wishlist — only when asked.
  if (has(text, "wishlist", "tunda")) {
    const pending = lastCheck(history.slice(0, -1));
    if (!pending) {
      return reply(
        "Barang apa yang mau dimasukkan ke wishlist, dan berapa harganya?"
      );
    }
    addPlanWishMock(
      { name: pending.item, amount: pending.amount, image_url: null },
      now
    );
    return reply(
      `Oke, ${pending.item} (${money(pending.amount)}) sudah masuk wishlist. Aku cek lagi waktu gajian, ${plan.next_payday}.`,
      { suggestions: ["Sisa uangku berapa?", "Tagihan apa saja?"] }
    );
  }

  // "Aman nggak kalau beli …?" — needs a price before any verdict.
  if (has(text, ...BUY_WORDS) || parseAmount(text)) {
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
    const check = purchaseCheck(item, amount, a.remaining, a.daily_limit, days);
    const lead =
      check.verdict === "safe"
        ? `${item} aman dibeli. Jatah harianmu tetap longgar.`
        : check.verdict === "warning"
          ? `${item} bisa dibeli, tapi jatah harianmu jadi ketat sampai gajian.`
          : `${item} belum aman dibeli sekarang — uang sisamu belum cukup.`;
    return reply(lead, {
      purchase_check: check,
      suggestions:
        check.verdict === "safe"
          ? ["Sisa uangku berapa?"]
          : ["Masukkan ke wishlist", "Kalau harganya 200 ribu?"],
    });
  }

  if (has(text, "sisa", "jatah", "uang", "saldo")) {
    return reply(
      a.remaining < 0
        ? `Uang sisamu sudah lewat ${money(-a.remaining)} dari rencana. Jatah harianmu ${money(0)} sampai gajian ${days} hari lagi. Mau aku bantu cari cara menutupnya?`
        : `Uang sisamu sampai gajian ${money(a.remaining)}, jadi jatah hari ini ${money(a.daily_limit)}. Gajian ${days} hari lagi.`,
      {
        suggestions:
          a.remaining < 0
            ? ["Iya, bantu aku", "Tagihan apa saja?"]
            : ["Mau beli sesuatu", "Tagihan apa saja?"],
      }
    );
  }

  if (has(text, "tagihan", "utang", "cicilan", "bayar")) {
    const open = buildBillsMock(now).bills.filter((b) => b.paid_on === null);
    if (open.length === 0) {
      return reply("Semua tagihan siklus ini sudah lunas. Mantap!");
    }
    const total = open.reduce((sum, b) => sum + b.amount, 0);
    const lines = open
      .slice(0, 4)
      .map((b) => `• ${b.name} ${money(b.amount)} (${b.due_date})`)
      .join("\n");
    return reply(
      `Masih ada ${open.length} tagihan, total ${money(total)}:\n${lines}\nUangnya sudah dipisahkan sebelum jatah harian dihitung.`,
      { suggestions: ["Sisa uangku berapa?"] }
    );
  }

  // Saving: interview first — what for and how much — never set it alone.
  if (has(text, "nabung", "tabung", "hemat", "bantu")) {
    return reply(
      "Boleh. Sebelum aku sarankan apa pun, ceritakan dulu: mau nabung untuk apa, dan kira-kira kapan butuhnya?",
      { suggestions: ["Dana darurat", "Liburan akhir tahun", "Beli laptop"] }
    );
  }

  if (has(text, "darurat", "liburan", "laptop", "motor", "rumah")) {
    return reply(
      `Oke. Uang sisamu sekarang ${money(Math.max(0, a.remaining))}. Berapa yang mau kamu sisihkan per bulan? Aku hitung dampaknya ke jatah harian dulu sebelum kamu putuskan.`,
      { suggestions: ["200 ribu", "500 ribu"] }
    );
  }

  return reply(
    "Aku bisa bantu cek apakah sesuatu aman dibeli, lihat sisa uang dan tagihanmu, atau rencanakan tabungan. Mau mulai dari mana?",
    {
      suggestions: [
        "Mau beli sepatu 450 ribu, aman?",
        "Sisa uangku berapa?",
        "Tagihan apa saja?",
      ],
    }
  );
}
