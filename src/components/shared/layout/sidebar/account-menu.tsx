import { useEffect, useId, useRef, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { useTranslations } from "use-intl";

import { cn, getInitials } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";
import { AccountMenuPanel } from "@/components/shared/layout/sidebar/account-menu-panel";
import { AVATAR_CLASS } from "@/components/shared/layout/sidebar/sidebar-avatar";

/**
 * The account button at the foot of the sidebar and the small popup it
 * opens: Profil · Bahasa · Keluar. These used to be separate rail icons;
 * gathering them here leaves the sidebar with one job — getting around.
 *
 * `variant="row"`: name + email, the popup opens upward over the panel.
 * `variant="icon"`: avatar only (collapsed rail), it opens to the right.
 */
export function AccountMenu({ variant }: { variant: "row" | "icon" }) {
  const t = useTranslations("nav");
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const isIcon = variant === "icon";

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
        aria-controls={open ? panelId : undefined}
        aria-label={isIcon ? t("accountMenu") : undefined}
        title={isIcon ? user?.name : undefined}
        className={cn(
          "flex items-center text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          isIcon
            ? cn(AVATAR_CLASS, "hover:bg-white/15")
            : cn(
                "h-[52px] w-full gap-2.5 rounded-xl pr-2 pl-1 text-left hover:bg-sidebar-accent",
                open && "bg-sidebar-accent"
              )
        )}
      >
        {isIcon ? (
          getInitials(user?.name)
        ) : (
          <>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-sm font-semibold">
                {user?.name}
              </span>
              <span className="truncate text-xs text-sidebar-foreground">
                {user?.email}
              </span>
            </span>
            <ChevronsUpDown
              size={16}
              aria-hidden="true"
              className="shrink-0 text-sidebar-foreground"
            />
          </>
        )}
      </button>

      {/* After the trigger in the DOM, so Tab moves from the button into
          the popup; where it shows is up to the absolute positioning. */}
      {open && (
        <AccountMenuPanel
          id={panelId}
          className={
            isIcon
              ? "bottom-0 left-full ml-4 w-[232px]"
              : "-inset-x-1.5 bottom-full mb-1"
          }
        />
      )}
    </div>
  );
}
