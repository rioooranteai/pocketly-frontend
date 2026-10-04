import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** The header every card here shares: title, and its icon in a disc. */
function CardHeader({
  icon: Icon,
  title,
  action,
  highlighted = false,
}: {
  icon: LucideIcon;
  title: string;
  /** Controls that sit beside the icon, e.g. a range switch. */
  action?: React.ReactNode;
  highlighted?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <h3 className="pt-1 text-[15px] font-medium">{title}</h3>
      <div className="flex shrink-0 items-center gap-2">
        {action}
        <span
          aria-hidden="true"
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            highlighted
              ? "bg-white text-foreground"
              : "border border-foreground/70 text-foreground"
          )}
        >
          <Icon size={15} />
        </span>
      </div>
    </div>
  );
}

/** A soft grey card with the shared header, for a chart or other content. */
export function Tile({
  icon,
  title,
  action,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col rounded-3xl bg-background/70 p-5",
        className
      )}
    >
      <CardHeader icon={icon} title={title} action={action} />
      {children}
    </div>
  );
}

/**
 * A headline figure: title with its icon in a disc, one big value, one line
 * of context under it. `highlighted` fills the lead card with the brand
 * colour.
 */
export function StatCard({
  icon,
  title,
  value,
  highlighted = false,
  children,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
  highlighted?: boolean;
  /** The context line under the value. */
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col rounded-3xl p-5 xl:h-[140px]",
        highlighted ? "bg-primary text-white" : "bg-background/70"
      )}
    >
      <CardHeader icon={icon} title={title} highlighted={highlighted} />
      <p className="mt-3 truncate text-[30px] leading-tight font-medium tracking-tight tabular-nums">
        {value}
      </p>
      <p
        className={cn(
          "mt-1.5 flex items-center gap-1.5 text-xs",
          highlighted ? "text-white" : "text-muted-foreground"
        )}
      >
        {children}
      </p>
    </div>
  );
}
