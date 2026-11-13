"use client";

import { Sparkles } from "lucide-react";

import { PurchaseCheckCard } from "@/features/assistant/components/purchase-check-card";
import { cn } from "@/lib/utils";
import type { AssistantMessage } from "@/types/api";

/** The assistant's mark beside its messages. */
export function AssistantAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
        className
      )}
    >
      <Sparkles size={15} />
    </span>
  );
}

/**
 * The conversation: the user's questions on the right, the assistant's
 * answers on the left with any purchase check under them. Quick replies
 * sit under the latest answer only — earlier ones are past.
 */
export function MessageList({
  messages,
  thinking,
  onSuggestion,
}: {
  messages: AssistantMessage[];
  thinking: boolean;
  onSuggestion: (text: string) => void;
}) {
  let lastAssistant = -1;
  messages.forEach((m, i) => {
    if (m.role === "assistant") lastAssistant = i;
  });

  return (
    <ol className="flex flex-col gap-5" aria-live="polite">
      {messages.map((message, i) =>
        message.role === "user" ? (
          <li key={message.id} className="flex justify-end">
            <p className="max-w-[80%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm whitespace-pre-line text-white">
              {message.text}
            </p>
          </li>
        ) : (
          <li key={message.id} className="flex gap-2.5">
            <AssistantAvatar />
            <div className="flex min-w-0 flex-1 flex-col items-start">
              <p className="max-w-[85%] rounded-2xl rounded-tl-md bg-background/80 px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line">
                {message.text}
              </p>
              {message.purchase_check && (
                <PurchaseCheckCard check={message.purchase_check} />
              )}
              {i === lastAssistant &&
                !thinking &&
                message.suggestions &&
                message.suggestions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {message.suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => onSuggestion(suggestion)}
                        className="h-8 rounded-full border border-border bg-card px-3 text-xs font-medium transition-colors hover:border-foreground/25 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
            </div>
          </li>
        )
      )}
      {thinking && (
        <li className="flex gap-2.5">
          <AssistantAvatar />
          <span className="flex h-10 items-center gap-1 rounded-2xl rounded-tl-md bg-background/80 px-4">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className={cn(
                  "h-1.5 w-1.5 animate-bounce rounded-full bg-foreground/40 motion-reduce:animate-none",
                  dot === 1 && "[animation-delay:150ms]",
                  dot === 2 && "[animation-delay:300ms]"
                )}
              />
            ))}
          </span>
        </li>
      )}
    </ol>
  );
}
