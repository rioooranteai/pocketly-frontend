"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { MessageList } from "@/features/assistant/components/message-list";
import { useConversation } from "@/features/assistant/hooks/use-conversations";
import { reportAnchor, ROUTES } from "@/lib/constants";
import { formatDayDate } from "@/lib/dates";
import { toDateInputValue } from "@/lib/utils";

/**
 * One past conversation, read-only. Its answers followed the plan of that
 * day, so it says so up front and offers to ask the same again with
 * today's numbers rather than letting the user reply to old figures.
 */
export function ConversationDetail({
  id,
  onBack,
  onAskAgain,
}: {
  id: string;
  onBack: () => void;
  onAskAgain: (question: string) => void;
}) {
  const t = useTranslations("assistant.history");
  const locale = useLocale();
  const { data, isLoading, isError } = useConversation(id);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-4">
        <Button
          variant="ghost"
          onClick={onBack}
          className="-ml-1 h-9 gap-1 rounded-full px-3 text-xs font-semibold"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          {t("back")}
        </Button>
      </div>

      {isError ? (
        <p role="alert" className="px-6 py-10 text-center text-sm">
          {t("notFound")}
        </p>
      ) : isLoading || !data ? (
        <div
          aria-busy="true"
          aria-label={t("loading")}
          className="mx-6 mt-3 h-64 animate-pulse rounded-2xl bg-muted"
        />
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-2 pb-4 scrollbar-none">
            <h3 className="text-base font-semibold text-pretty normal-case">
              {data.title}
            </h3>
            <p className="mt-2 rounded-xl bg-status-warning-tint px-3 py-2 text-xs leading-relaxed text-status-warning-strong">
              {t("asOf", {
                date: formatDayDate(
                  toDateInputValue(new Date(data.updated_at)),
                  locale
                ),
              })}
            </p>
            {data.report_ids[0] && (
              <p className="mt-2 text-xs text-muted-foreground">
                {t("ledTo")}{" "}
                <Link
                  href={`${ROUTES.REPORTS}#${reportAnchor(data.report_ids[0])}`}
                  className="font-medium text-primary-strong hover:underline"
                >
                  {t("viewReport")}
                </Link>
              </p>
            )}
            <div className="mt-5">
              <MessageList messages={data.messages} thinking={false} />
            </div>
          </div>
          <div className="border-t border-border px-6 py-4">
            <Button
              variant="primary"
              className="h-11 w-full rounded-full font-semibold"
              onClick={() => onAskAgain(data.title)}
            >
              {t("askAgain")}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
