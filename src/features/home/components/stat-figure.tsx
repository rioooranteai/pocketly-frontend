import type { LucideIcon } from "lucide-react";

/** One headline number under the score: a mark, the figure, its name. */
export function StatFigure({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon;
  value: string;
  label: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background text-foreground/70"
        >
          <Icon size={14} />
        </span>
        <span className="text-[34px] leading-none font-medium tracking-tight tabular-nums">
          {value}
        </span>
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
