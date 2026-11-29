import { usePathname } from "next/navigation";
import { useTranslations } from "use-intl";
import { History, House, Sparkles, Target, WalletCards } from "lucide-react";

import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { SidebarNavItem } from "@/components/shared/layout/sidebar/sidebar-nav-item";

// The main destinations, kept to five. Dompet logs what happened (money
// out and in), Rencana holds what the plan is built on, Asisten is where
// the user talks to Pocketly, and Laporan keeps every change Pocketly
// made to the plan and why. Dompet is still served at /transactions.
const NAV_ITEMS = [
  { labelKey: "home", href: ROUTES.DASHBOARD, icon: House },
  {
    labelKey: "wallet",
    href: ROUTES.TRANSACTIONS.LIST,
    icon: WalletCards,
  },
  { labelKey: "plan", href: ROUTES.PLAN, icon: Target },
  { labelKey: "assistant", href: ROUTES.CHATBOT, icon: Sparkles },
  { labelKey: "reports", href: ROUTES.REPORTS, icon: History },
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
