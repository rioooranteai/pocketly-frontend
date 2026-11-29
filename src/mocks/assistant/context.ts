import type { buildPlanMock } from "@/mocks/plan";
import type { AssistantChatRequest, AssistantMessage } from "@/types/api";

/** What every rule gets: the question, the conversation, the plan. */
export interface ReplyContext {
  /** The new question as typed. */
  question: string;
  /** The same, lower-cased, for matching. */
  text: string;
  history: AssistantChatRequest["messages"];
  plan: ReturnType<typeof buildPlanMock>;
  now: Date;
  /** The conversation this question belongs to, when it is kept. */
  conversationId?: string;
  /** Whether the assistant's last message asked this. */
  asked: (phrase: string) => boolean;
}

/** One way of answering: a reply when it applies, null to pass it on. */
export type ReplyRule = (ctx: ReplyContext) => AssistantMessage | null;
