"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  /** Optional mark before the label, in the list and on the button. */
  icon?: ReactNode;
}

/**
 * A styled single-select: a button that opens a rounded list, in place
 * of the browser's native dropdown. Follows the WAI-ARIA select-only
 * combobox pattern — arrows move, Enter/Space picks, Escape closes,
 * typing a letter jumps to the next option starting with it.
 */
export function Select<T extends string>({
  id,
  value,
  onChange,
  options,
  placeholder,
  className,
  triggerClassName,
}: {
  /** Put the same id on the field's <label htmlFor>. */
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  /** Shown, muted, while `value` matches no option (nothing picked yet). */
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const matchIndex = options.findIndex((o) => o.value === value);
  const selectedIndex = Math.max(0, matchIndex);
  const [active, setActive] = useState(selectedIndex);

  // Close on a click anywhere else.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Keep the highlighted option in view while moving through a long list.
  useEffect(() => {
    if (!open) return;
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function openList() {
    setActive(selectedIndex);
    setOpen(true);
  }

  function pick(index: number) {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    const last = options.length - 1;
    if (e.key === "Escape") {
      // Only the list closes — not the dialog the field may sit in.
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(last, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(last);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(active);
    } else if (e.key === "Tab") {
      setOpen(false);
    } else if (e.key.length === 1) {
      const letter = e.key.toLowerCase();
      const from = (active + 1) % options.length;
      const order = [...options.keys()].map((i) => (i + from) % options.length);
      const match = order.find((i) =>
        options[i].label.toLowerCase().startsWith(letter)
      );
      if (match !== undefined) setActive(match);
    }
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2 rounded-[12px] border border-border bg-background/70 px-3 text-left text-sm transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          open && "ring-2 ring-ring",
          triggerClassName
        )}
      >
        {matchIndex === -1 && placeholder ? (
          <span className="truncate text-muted-foreground">{placeholder}</span>
        ) : (
          <span className="flex min-w-0 items-center gap-2">
            {options[selectedIndex]?.icon}
            <span className="truncate">{options[selectedIndex]?.label}</span>
          </span>
        )}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn(
            "shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-10 mt-1.5 max-h-60 overflow-y-auto rounded-2xl border border-border bg-card p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)] scrollbar-none"
        >
          {options.map((option, i) => {
            const selected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setActive(i)}
                // pointerdown, so the pick lands before the button's blur.
                onPointerDown={(e) => {
                  e.preventDefault();
                  pick(i);
                }}
                className={cn(
                  "flex h-10 cursor-pointer items-center justify-between gap-2 rounded-[10px] px-3 text-sm",
                  i === active && "bg-muted",
                  selected && "font-semibold"
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {option.icon}
                  <span className="truncate">{option.label}</span>
                </span>
                {selected && (
                  <Check
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-primary-strong"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
