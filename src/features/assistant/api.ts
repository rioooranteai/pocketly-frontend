import { apiClient } from "@/lib/api-client";
import type {
  AssistantChatReply,
  AssistantChatRequest,
  AssistantConversation,
  AssistantConversationsResponse,
  FinancialStatus,
} from "@/types/api";

/**
 * Assistant API. Every route is still a proposal (see AssistantMessage
 * and AssistantConversation in `@/types/api`); only mock mode answers
 * them. `previewStatus` is for the dummy API, like Beranda's and Rencana's.
 */
export const assistantApi = {
  chat(data: AssistantChatRequest, previewStatus?: FinancialStatus) {
    const query = previewStatus ? `?status=${previewStatus}` : "";
    return apiClient.post<AssistantChatReply>(`/assistant/chat${query}`, data);
  },

  /** This user's past conversations, most recently active first. */
  conversations(signal?: AbortSignal) {
    return apiClient.get<AssistantConversationsResponse>(
      "/assistant/conversations",
      { signal }
    );
  },

  /** One past conversation with every message. */
  conversation(id: string, signal?: AbortSignal) {
    return apiClient.get<AssistantConversation>(
      `/assistant/conversations/${encodeURIComponent(id)}`,
      { signal }
    );
  },
};
