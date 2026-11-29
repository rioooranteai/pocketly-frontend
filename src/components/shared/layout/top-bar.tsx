"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "use-intl";

import { TopBarUser } from "@/components/shared/layout/top-bar-user";
import { cn } from "@/lib/utils";

type TopBarProps =
  | {
      search: string;
      onSearchChange: (search: string) => void;
      searchPlaceholder?: string;
      /** Runs on Enter, for pages whose search leads somewhere else. */
      onSubmit?: () => void;
    }
  /** A page with nothing to search: the box is shown, disabled. */
  | {
      search?: never;
      onSearchChange?: never;
      searchPlaceholder?: never;
      onSubmit?: never;
    };

/**
 * Page top bar, the same on every page: search on the left and the
 * signed-in user — name and email — on the right. On a page with
 * something to search (Dompet) the box works and ⌘K / Ctrl+K focuses it;
 * elsewhere it stays in place, disabled, so the bar keeps one shape, and
 * its tooltip says where searching is.
 */
export function TopBar({
  search,
  onSearchChange,
  searchPlaceholder,
  onSubmit,
}: TopBarProps) {
  const t = useTranslations("topBar");
  const inputRef = useRef<HTMLInputElement>(null);
  const disabled = onSearchChange === undefined;

  useEffect(() => {
    if (disabled) return;
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [disabled]);

  return (
    <div className="flex items-center justify-between gap-4 rounded-[20px] bg-card p-3 @4xl/main:px-4">
      <label
        title={disabled ? t("searchUnavailable") : undefined}
        className={cn(
          "flex h-11 w-full min-w-0 items-center gap-2.5 rounded-full bg-background px-4 text-muted-foreground @xl/main:max-w-sm",
          disabled
            ? "cursor-not-allowed opacity-60"
            : "focus-within:ring-2 focus-within:ring-ring"
        )}
      >
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">{t("search")}</span>
        <input
          ref={inputRef}
          type="search"
          disabled={disabled}
          value={search ?? ""}
          onChange={(e) => onSearchChange?.(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onSubmit) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder={searchPlaceholder ?? t("searchPlaceholder")}
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
        {!disabled && (
          <kbd className="hidden shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground @xl/main:inline">
            ⌘K
          </kbd>
        )}
      </label>

      <TopBarUser />
    </div>
  );
}
