import { useQuery } from "@tanstack/react-query";

import { assistantApi } from "@/features/assistant/api";
import { assistantKeys } from "@/features/assistant/query-keys";

/** Past conversations, most recently active first. */
export function useConversations({ enabled = true } = {}) {
  return useQuery({
    queryKey: assistantKeys.conversations(),
    queryFn: ({ signal }) => assistantApi.conversations(signal),
    select: (data) => data.conversations,
    enabled,
  });
}

/** One past conversation, loaded when it is opened. */
export function useConversation(id: string | null) {
  return useQuery({
    queryKey: assistantKeys.conversation(id ?? ""),
    queryFn: ({ signal }) => assistantApi.conversation(id ?? "", signal),
    enabled: id !== null,
  });
}
