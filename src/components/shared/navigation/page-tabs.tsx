"use client";

import { useRef, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

export interface PageTab<T extends string> {
  id: T;
  label: string;
  /** A small count badge; omitted when there is nothing to count. */
  count?: number;
}

/**
 * A page's tabs as a pill row (WAI-ARIA tabs: arrow keys move between
 * them, only the open one is in the Tab order). The panel they control
 * carries `id={panelId}` and `aria-labelledby={`${idPrefix}-${value}`}`.
 */
export function PageTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  idPrefix,
  panelId,
}: {
  tabs: PageTab<T>[];
  value: T;
  onChange: (tab: T) => void;
  /** What the tabs are, for screen readers. */
  label: string;
  idPrefix: string;
  panelId: string;
}) {
  const refs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    e.preventDefault();
    const index = tabs.findIndex((tab) => tab.id === value);
    const next = tabs[(index + step + tabs.length) % tabs.length].id;
    onChange(next);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex max-w-full gap-2 overflow-x-auto scrollbar-none"
    >
      {tabs.map(({ id, label: tabLabel, count }) => {
        const selected = id === value;
        return (
          <button
            key={id}
            ref={(el) => {
              refs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-${id}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(id)}
            onKeyDown={onKeyDown}
            className={cn(
              "flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "bg-primary text-white"
                : "border border-border bg-card text-foreground hover:bg-muted"
            )}
          >
            {tabLabel}
            {count !== undefined && (
              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                  selected
                    ? "bg-white/20 text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
