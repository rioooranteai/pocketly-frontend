import { AlertCircle } from "lucide-react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";

/** Shown in place of the sections when Beranda's data fails to load. */
export function HomeError({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("home");
  const tCommon = useTranslations("common");

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-[20px] bg-card px-6 py-12 text-center"
    >
      <AlertCircle className="text-expense" aria-hidden="true" />
      <p className="text-sm text-foreground">{t("loadFailed")}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {tCommon("tryAgain")}
      </Button>
    </div>
  );
}
