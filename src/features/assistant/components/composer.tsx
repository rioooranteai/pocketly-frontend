"use client";

import { useRef, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "use-intl";

import { cn } from "@/lib/utils";

/**
 * Where the user types. Enter sends, Shift+Enter starts a new line; the
 * box grows with the text (CSS field-sizing) up to a few lines, then
 * scrolls.
 */
export function Composer({
  value,
  onChange,
  onSend,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: (text: string) => void;
  disabled: boolean;
}) {
  const t = useTranslations("assistant");
  const ref = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim() !== "" && !disabled;

  function send(e?: FormEvent) {
    e?.preventDefault();
    if (!canSend) return;
    onSend(value.trim());
    onChange("");
    ref.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  }

  return (
    <form onSubmit={send} className="px-4 pb-4 @2xl/main:px-5 @2xl/main:pb-5">
      <div className="flex items-end gap-2 rounded-[22px] border border-border bg-background/70 p-1.5 pl-4 focus-within:border-foreground/25">
        <label htmlFor="assistant-input" className="sr-only">
          {t("inputLabel")}
        </label>
        <textarea
          id="assistant-input"
          ref={ref}
          rows={1}
          value={value}
          autoFocus
          placeholder={t("placeholder")}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          className="max-h-40 min-h-10 flex-1 resize-none [field-sizing:content] bg-transparent py-2.5 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label={t("send")}
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            canSend
              ? "bg-primary text-white hover:bg-primary/90"
              : "bg-muted text-muted-foreground"
          )}
        >
          <ArrowUp size={18} />
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">
        {t("disclaimer")}
      </p>
    </form>
  );
}
