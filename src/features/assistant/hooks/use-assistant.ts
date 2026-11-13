import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { assistantApi } from "@/features/assistant/api";
import { useAssistantStore } from "@/features/assistant/store";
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
 * once; the answer joins when it lands. An answer can change the plan (a
 * wish put away), so everything is refreshed after.
 */
export function useSendMessage() {
  const previewStatus = usePreviewStatus();
  const queryClient = useQueryClient();
  const add = useAssistantStore((state) => state.add);

  return useMutation({
    mutationFn: (text: string) => {
      const history = useAssistantStore.getState().messages;
      add({
        id: `user-${Date.now().toString(36)}`,
        role: "user",
        text,
        created_at: toRfc3339(new Date()),
      });
      return assistantApi.chat(
        {
          messages: [...history, { role: "user" as const, text }].map(
            ({ role, text: content }) => ({ role, text: content })
          ),
        },
        previewStatus
      );
    },
    onSuccess: (message) => {
      add(message);
      void queryClient.invalidateQueries();
    },
  });
}
