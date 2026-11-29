import { toRfc3339 } from "@/lib/utils";
import { agentReportsMock } from "@/mocks/agent";
import type {
  AssistantConversation,
  AssistantConversationSummary,
  AssistantMessage,
} from "@/types/api";

/**
 * Dummy conversation history for the proposed
 * `GET /assistant/conversations(/:id)`. Two past conversations are seeded
 * relative to today, so the history never opens empty; every exchange in
 * Asisten is kept beside them. Kept in sessionStorage, like the mock
 * database: a reload keeps them, a new tab (or `pocketlyMock.reset()`)
 * starts from the seed.
 */

const STORAGE_KEY = "pocketly_mock_conversations";

interface StoredConversation {
  id: string;
  messages: AssistantMessage[];
}

function load(): StoredConversation[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as StoredConversation[];
  } catch {
    // No storage (tests run in node) or corrupt: start from the seed.
  }
  return [];
}

let kept = load();

function persist() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
  } catch {
    // Non-fatal: the history just won't survive a reload.
  }
}

/** A time `days` ago at hh:mm, local. */
function at(now: Date, days: number, hours: number, minutes: number) {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);
  return toRfc3339(date);
}

function seed(now: Date): StoredConversation[] {
  return [
    {
      id: "conv-bills",
      messages: [
        {
          id: "conv-bills-1",
          role: "user",
          text: "Tagihan apa saja minggu ini?",
          created_at: at(now, 1, 8, 10),
        },
        {
          id: "conv-bills-2",
          role: "assistant",
          text: "Ada dua: Listrik PLN Rp350.000 jatuh tempo Kamis, dan cicilan motor Rp780.000 hari Sabtu. Keduanya sudah kusisihkan di rencana, jadi jatah harianmu sudah memperhitungkannya.",
          created_at: at(now, 1, 8, 10),
        },
        {
          id: "conv-bills-3",
          role: "user",
          text: "Kalau listriknya kubayar hari ini, jatahku berubah?",
          created_at: at(now, 1, 8, 12),
        },
        {
          id: "conv-bills-4",
          role: "assistant",
          text: "Tidak. Uangnya memang sudah dipisah dari jatah harian. Bayar sekarang cuma memindahkan tanggalnya, jumlah yang bisa kamu pakai tetap Rp118.000 per hari.",
          created_at: at(now, 1, 8, 12),
        },
      ],
    },
    {
      id: "conv-headphone",
      messages: [
        {
          id: "conv-headphone-1",
          role: "user",
          text: "Aman nggak beli headphone Rp450.000?",
          created_at: at(now, 3, 19, 40),
        },
        {
          id: "conv-headphone-2",
          role: "assistant",
          text: "Bisa, tapi jatah harianmu jadi lebih ketat sampai gajian.",
          created_at: at(now, 3, 19, 40),
          purchase_check: {
            item: "Headphone",
            amount: 450_000,
            verdict: "warning",
            daily_limit_now: 118_000,
            daily_limit_after: 96_000,
            reasons: [
              "Gajian masih 21 hari lagi.",
              "Rp450.000 sama dengan hampir 4 hari jatah.",
            ],
          },
        },
        {
          id: "conv-headphone-3",
          role: "user",
          text: "Oke, aku tunda dulu deh",
          created_at: at(now, 3, 19, 42),
        },
        {
          id: "conv-headphone-4",
          role: "assistant",
          text: "Siap. Kalau mau, headphone-nya bisa kutaruh di wishlist, nanti kukabari kapan aman dibeli.",
          created_at: at(now, 3, 19, 42),
        },
      ],
    },
  ];
}

function all(now: Date) {
  return [...kept, ...seed(now)];
}

function summarize(
  conversation: StoredConversation,
  now: Date
): AssistantConversationSummary {
  const { messages } = conversation;
  return {
    id: conversation.id,
    title: messages.find((m) => m.role === "user")?.text ?? "",
    started_at: messages[0]?.created_at ?? toRfc3339(now),
    updated_at: messages.at(-1)?.created_at ?? toRfc3339(now),
    message_count: messages.length,
    report_ids: agentReportsMock(now)
      .filter(
        (report) =>
          report.trigger.kind === "conversation" &&
          report.trigger.conversation_id === conversation.id
      )
      .map((report) => report.id),
  };
}

/** Every conversation, most recently active first. */
export function conversationsMock(
  now = new Date()
): AssistantConversationSummary[] {
  return all(now)
    .map((conversation) => summarize(conversation, now))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export function conversationMock(
  id: string,
  now = new Date()
): AssistantConversation | undefined {
  const conversation = all(now).find((c) => c.id === id);
  return conversation && { ...summarize(conversation, now), ...conversation };
}

/** An id for a conversation that starts with this question. */
export function newConversationId() {
  return `conv-${Date.now().toString(36)}-${kept.length + 1}`;
}

/** Keeps one question and its answer in their conversation. */
export function keepExchangeMock(
  id: string,
  question: string,
  answer: AssistantMessage,
  now = new Date()
) {
  const asked: AssistantMessage = {
    id: `${answer.id}-q`,
    role: "user",
    text: question,
    created_at: toRfc3339(now),
  };
  const existing = kept.find((c) => c.id === id);
  kept = existing
    ? kept.map((c) =>
        c.id === id ? { ...c, messages: [...c.messages, asked, answer] } : c
      )
    : [{ id, messages: [asked, answer] }, ...kept];
  persist();
}

export function resetConversationsMock() {
  kept = [];
  persist();
}
