import { apiClient } from "@/lib/api-client";
import type {
  AgentReportsResponse,
  MarkAgentReportsReadRequest,
} from "@/types/api";

/**
 * Agent reports API. Both endpoints are still proposals — the shapes are
 * drafted in `@/types/api` (AgentReport). Until the backend ships them,
 * only mock mode serves them.
 */
export const agentApi = {
  /** This cycle's reports, newest first. */
  list(signal?: AbortSignal) {
    return apiClient.get<AgentReportsResponse>("/agent/reports", { signal });
  },

  markRead(data: MarkAgentReportsReadRequest) {
    return apiClient.post<void>("/agent/reports/read", data);
  },
};
