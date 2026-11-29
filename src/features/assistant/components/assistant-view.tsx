"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MessagesSquare, RotateCcw } from "lucide-react";
import { useTranslations } from "use-intl";

import { AssistantAvatar } from "@/components/shared/assistant-avatar";
import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { Button } from "@/components/ui/button";
import { Composer } from "@/features/assistant/components/composer";
import { EmptyState } from "@/features/assistant/components/empty-state";
import { ConversationHistory } from "@/features/assistant/components/history/conversation-history";
import { MessageList } from "@/features/assistant/components/message-list";
import { useSendMessage } from "@/features/assistant/hooks/use-assistant";
import { useAssistantStore } from "@/stores/assistant";

/**
 * Asisten: a chat that answers from the user's own plan and Dompet —
 * "aman dibeli?", what is left, the bills, saving up. It asks before it
 * judges and never moves money itself. It is a main destination of its
 * own; a shortcut can open it with the question already started
 * (`?intent=buy`), and an agent report's "Diskusikan"
 * opens it to talk that report through (`?intent=report`). The reports
 * themselves have their own page (Laporan). Past conversations open from
 * "Riwayat", or straight from a report (`?conversation=<id>`).
 */
export function AssistantView() {
  const t = useTranslations("assistant");
  const messages = useAssistantStore((state) => state.messages);
  const clear = useAssistantStore((state) => state.clear);
  const conversationId = useAssistantStore((state) => state.conversationId);
  const send = useSendMessage();
  const searchParams = useSearchParams();
  const intent = searchParams.get("intent");
  const linkedConversation = searchParams.get("conversation");
  const [historyOpen, setHistoryOpen] = useState(linkedConversation !== null);
  const [openConversation, setOpenConversation] = useState(linkedConversation);
  // `?about=` names the report a Laporan card was opened from.
  const about = searchParams.get("about");
  const [draft, setDraft] = useState(() =>
    intent === "buy"
      ? t("buyPrefill")
      : intent === "report"
        ? about
          ? t("reportAboutPrefill", { about })
          : t("reportPrefill")
        : ""
  );

  // `?conversation=` opens that past conversation — on arrival and on
  // any later link while Asisten stays open — then leaves the URL, so a
  // reload doesn't open it again. (State follows the param during render;
  // the effect only tidies the URL.)
  const [seenConversation, setSeenConversation] = useState(linkedConversation);
  if (linkedConversation !== seenConversation) {
    setSeenConversation(linkedConversation);
    if (linkedConversation !== null) {
      setHistoryOpen(true);
      setOpenConversation(linkedConversation);
    }
  }
  useEffect(() => {
    if (linkedConversation === null) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("conversation");
    window.history.replaceState(null, "", url);
  }, [linkedConversation]);
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view as the conversation grows.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, send.isPending]);

  function ask(text: string) {
    if (send.isPending) return;
    send.mutate(text);
  }

  function startOver() {
    clear();
    send.reset();
  }

  /** A past question, asked again against today's plan in a new chat. */
  function askAgain(question: string) {
    startOver();
    setDraft(question);
    setHistoryOpen(false);
    setOpenConversation(null);
  }

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-4 pb-24 lg:h-full lg:min-h-0 lg:pb-0">
      <DocumentTitle page="assistant" />

      <div className="flex min-h-0 flex-1 flex-col">
        <section className="flex min-h-[calc(100dvh-8rem)] min-w-0 flex-1 flex-col rounded-[20px] bg-card lg:min-h-0">
          <header className="flex items-center gap-3 border-b border-border px-5 py-4">
            <AssistantAvatar />
            <div className="min-w-0 flex-1">
              <h1 className="text-[15px] font-semibold">{t("title")}</h1>
              <p className="truncate text-xs text-muted-foreground">
                {t("subtitle")}
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={() => setHistoryOpen(true)}
              className="h-9 gap-1.5 rounded-full px-3 text-xs font-semibold"
            >
              <MessagesSquare size={14} aria-hidden="true" />
              <span className="@max-xl/main:sr-only">{t("history.open")}</span>
            </Button>
            {messages.length > 0 && (
              <Button
                variant="ghost"
                onClick={startOver}
                className="h-9 gap-1.5 rounded-full px-3 text-xs font-semibold"
              >
                <RotateCcw size={14} aria-hidden="true" />
                {t("newChat")}
              </Button>
            )}
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 scrollbar-none @2xl/main:px-6">
            {messages.length === 0 && !send.isPending ? (
              <EmptyState onStart={ask} />
            ) : (
              <MessageList
                messages={messages}
                thinking={send.isPending}
                onSuggestion={ask}
              />
            )}
            {send.isError && (
              <p
                role="alert"
                className="mt-4 text-center text-sm text-status-stop-strong"
              >
                {t("failed")}
              </p>
            )}
            <div ref={endRef} />
          </div>

          <Composer
            value={draft}
            onChange={setDraft}
            onSend={ask}
            disabled={send.isPending}
          />
        </section>
      </div>

      <ConversationHistory
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        openId={openConversation}
        onOpenIdChange={setOpenConversation}
        currentId={conversationId}
        onAskAgain={askAgain}
      />
    </div>
  );
}
