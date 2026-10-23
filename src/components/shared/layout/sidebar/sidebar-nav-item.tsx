import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface SidebarNavItemProps {
  label: string;
  href: string;
  icon: LucideIcon;
  isActive: boolean;
  /** "icon": square button in the narrow rail. "row": icon + label in the panel. */
  variant: "icon" | "row";
}

/** One sidebar entry — active state = filled accent background. */
export function SidebarNavItem({
  label,
  href,
  icon: Icon,
  isActive,
  variant,
}: SidebarNavItemProps) {
  const isIcon = variant === "icon";

  const className = cn(
    "flex items-center rounded-lg text-sm font-medium transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
    isIcon ? "h-10 w-10 justify-center" : "h-[38px] w-full gap-2.5 px-2.5",
    isActive
      ? "bg-sidebar-accent text-white"
      : "text-sidebar-foreground hover:bg-white/5 hover:text-white"
  );

  const content = (
    <>
      <Icon
        size={isIcon ? 19 : 17}
        aria-hidden="true"
        className={cn("shrink-0", isActive && "text-sidebar-primary")}
      />
      {/* Icon-only in the rail, but the label stays as screen-reader text. */}
      <span className={isIcon ? "sr-only" : "truncate"}>{label}</span>
    </>
  );

  return (
    <Link
      href={href}
      title={isIcon ? label : undefined}
      aria-current={isActive ? "page" : undefined}
      className={className}
    >
      {content}
    </Link>
  );
}
