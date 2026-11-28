"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { cn, toDateInputValue } from "@/lib/utils";

/** "2026-10-24" → a local Date at midnight (no UTC shift). */
function parse(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

const POPOVER_WIDTH = 296;
const POPOVER_HEIGHT = 410;
const GAP = 6;

/**
 * Where the calendar goes: in front of everything, so a scrolling panel
 * or the modal's photo half can't cut it off. Inside a modal it is put in
 * the modal box itself (focus and outside-click stay with the modal);
 * otherwise in <body>. Opens upward when there is no room below, and
 * stays inside the box sideways.
 */
function placeAt(trigger: HTMLElement): {
  host: HTMLElement;
  style: CSSProperties;
} {
  const dialog = trigger.closest<HTMLElement>('[role="dialog"]');
  const host = dialog ?? document.body;
  const t = trigger.getBoundingClientRect();
  const box = dialog
    ? dialog.getBoundingClientRect()
    : new DOMRect(0, 0, window.innerWidth, window.innerHeight);

  // Room above and below is measured inside the box: a modal clips what
  // sticks out of it, wherever the window ends.
  const below = box.bottom - t.bottom;
  const above = t.top - box.top;
  const up = below < POPOVER_HEIGHT + GAP && above > below;
  const wanted = up ? t.top - GAP - POPOVER_HEIGHT : t.bottom + GAP;
  // Never past the box's bottom nor above its top (a short box: the top).
  const top = Math.max(
    box.top + 8,
    Math.min(wanted, box.bottom - POPOVER_HEIGHT - 8)
  );
  const left = Math.max(
    box.left + 8,
    Math.min(t.left, box.right - POPOVER_WIDTH - 8)
  );

  return {
    host,
    style: {
      position: dialog ? "absolute" : "fixed",
      // In a modal, `absolute` is measured from its content's top, which
      // has moved up by however far the modal is scrolled.
      top: dialog ? top - box.top + dialog.scrollTop : top,
      left: left - (dialog ? box.left : 0),
      width: POPOVER_WIDTH,
      zIndex: 60,
    },
  };
}

/** The 6×7 grid for a month, starting on Monday. */
function monthGrid(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

/**
 * A date field in the app's look, in place of the browser's native
 * picker: a button showing the day in words, opening a small calendar.
 * Holds the same "yyyy-mm-dd" string a date input would. Arrow keys move
 * by day/week, PageUp/PageDown by month, Enter picks, Escape closes.
 */
export function DatePicker({
  id,
  value,
  onChange,
  min,
  max,
  className,
  triggerClassName,
}: {
  /** Put the same id on the field's <label htmlFor>. */
  id?: string;
  /** "yyyy-mm-dd", or "" for none. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  className?: string;
  triggerClassName?: string;
}) {
  const t = useTranslations("datePicker");
  const locale = useLocale();
  const gridId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<ReturnType<typeof placeAt> | null>(null);
  const selected = parse(value);
  const today = toDateInputValue();
  const [focus, setFocus] = useState<Date>(() => selected ?? new Date());

  const outOfRange = (day: string) =>
    (min !== undefined && day < min) || (max !== undefined && day > max);

  // Close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (
        !rootRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      )
        setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Follow the field while the page or panel scrolls or resizes.
  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const trigger = triggerRef.current;
    const update = () => setPlace(placeAt(trigger));
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  // Keyboard focus follows the highlighted day.
  useEffect(() => {
    if (!open) return;
    gridRef.current
      ?.querySelector<HTMLButtonElement>(
        `[data-day="${toDateInputValue(focus)}"]`
      )
      ?.focus({ preventScroll: true });
  }, [open, focus, place]);

  function toggle() {
    if (!open) setFocus(selected ?? new Date());
    setOpen(!open);
  }

  function pick(day: Date) {
    const next = toDateInputValue(day);
    if (outOfRange(next)) return;
    onChange(next);
    setOpen(false);
  }

  function shiftMonth(by: number) {
    setFocus(
      (d) =>
        new Date(
          d.getFullYear(),
          d.getMonth() + by,
          Math.min(
            d.getDate(),
            new Date(d.getFullYear(), d.getMonth() + by + 1, 0).getDate()
          )
        )
    );
  }

  function onGridKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, () => void> = {
      ArrowLeft: () => setFocus((d) => addDays(d, -1)),
      ArrowRight: () => setFocus((d) => addDays(d, 1)),
      ArrowUp: () => setFocus((d) => addDays(d, -7)),
      ArrowDown: () => setFocus((d) => addDays(d, 7)),
      PageUp: () => shiftMonth(-1),
      PageDown: () => shiftMonth(1),
      Escape: () => setOpen(false),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    // Escape closes only the calendar, not the dialog around it.
    e.stopPropagation();
    move();
  }

  const label = selected
    ? new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(selected)
    : t("placeholder");
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(focus);
  const weekdays = monthGrid(focus)
    .slice(0, 7)
    .map((day) =>
      new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(day)
    );

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={gridId}
        onClick={toggle}
        className={cn(
          "flex h-11 w-full items-center gap-2.5 rounded-[12px] border border-border bg-background/70 px-3 text-left text-sm transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          open && "ring-2 ring-ring",
          triggerClassName
        )}
      >
        <CalendarDays
          size={16}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground"
        />
        <span className={cn("truncate", !selected && "text-muted-foreground")}>
          {label}
        </span>
      </button>

      {open &&
        place &&
        createPortal(
          <div
            ref={popoverRef}
            id={gridId}
            role="dialog"
            aria-label={t("choose")}
            style={place.style}
            className="animate-dialog-in rounded-2xl border border-border bg-card p-3 shadow-[0_12px_32px_rgba(0,0,0,0.12)] motion-reduce:animate-none"
          >
            <div className="flex items-center justify-between gap-2 pb-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label={t("previous")}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <ChevronLeft size={16} />
              </button>
              <p
                aria-live="polite"
                className="text-sm font-semibold capitalize"
              >
                {monthLabel}
              </p>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label={t("next")}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="grid grid-cols-7 pb-1">
              {weekdays.map((day, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="flex h-7 items-center justify-center text-[11px] font-medium text-muted-foreground"
                >
                  {day}
                </span>
              ))}
            </div>

            <div
              ref={gridRef}
              role="grid"
              onKeyDown={onGridKeyDown}
              className="grid grid-cols-7 gap-y-0.5"
            >
              {monthGrid(focus).map((day) => {
                const key = toDateInputValue(day);
                const inMonth = day.getMonth() === focus.getMonth();
                const isSelected = key === value;
                const isToday = key === today;
                const disabled = outOfRange(key);
                const focused = key === toDateInputValue(focus);
                return (
                  <button
                    key={key}
                    type="button"
                    role="gridcell"
                    data-day={key}
                    tabIndex={focused ? 0 : -1}
                    disabled={disabled}
                    aria-selected={isSelected}
                    aria-current={isToday ? "date" : undefined}
                    onClick={() => pick(day)}
                    className={cn(
                      "relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[13px] tabular-nums transition-colors",
                      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      !inMonth && "text-muted-foreground/50",
                      isSelected
                        ? "bg-primary font-semibold text-primary-foreground"
                        : "hover:bg-muted",
                      isToday &&
                        !isSelected &&
                        "font-semibold text-primary-strong",
                      disabled &&
                        "cursor-not-allowed opacity-30 hover:bg-transparent"
                    )}
                  >
                    {day.getDate()}
                    {isToday && !isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 h-1 w-1 rounded-full bg-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-2 flex justify-between border-t border-border pt-2">
              <button
                type="button"
                disabled={outOfRange(today)}
                onClick={() => pick(new Date())}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-primary-strong hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40"
              >
                {t("today")}
              </button>
              <button
                type="button"
                onClick={() => pick(addDays(new Date(), -1))}
                disabled={outOfRange(toDateInputValue(addDays(new Date(), -1)))}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40"
              >
                {t("yesterday")}
              </button>
            </div>
          </div>,
          place.host
        )}
    </div>
  );
}
