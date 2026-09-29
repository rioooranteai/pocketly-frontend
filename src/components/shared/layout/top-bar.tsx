"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "use-intl";

import { useAuthStore } from "@/stores/auth";

interface TopBarProps {
  search: string;
  onSearchChange: (search: string) => void;
  searchPlaceholder?: string;
  /** Runs on Enter, for pages whose search leads somewhere else. */
  onSubmit?: () => void;
  /**
   * Right side of the bar. Defaults to the signed-in user; Beranda puts
   * the money status there instead, since identity sits in the sidebar.
   */
  right?: React.ReactNode;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Page top bar: search on the left (⌘K / Ctrl+K focuses it), and on the
 * right either the signed-in user or whatever the page passes in.
 */
export function TopBar({
  search,
  onSearchChange,
  searchPlaceholder,
  onSubmit,
  right,
}: TopBarProps) {
  const user = useAuthStore((s) => s.user);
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

      {right ? (
        <div className="hidden shrink-0 sm:block">{right}</div>
      ) : (
        user && (
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >
              {getInitials(user.name)}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
        )
      )}
    </div>
  );
}
