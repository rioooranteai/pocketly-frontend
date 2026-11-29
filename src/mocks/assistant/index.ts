import type { ReplyRule } from "@/mocks/assistant/context";
import { purchaseRule } from "@/mocks/assistant/purchase";
import {
  billsRule,
  fallbackReply,
  leftRule,
  monthlySavingRule,
  replanRule,
  reportDiscussionRule,
  savingGoalRule,
  savingIntroRule,
  wishlistRule,
} from "@/mocks/assistant/rules";
import { buildPlanMock } from "@/mocks/plan";
import type {
  AssistantChatRequest,
  AssistantMessage,
  FinancialStatus,
  TransactionResponse,
} from "@/types/api";

export { parseAmount } from "@/mocks/assistant/text";

/**
 * Dummy assistant for the proposed `POST /assistant/chat`. No model: it
 * reads the question with keyword rules, tried in order (the first that
 * applies answers), and answers from the same plan, bills and Dompet the
 * rest of the app shows, so its numbers agree with the screens. It asks
 * before it judges (a purchase needs a price).
 */
const RULES: ReplyRule[] = [
  monthlySavingRule,
  reportDiscussionRule,
  replanRule,
  wishlistRule,
  purchaseRule,
  leftRule,
  billsRule,
  savingIntroRule,
  savingGoalRule,
];

export function assistantReplyMock(
  body: AssistantChatRequest,
  status: FinancialStatus = "safe",
  now: Date = new Date(),
  transactions: TransactionResponse[] = []
): AssistantMessage {
  const history = body.messages;
  const question = history[history.length - 1]?.text ?? "";
  const previous = history[history.length - 2];
  const ctx = {
    question,
    text: question.toLowerCase(),
    history,
    plan: buildPlanMock(status, now, transactions),
    now,
    conversationId: body.conversation_id,
    asked: (phrase: string) =>
      previous?.role === "assistant" && previous.text.includes(phrase),
  };
  for (const rule of RULES) {
    const answer = rule(ctx);
    if (answer) return answer;
  }
  return fallbackReply();
}
