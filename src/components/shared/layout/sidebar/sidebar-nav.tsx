import { usePathname } from "next/navigation";
import { useTranslations } from "use-intl";
import { ArrowRightLeft, ChartColumn, House, Target } from "lucide-react";

import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { SidebarNavItem } from "@/components/shared/layout/sidebar/sidebar-nav-item";

// At most four destinations. `comingSoon`: the page isn't built yet —
// shown disabled instead of linking to a 404. Drop the flag once the
// route exists. Arus Kas reuses the transaction list until it has its
// own page.
const NAV_ITEMS = [
  { labelKey: "home", href: ROUTES.DASHBOARD, icon: House },
  {
    labelKey: "cashFlow",
    href: ROUTES.TRANSACTIONS.LIST,
    icon: ArrowRightLeft,
  },
  { labelKey: "plan", href: ROUTES.PLAN, icon: Target, comingSoon: true },
  {
    labelKey: "reports",
    href: ROUTES.REPORTS,
    icon: ChartColumn,
    comingSoon: true,
  },
] as const;

/** The main destinations: icon buttons in the rail, labeled rows in the panel. */
export function SidebarNav({ variant }: { variant: "icon" | "row" }) {
  const pathname = usePathname();
  const t = useTranslations("nav");

  return (
    <nav
      aria-label={t("mainNavigation")}
      className={cn(
        "mt-6 flex flex-col",
        variant === "icon" ? "items-center gap-1" : "gap-0.5"
      )}
    >
      {NAV_ITEMS.map(({ labelKey, ...item }) => (
        <SidebarNavItem
          key={item.href}
          {...item}
          label={t(labelKey)}
          variant={variant}
          isActive={
            pathname === item.href || pathname.startsWith(`${item.href}/`)
          }
        />
      ))}
    </nav>
  );
}
