import { apiClient } from "@/lib/api-client";
import type {
  AssistantChatRequest,
  AssistantMessage,
  FinancialStatus,
} from "@/types/api";

/**
 * Assistant API. `POST /assistant/chat` is still a proposal (see
 * AssistantMessage in `@/types/api`); only mock mode answers it.
 * `previewStatus` is for the dummy API, like Beranda's and Rencana's.
 */
export const assistantApi = {
  chat(data: AssistantChatRequest, previewStatus?: FinancialStatus) {
    const query = previewStatus ? `?status=${previewStatus}` : "";
    return apiClient.post<AssistantMessage>(`/assistant/chat${query}`, data);
  },
};
