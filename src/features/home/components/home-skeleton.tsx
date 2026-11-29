import { useTranslations } from "use-intl";

/** Mirrors the real layout, so nothing jumps when the data lands. */
export function HomeSkeleton() {
  const t = useTranslations("home");

  return (
    <div
      aria-busy="true"
      aria-label={t("loading")}
      className="flex flex-1 flex-col gap-4 @4xl/main:flex-row"
    >
      <div className="flex min-w-0 flex-col gap-4 @4xl/main:flex-[8]">
        <div className="h-64 animate-pulse rounded-[20px] bg-card" />
        <div className="h-28 animate-pulse rounded-[20px] bg-card" />
        <div className="grid flex-1 gap-4 @2xl/main:grid-cols-2">
          <div className="h-52 animate-pulse rounded-[20px] bg-card" />
          <div className="h-52 animate-pulse rounded-[20px] bg-card" />
        </div>
      </div>
      <div className="min-h-[28rem] animate-pulse rounded-[20px] bg-card @4xl/main:flex-[4]" />
    </div>
  );
}
