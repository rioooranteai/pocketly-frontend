import { useEffect, useId, useRef, useState } from "react";
import { Settings } from "lucide-react";
import { useTranslations } from "use-intl";

import { cn } from "@/lib/utils";
import { AccountMenuPanel } from "@/components/shared/layout/sidebar/account-menu-panel";

/**
 * The settings (gear) button in the rail, just above the avatar, and the
 * small popup it opens: Profil · Bahasa · Keluar. It opens to the right
 * of the rail, over the panel when that is open.
 */
export function AccountMenu() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close on a click outside or Escape, the way any popup is expected to.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      // In the mobile drawer, Radix closes the whole sheet on Escape. It
      // listens on `document`, so claiming the key here — on `window`, in
      // the capture phase, which runs first — closes only this popup.
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t("accountMenu")}
        title={t("accountMenu")}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          open
            ? "bg-sidebar-accent text-white"
            : "text-sidebar-foreground hover:bg-white/5 hover:text-white"
        )}
      >
        {/* A quarter turn while open — the gear "clicks" into place. */}
        <Settings
          size={19}
          aria-hidden="true"
          className={cn(
            "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
            open && "rotate-90"
          )}
        />
      </button>

      {/* After the trigger in the DOM, so Tab moves from the button into
          the popup; where it shows is up to the absolute positioning.
          Width: the mobile drawer clips its content and is only
          100vw − 32px wide, so on narrow phones the popup gives way
          (98px = drawer inset + rail up to the popup's left edge). */}
      <AccountMenuPanel
        id={panelId}
        open={open}
        className="bottom-0 left-full ml-3 w-[min(232px,calc(100vw_-_98px))]"
      />
    </div>
  );
}
