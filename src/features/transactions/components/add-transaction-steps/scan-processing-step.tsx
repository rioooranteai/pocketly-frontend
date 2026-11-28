import { Loader2 } from "lucide-react";
import { useTranslations } from "use-intl";

export function ScanProcessingStep() {
  const t = useTranslations("transactions.add");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-14 text-center">
      <Loader2 size={32} className="animate-spin text-primary" />
      <div>
        <p className="text-sm font-medium text-foreground">
          {t("processingTitle")}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {t("processingHint")}
        </p>
      </div>
    </div>
  );
}
