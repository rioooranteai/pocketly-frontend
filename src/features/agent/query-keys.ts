/**
 * Query key factory for the agent. Once the backend runs the agent, any
 * write that moves money (a transaction, income, a bill paid) should
 * also invalidate `agentKeys.all`: that is when a new report appears.
 * Asisten already refreshes every query after a reply, which covers the
 * agent re-planning from a conversation.
 */
export const agentKeys = {
  all: ["agent"] as const,
  reports: () => [...agentKeys.all, "reports"] as const,
};
