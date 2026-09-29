import { ChevronLeft } from "lucide-react";
import { useTranslations } from "use-intl";

import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";

/**
 * Collapse/expand button. Rendered as a sibling of the sidebar's <aside>
 * (not inside it) and positioned against the wrapper, so it can straddle
 * the aside's edge.
 */
export function SidebarCollapseToggle() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const t = useTranslations("nav");

  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
      className={cn(
        "absolute -right-3 top-14 z-20 flex h-8 w-8 items-center justify-center",
        "rounded-full border border-sidebar-border bg-sidebar text-sidebar-foreground",
        "transition-colors hover:bg-sidebar-accent hover:text-white",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      )}
    >
      <ChevronLeft
        size={14}
        aria-hidden="true"
        className={cn(
          "transition-transform duration-300",
          collapsed && "rotate-180"
        )}
      />
    </button>
  );
}
