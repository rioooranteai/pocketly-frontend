"use client";

import Link from "next/link";
import { SearchX } from "lucide-react";
import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { StatusScreen } from "@/components/shared/feedback/status-screen";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

export function NotFoundScreen() {
  const t = useTranslations("status");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <DocumentTitle page="notFound" />
      <StatusScreen
        className="w-full max-w-lg rounded-3xl bg-card"
        icon={<SearchX size={28} />}
        title={t("notFoundTitle")}
        description={t("notFoundDescription")}
      >
        <Button asChild className="rounded-full px-5">
          <Link href={ROUTES.DASHBOARD}>{t("toDashboard")}</Link>
        </Button>
      </StatusScreen>
    </main>
  );
}
