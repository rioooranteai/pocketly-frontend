"use client";

import { useTranslations } from "use-intl";

/** Shown inside the app shell while a page's server part loads. */
export default function AppLoading() {
  const t = useTranslations("status");

  return (
    <div role="status" aria-label={t("loadingPage")} className="space-y-5">
      <div className="h-[68px] animate-pulse rounded-[20px] bg-card" />
      <div className="space-y-4 rounded-[20px] bg-card p-5 @4xl/main:p-6">
        <div className="h-7 w-40 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-64 max-w-full animate-pulse rounded-md bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted/60" />
      </div>
    </div>
  );
}
