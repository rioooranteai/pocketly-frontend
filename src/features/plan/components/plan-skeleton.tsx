import { useTranslations } from "use-intl";

/** Roughly the shape of a tab, so nothing jumps when the data lands. */
export function PlanSkeleton() {
  const t = useTranslations("plan");

  return (
    <div
      aria-busy="true"
      aria-label={t("loading")}
      className="flex flex-col gap-4 p-5 @2xl/main:px-6"
    >
      <div className="h-64 animate-pulse rounded-[20px] bg-muted" />
      <div className="grid gap-4 @xl/main:grid-cols-2 @4xl/main:grid-cols-3">
        <div className="h-40 animate-pulse rounded-[20px] bg-muted" />
        <div className="h-40 animate-pulse rounded-[20px] bg-muted" />
        <div className="h-40 animate-pulse rounded-[20px] bg-muted" />
      </div>
    </div>
  );
}
