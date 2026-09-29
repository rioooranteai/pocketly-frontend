"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "use-intl";

import { TopBarUser } from "@/components/shared/layout/top-bar-user";

interface TopBarProps {
  search: string;
  onSearchChange: (search: string) => void;
  searchPlaceholder?: string;
  /** Runs on Enter, for pages whose search leads somewhere else. */
  onSubmit?: () => void;
}

/**
 * Page top bar, the same on every page: search on the left (⌘K / Ctrl+K
 * focuses it) and the signed-in user — name and email — on the right.
 */
export function TopBar({
  search,
  onSearchChange,
  searchPlaceholder,
  onSubmit,
}: TopBarProps) {
  const t = useTranslations("topBar");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex items-center justify-between gap-4 rounded-[20px] bg-card p-3 lg:px-4">
      <label className="flex h-11 w-full min-w-0 items-center gap-2.5 rounded-full bg-background px-4 text-muted-foreground focus-within:ring-2 focus-within:ring-ring sm:max-w-sm">
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">{t("search")}</span>
        <input
          ref={inputRef}
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onSubmit) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder={searchPlaceholder ?? t("searchPlaceholder")}
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <kbd className="hidden shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground sm:inline">
          ⌘K
        </kbd>
      </label>

      <TopBarUser />
    </div>
  );
}
