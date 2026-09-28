"use client";

import { useTranslations } from "use-intl";

import type { id } from "@/lib/i18n/messages/id";

type PageKey = Exclude<keyof (typeof id)["pageTitle"], "template">;

/**
 * The tab title in the UI language, e.g. "Transaksi · Pocketly". React 19
 * hoists `<title>` into `<head>`; pages don't set a metadata title, since
 * the server can't know the saved language.
 */
export function DocumentTitle({ page }: { page: PageKey }) {
  const t = useTranslations("pageTitle");
  return <title>{t("template", { title: t(page) })}</title>;
}
