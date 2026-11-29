/** Asisten's chat. */

import type { FinancialStatus } from "@/types/api/common";

// Draft shape for `POST /api/v1/assistant/chat` — NOT in the backend
// contract yet; only mock mode answers it (src/mocks/assistant/). The
// assistant reads the user's own plan and Dompet. Changes to the plan are
// the agent's (see agent.ts), reported back to the user.

export type AssistantRole = "user" | "assistant";

/** "Aman dibeli?" — a purchase weighed against what is really left. */
export interface AssistantPurchaseCheck {
  /** The user's own wording, e.g. "Sepatu lari". */
  item: string;
  amount: number;
  verdict: FinancialStatus;
  /** Today's limit now, and what it becomes until payday if bought. */
  daily_limit_now: number;
  daily_limit_after: number;
  /** Plain reasons, shown only behind "Kenapa?". */
  reasons: string[];
}

export interface AssistantMessage {
  id: string;
  role: AssistantRole;
  text: string;
  /** RFC 3339 */
  created_at: string;
  purchase_check?: AssistantPurchaseCheck | null;
  /** Quick replies the user can tap to answer. */
  suggestions?: string[];
}

/** The conversation so far, oldest first; the last one is the new question. */
export interface AssistantChatRequest {
  messages: { role: AssistantRole; text: string }[];
  /** The conversation this question belongs to; left out, a new one starts. */
  conversation_id?: string;
}

/** The answer, and the conversation it was saved to. */
export interface AssistantChatReply extends AssistantMessage {
  conversation_id: string;
}

// Draft shapes for the conversation history — NOT in the backend contract
// yet; only mock mode answers them:
// - GET /api/v1/assistant/conversations      → AssistantConversationsResponse
// - GET /api/v1/assistant/conversations/:id  → AssistantConversation
// Past answers are kept as they were: their numbers follow that day's plan.

export interface AssistantConversationSummary {
  id: string;
  /** The first question, as the user asked it. */
  title: string;
  /** RFC 3339 */
  started_at: string;
  /** RFC 3339, the latest message. */
  updated_at: string;
  message_count: number;
  /** Agent reports this conversation led to (the plan changed). */
  report_ids: string[];
}

/** One conversation, every message oldest first. */
export interface AssistantConversation extends AssistantConversationSummary {
  messages: AssistantMessage[];
}

/** This user's conversations, most recently active first. */
export interface AssistantConversationsResponse {
  conversations: AssistantConversationSummary[];
}
