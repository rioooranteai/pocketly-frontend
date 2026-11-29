import { addAgentReportMock } from "@/mocks/agent";
import type { ReplyRule } from "@/mocks/assistant/context";
import {
  has,
  lastCheck,
  money,
  parseAmount,
  reply,
} from "@/mocks/assistant/text";
import { buildBillsMock } from "@/mocks/bills";
import { addPlanWishMock } from "@/mocks/plan";
import { toRfc3339 } from "@/lib/utils";

/** An answer to "berapa per bulan?": weigh the saving, don't set it. */
export const monthlySavingRule: ReplyRule = ({ asked, question, plan }) => {
  const monthly = asked("per bulan") ? parseAmount(question) : null;
  if (!monthly) return null;
  const a = plan.allocation;
  const daily = Math.max(
    0,
    Math.floor((a.remaining - monthly) / Math.max(1, plan.days_to_payday))
  );
  return reply(
    `Kalau ${money(monthly)} disisihkan bulan ini, jatah harianmu jadi ${money(daily)} (sekarang ${money(a.daily_limit)}). Kalau cocok, buat tabungannya di Rencana. Setorannya nanti kuatur sendiri dan kulaporkan.`,
    { suggestions: ["Sisa uangku berapa?"] }
  );
};

/**
 * "Diskusikan" from an agent report: say what changed, then ask about
 * the user's reality — that is what the agent re-plans from.
 */
export const reportDiscussionRule: ReplyRule = ({ text }) =>
  has(text, "perubahan rencana")
    ? reply(
        "Tadi setoran Liburan Bali bulan ini kukurangi Rp150.000 dan jaket denim kutunda, supaya tagihan listrik tanggal 20 tetap aman. Ada yang beda dari kenyataanmu? Misalnya sepatu futsal itu untuk turnamen, atau ada uang masuk yang belum tercatat. Ceritakan saja, nanti rencananya kususun ulang.",
        {
          suggestions: [
            "Sepatunya untuk turnamen minggu depan",
            "Ada uang masuk yang belum kucatat",
          ],
        }
      )
    : null;

/**
 * The user's reality, told after a report: the agent re-plans from it
 * and reports again, the same way as after anything else.
 */
export const replanRule: ReplyRule = ({ text, now, conversationId }) => {
  if (!has(text, "turnamen")) return null;
  addAgentReportMock({
    created_at: toRfc3339(now),
    trigger: {
      kind: "conversation",
      occurred_at: toRfc3339(now),
      conversation_id: conversationId,
    },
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
};

/** Put the purchase weighed earlier on the wishlist — only when asked. */
export const wishlistRule: ReplyRule = ({ text, history, plan, now }) => {
  if (!has(text, "wishlist", "tunda")) return null;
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
};

export const leftRule: ReplyRule = ({ text, plan }) => {
  if (!has(text, "sisa", "jatah", "uang", "saldo")) return null;
  const a = plan.allocation;
  const days = plan.days_to_payday;
  const over = a.remaining < 0;
  return reply(
    over
      ? `Uang sisamu sudah lewat ${money(-a.remaining)} dari rencana. Jatah harianmu ${money(0)} sampai gajian ${days} hari lagi. Mau aku bantu cari cara menutupnya?`
      : `Uang sisamu sampai gajian ${money(a.remaining)}, jadi jatah hari ini ${money(a.daily_limit)}. Gajian ${days} hari lagi.`,
    {
      suggestions: over
        ? ["Iya, bantu aku", "Tagihan apa saja?"]
        : ["Mau beli sesuatu", "Tagihan apa saja?"],
    }
  );
};

export const billsRule: ReplyRule = ({ text, now }) => {
  if (!has(text, "tagihan", "utang", "cicilan", "bayar")) return null;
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
};

/** Saving: interview first — what for and how much — never set it alone. */
export const savingIntroRule: ReplyRule = ({ text }) =>
  has(text, "nabung", "tabung", "hemat", "bantu")
    ? reply(
        "Boleh. Sebelum aku sarankan apa pun, ceritakan dulu: mau nabung untuk apa, dan kira-kira kapan butuhnya?",
        { suggestions: ["Dana darurat", "Liburan akhir tahun", "Beli laptop"] }
      )
    : null;

export const savingGoalRule: ReplyRule = ({ text, plan }) =>
  has(text, "darurat", "liburan", "laptop", "motor", "rumah")
    ? reply(
        `Oke. Uang sisamu sekarang ${money(Math.max(0, plan.allocation.remaining))}. Berapa yang mau kamu sisihkan per bulan? Aku hitung dampaknya ke jatah harian dulu sebelum kamu putuskan.`,
        { suggestions: ["200 ribu", "500 ribu"] }
      )
    : null;

/** When nothing else fits: what the assistant can do. */
export const fallbackReply = () =>
  reply(
    "Aku bisa bantu cek apakah sesuatu aman dibeli, lihat sisa uang dan tagihanmu, atau rencanakan tabungan. Mau mulai dari mana?",
    {
      suggestions: [
        "Mau beli sepatu 450 ribu, aman?",
        "Sisa uangku berapa?",
        "Tagihan apa saja?",
      ],
    }
  );
