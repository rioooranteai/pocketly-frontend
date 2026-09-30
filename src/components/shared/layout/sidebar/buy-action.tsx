import { ShoppingBag } from "lucide-react";
import { useTranslations } from "use-intl";

import { cn } from "@/lib/utils";

/**
 * The one global action: check a purchase before paying. It opens the
 * assistant, which isn't built yet — so for now it is shown but marked
 * as coming soon rather than leading nowhere.
 *
 * `variant="row"`: full-width pill with a hint below (panel).
 * `variant="icon"`: round icon button (collapsed rail).
 */
export function BuyAction({ variant }: { variant: "row" | "icon" }) {
  const t = useTranslations("nav");
  const isIcon = variant === "icon";

  const button = (
    <button
      type="button"
      aria-disabled="true"
      title={t("comingSoonTitle", { label: t("buyAction") })}
      className={cn(
        "flex cursor-not-allowed items-center justify-center rounded-full bg-sidebar-primary text-white",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
        isIcon ? "h-10 w-10" : "h-[46px] w-full gap-2 text-sm font-semibold"
      )}
    >
      <ShoppingBag size={17} aria-hidden="true" />
      <span className={cn(isIcon && "sr-only")}>{t("buyAction")}</span>
    </button>
  );

  if (isIcon) return button;

  return (
    <>
      {button}
      <p className="mt-2 text-center text-[11px] text-sidebar-foreground">
        {t("buyHint")}
      </p>
    </>
  );
}
