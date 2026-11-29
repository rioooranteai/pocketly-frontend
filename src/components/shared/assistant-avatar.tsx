import { PocketlyMark } from "@/components/shared/brand/pocketly-mark";
import { cn } from "@/lib/utils";

/**
 * Pocketly's face wherever it speaks: chat messages, agent reports. The
 * brand mark itself, so the one talking is plainly the app. The mark
 * scales with the circle; resize it with `className` alone.
 */
export function AssistantAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
        className
      )}
    >
      <PocketlyMark className="size-2/3" />
    </span>
  );
}
