"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { useConversations } from "@/features/assistant/hooks/use-conversations";
import { reportAnchor, ROUTES } from "@/lib/constants";
import { groupByLocalDay, useDayLabel } from "@/lib/day-groups";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import type { AssistantConversationSummary } from "@/types/api";

/**
 * Past conversations, most recently active first, grouped by day. Each
 * opens read-only; the one open in the chat right now is marked and
 * closes the panel instead. A conversation that changed the plan links
 * to its report on Laporan.
 */
export function ConversationList({
  currentId,
  onOpen,
  onBackToChat,
}: {
  currentId: string | null;
  onOpen: (id: string) => void;
  onBackToChat: () => void;
}) {
  const t = useTranslations("assistant.history");
  const tCommon = useTranslations("common");
  const dayLabel = useDayLabel();
  const { data, isLoading, isError, refetch } = useConversations();

  if (isError) {
    return (
      <div role="alert" className="px-6 py-10 text-center">
        <p className="text-sm">{t("failed")}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3 rounded-full"
          onClick={() => void refetch()}
        >
          {tCommon("tryAgain")}
        </Button>
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div
        aria-busy="true"
        aria-label={t("loading")}
        className="flex flex-col gap-2 px-4"
      >
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="px-6 py-10 text-center">
        <p className="text-[15px] font-semibold">{t("empty")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("emptyHint")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-4">
      {groupByLocalDay(data, (c) => c.updated_at).map(({ day, items }) => (
        <section key={day} aria-labelledby={`conversations-${day}`}>
          <h3
            id={`conversations-${day}`}
            className="px-2 text-xs font-semibold text-muted-foreground"
          >
            {dayLabel(day)}
          </h3>
          <ul className="mt-1.5 flex flex-col gap-1">
            {items.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                current={conversation.id === currentId}
                onOpen={() =>
                  conversation.id === currentId
                    ? onBackToChat()
                    : onOpen(conversation.id)
                }
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ConversationItem({
  conversation,
  current,
  onOpen,
}: {
  conversation: AssistantConversationSummary;
  current: boolean;
  onOpen: () => void;
}) {
  const t = useTranslations("assistant.history");
  const locale = useLocale() as Locale;
  const time = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeStyle: "short",
  }).format(new Date(conversation.updated_at));
  const [firstReport] = conversation.report_ids;

  return (
    <li className="rounded-2xl transition-colors hover:bg-muted/60">
      <button
        type="button"
        onClick={onOpen}
        className="w-full rounded-2xl px-3 pt-2.5 pb-2 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span className="line-clamp-2 text-sm font-medium text-pretty normal-case">
          {conversation.title}
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
          {t("meta", { time, count: conversation.message_count })}
          {current && (
            <span className="rounded-full bg-primary/10 px-2 py-px font-semibold text-primary-strong">
              {t("current")}
            </span>
          )}
        </span>
      </button>
      {firstReport && (
        <Link
          href={`${ROUTES.REPORTS}#${reportAnchor(firstReport)}`}
          className="mx-3 mb-2.5 inline-flex rounded-full text-xs font-medium text-primary-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t("reports", { count: conversation.report_ids.length })}
        </Link>
      )}
    </li>
  );
}
