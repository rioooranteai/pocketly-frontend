import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { assistantApi } from "@/features/assistant/api";
import { useAssistantStore } from "@/stores/assistant";
import { isApiMocking } from "@/lib/env";
import { toRfc3339 } from "@/lib/utils";
import type { FinancialStatus } from "@/types/api";

const PREVIEWABLE: FinancialStatus[] = ["safe", "warning", "stop"];

/** Dummy-data mode only: `?status=` previews a state, like Rencana. */
function usePreviewStatus(): FinancialStatus | undefined {
  const requested = useSearchParams().get("status");
  return isApiMocking && PREVIEWABLE.includes(requested as FinancialStatus)
    ? (requested as FinancialStatus)
    : undefined;
}

/**
 * Sends one question with the conversation so far. The question shows at
 * once; the answer joins when it lands. The server keeps the exchange in
 * its conversation (a new one on the first question). An answer can
 * change the plan (a wish put away), so everything is refreshed after,
 * the history included. An answer that lands after the chat was started
 * over is dropped: it belongs to the conversation the user left.
 */
export function useSendMessage() {
  const previewStatus = usePreviewStatus();
  const queryClient = useQueryClient();
  const add = useAssistantStore((state) => state.add);
  const setConversationId = useAssistantStore(
    (state) => state.setConversationId
  );

  return useMutation({
    mutationFn: (text: string) => {
      const {
        messages: history,
        conversationId,
        session,
      } = useAssistantStore.getState();
      add({
        id: `user-${Date.now().toString(36)}`,
        role: "user",
        text,
        created_at: toRfc3339(new Date()),
      });
      return assistantApi
        .chat(
          {
            messages: [...history, { role: "user" as const, text }].map(
              ({ role, text: content }) => ({ role, text: content })
            ),
            ...(conversationId ? { conversation_id: conversationId } : {}),
          },
          previewStatus
        )
        .then((answer) => ({ answer, session }));
    },
    onSuccess: ({ answer: { conversation_id, ...message }, session }) => {
      // The plan may have changed either way; the chat only if it's
      // still the one this was asked in.
      void queryClient.invalidateQueries();
      if (session !== useAssistantStore.getState().session) return;
      setConversationId(conversation_id);
      add(message);
    },
  });
}
