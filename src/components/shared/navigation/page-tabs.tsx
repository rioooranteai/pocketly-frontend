"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

export interface PageTab<T extends string> {
  id: T;
  label: string;
}

/**
 * A page's tabs set as its title: the labels at heading size, the open one
 * in full ink and the rest faded, a coral bar sliding under the open one.
 * Place it on a hairline (`border-b`) — the bar sits on that line, the
 * way a tab sits on its folder. WAI-ARIA tabs: arrow keys move between
 * them, only the open one is in the Tab order. The panel they control
 * carries `id={panelId}` and `aria-labelledby={`${idPrefix}-${value}`}`.
 *
 * The page's real `<h1>` stays separate (a heading can't hold tabs): give
 * it the open tab's name, visually hidden.
 *
 * The bar glides only if this stays mounted while the tab changes, so
 * render it outside the swapped panel.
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
  const listRef = useRef<HTMLDivElement>(null);
  const refs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});
  const index = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === value)
  );
  // The labels differ in width, so the bar is measured, not computed.
  // `placed` holds the transition back until the first measure, so the
  // bar doesn't slide in from the left edge on load.
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  const [placed, setPlaced] = useState(false);

  // Changes when a label does (another language), so the bar re-measures.
  const labels = tabs.map((tab) => tab.label).join("|");

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const el = refs.current[value];
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    // Re-measure when any tab changes size — a font landing, the labels
    // switching language — or the row does (a resize moves the tabs).
    // (Test DOMs have no ResizeObserver; there's no layout to follow.)
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    for (const el of Object.values(refs.current) as (HTMLElement | null)[]) {
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [value, labels]);

  useLayoutEffect(() => {
    if (!bar || placed) return;
    const frame = requestAnimationFrame(() => setPlaced(true));
    return () => cancelAnimationFrame(frame);
  }, [bar, placed]);

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    e.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length].id;
    onChange(next);
    refs.current[next]?.focus();
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      className="relative flex max-w-full items-end gap-5 overflow-x-auto scrollbar-none @xl/main:gap-7"
    >
      {tabs.map(({ id, label: tabLabel }) => {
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
              // Faded tabs stay at 50% ink: past 3:1 on white, the
              // contrast large text needs.
              "shrink-0 rounded-md pb-3 text-[24px] leading-tight font-medium tracking-tight whitespace-nowrap @xl/main:text-[28px] @4xl/main:text-[32px]",
              "transition-colors duration-300 motion-reduce:transition-none",
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              selected
                ? "text-foreground"
                : "text-foreground/50 hover:text-foreground/75"
            )}
          >
            {tabLabel}
          </button>
        );
      })}
      {bar && (
        <span
          aria-hidden="true"
          style={{ width: bar.width, transform: `translateX(${bar.left}px)` }}
          className={cn(
            "absolute bottom-0 left-0 h-[3px] rounded-full bg-primary",
            placed &&
              "transition-[transform,width] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
          )}
        />
      )}
    </div>
  );
}
