import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

/** Pocketly's mark wherever it speaks: chat messages, agent reports. */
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
