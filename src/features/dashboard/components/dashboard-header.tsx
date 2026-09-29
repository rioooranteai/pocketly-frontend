"use client";

import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";

export function DashboardHeader() {
  const t = useTranslations("dashboard");

  return (
    <div>
      <DocumentTitle page="dashboard" />
      <h1 className="text-2xl font-semibold text-foreground">{t("title")}</h1>
      <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
    </div>
  );
}
