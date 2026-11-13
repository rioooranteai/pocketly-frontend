"use client";

import {
  PiggyBank,
  Receipt,
  ShoppingBag,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "use-intl";

import { AssistantAvatar } from "@/features/assistant/components/message-list";
import { useAuthStore } from "@/stores/auth";

const STARTERS: { key: "buy" | "left" | "bills" | "save"; icon: LucideIcon }[] =
  [
    { key: "buy", icon: ShoppingBag },
    { key: "left", icon: Wallet },
    { key: "bills", icon: Receipt },
    { key: "save", icon: PiggyBank },
  ];

/** A fresh conversation: who the assistant is, and four ways to start. */
export function EmptyState({ onStart }: { onStart: (text: string) => void }) {
  const t = useTranslations("assistant.empty");
  const firstName = useAuthStore((s) => s.user?.name)
    ?.trim()
    .split(/\s+/)[0];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center py-8 text-center">
      <AssistantAvatar className="h-12 w-12 [&_svg]:h-5 [&_svg]:w-5" />
      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance">
        {firstName ? t("greeting", { name: firstName }) : t("greetingPlain")}
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-pretty text-muted-foreground">
        {t("intro")}
      </p>
      {/* Tiles: icon on top, the question at the bottom — tap to ask. */}
      <div className="mt-7 grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {STARTERS.map(({ key, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onStart(t(`starters.${key}.prompt`))}
            title={t(`starters.${key}.title`)}
            className="group flex h-[118px] flex-col justify-between rounded-2xl border border-border bg-card p-3.5 text-left transition-[background-color,border-color,translate] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <Icon size={18} aria-hidden="true" className="text-primary" />
            <span className="text-[13px] leading-snug font-medium text-pretty">
              {t(`starters.${key}.prompt`)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
