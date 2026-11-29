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
  // The action (a range switch) sits beside the icon; in a narrow tile
  // (`@container/tile`) it takes a full line under the title instead.
  return (
    <div className="flex flex-wrap items-start gap-3">
      <h3 className="flex-1 pt-1 text-[15px] font-medium">{title}</h3>
      {action && (
        <div className="order-last w-full @sm/tile:order-none @sm/tile:w-auto">
          {action}
        </div>
      )}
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
        "@container/tile flex min-w-0 flex-col rounded-3xl bg-background/70 p-5",
        className
      )}
    >
      <CardHeader icon={icon} title={title} action={action} />
      {children}
    </div>
  );
}
