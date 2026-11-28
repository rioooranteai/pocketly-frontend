import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useTranslations } from "use-intl";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * The one global action: check a purchase before paying. It opens the
 * assistant with the question already started.
 *
 * `variant="row"`: full-width pill with a hint below (panel).
 * `variant="icon"`: round icon button (collapsed rail).
 */
export function BuyAction({ variant }: { variant: "row" | "icon" }) {
  const t = useTranslations("nav");
  const isIcon = variant === "icon";

  const link = (
    <Link
      href={`${ROUTES.CHATBOT}?intent=buy`}
      title={isIcon ? t("buyAction") : undefined}
      className={cn(
        "flex items-center justify-center rounded-full bg-sidebar-primary text-white transition-opacity hover:opacity-90",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
        isIcon ? "h-10 w-10" : "h-[46px] w-full gap-2 text-sm font-semibold"
      )}
    >
      <ShoppingBag size={17} aria-hidden="true" />
      <span className={cn(isIcon && "sr-only")}>{t("buyAction")}</span>
    </Link>
  );

  if (isIcon) return link;

  return (
    <>
      {link}
      <p className="mt-2 text-center text-[11px] text-sidebar-foreground">
        {t("buyHint")}
      </p>
    </>
  );
}
