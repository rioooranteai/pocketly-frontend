import { Languages, LogOut, User } from "lucide-react";
import { useTranslations } from "use-intl";

import { LanguageSwitcher } from "@/components/shared/i18n/language-switcher";
import { cn } from "@/lib/utils";
import { endSession } from "@/stores/auth";

const ITEM_CLASS =
  "flex h-10 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring";

/**
 * The popup content of the account menu. A plain group of buttons rather
 * than an ARIA `role="menu"`: that role promises arrow-key navigation and
 * allows only menu items inside, and the language switch is a toggle
 * group, not a menu item. `className` positions it next to its trigger.
 *
 * Always mounted, so closing can animate too: it grows out of the gear
 * (bottom-left origin) with the app's sheet easing and shrinks back a
 * little faster. `invisible` joins the transition, so it only flips at
 * the end of the fade-out — and while hidden, nothing inside can be
 * clicked, tabbed to or read out.
 */
export function AccountMenuPanel({
  id,
  open,
  className,
}: {
  id: string;
  open: boolean;
  className?: string;
}) {
  const t = useTranslations("nav");
  const tLanguage = useTranslations("language");

  return (
    <div
      id={id}
      role="group"
      aria-label={t("accountMenu")}
      className={cn(
        "absolute z-30 flex flex-col gap-0.5 rounded-2xl border border-white/10 bg-sidebar-accent p-1.5 text-white shadow-[0_16px_40px_rgba(0,0,0,0.45)]",
        // Tailwind 4's scale-*/translate-* set the `scale`/`translate`
        // properties, not `transform`, so those are what transition.
        "origin-bottom-left transition-[opacity,translate,scale,visibility] motion-reduce:transition-none",
        open
          ? "visible translate-x-0 scale-100 opacity-100 duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]"
          : "invisible -translate-x-1.5 scale-95 opacity-0 duration-150 ease-in",
        className
      )}
    >
      {/* Profile page isn't built yet — shown, but disabled. */}
      <button
        type="button"
        aria-disabled="true"
        title={t("comingSoonTitle", { label: t("profile") })}
        className={cn(ITEM_CLASS, "cursor-not-allowed opacity-50")}
      >
        <User size={17} aria-hidden="true" />
        <span className="flex-1">{t("profile")}</span>
        <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-sidebar-foreground">
          {t("comingSoon")}
        </span>
      </button>

      <div className="flex h-11 items-center gap-2.5 rounded-[10px] pr-1.5 pl-2.5 text-sm font-medium">
        <Languages size={17} aria-hidden="true" />
        <span aria-hidden="true" className="flex-1">
          {tLanguage("label")}
        </span>
        <LanguageSwitcher tone="menu" />
      </div>

      <hr className="mx-1.5 my-1 border-white/10" />

      <button
        type="button"
        // AuthGuard sends the now signed-out user to /login.
        onClick={endSession}
        className={cn(ITEM_CLASS, "text-sidebar-destructive hover:bg-white/5")}
      >
        <LogOut size={17} aria-hidden="true" />
        {t("logout")}
      </button>
    </div>
  );
}
