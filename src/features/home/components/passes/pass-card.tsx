import type { ReactNode } from "react";
import { MoreVertical, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const SURFACES = {
  warning: {
    card: "bg-surface-warning pb-5",
    badge: "text-surface-warning",
    action: "bg-white/35",
    watermark: "-right-6 top-10",
  },
  safe: {
    card: "bg-surface-safe pb-4",
    badge: "text-surface-safe",
    action: "bg-white/45",
    watermark: "-right-5 top-8",
  },
} as const;

/**
 * The "wallet pass" frame shared by the pattern and wishlist cards: a
 * tinted card, a large faint icon behind it, and a header row — dark
 * badge, label, and a ⋮ actions button (disabled until its menu exists).
 */
export function PassCard({
  surface,
  icon: Icon,
  watermark: Watermark,
  label,
  actionsLabel,
  children,
}: {
  surface: keyof typeof SURFACES;
  icon: LucideIcon;
  watermark: LucideIcon;
  label: string;
  actionsLabel: string;
  children: ReactNode;
}) {
  const style = SURFACES[surface];

  return (
    <section
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-[20px] px-5 pt-[18px] text-foreground",
        style.card
      )}
    >
      <Watermark
        aria-hidden="true"
        strokeWidth={1.2}
        className={cn(
          "pointer-events-none absolute h-36 w-36 opacity-10",
          style.watermark
        )}
      />

      <div className="relative flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-btn-dark",
            style.badge
          )}
        >
          <Icon size={16} />
        </span>
        <h2 className="flex-1 text-[13px] font-semibold">{label}</h2>
        <button
          type="button"
          disabled
          aria-label={actionsLabel}
          className={cn(
            "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full",
            style.action
          )}
        >
          <MoreVertical size={16} aria-hidden="true" />
        </button>
      </div>

      {children}
    </section>
  );
}

/** What a pass card says when it has nothing to show yet. */
export function PassCardEmpty({
  title,
  hint,
}: {
  title: string;
  hint: string;
}) {
  return (
    <div className="relative mt-3">
      <p className="text-[22px] leading-tight font-bold tracking-tight">
        {title}
      </p>
      <p className="mt-1 text-[13px] text-foreground/70">{hint}</p>
    </div>
  );
}
