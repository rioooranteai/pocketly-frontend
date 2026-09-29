"use client";

import { Wallet } from "lucide-react";

import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { AccountMenu } from "@/components/shared/layout/sidebar/account-menu";
import { BuyAction } from "@/components/shared/layout/sidebar/buy-action";
import { SidebarAvatar } from "@/components/shared/layout/sidebar/sidebar-avatar";
import { SidebarCollapseToggle } from "@/components/shared/layout/sidebar/sidebar-collapse-toggle";
import { SidebarNav } from "@/components/shared/layout/sidebar/sidebar-nav";

/**
 * Sidebar — fixed dark theme regardless of app color mode.
 * A narrow icon rail on the left (logo on top, avatar at the bottom) and,
 * when expanded, an inset panel with the labeled nav, the one global
 * action ("Mau beli sesuatu?") and the account button. Collapsed: the
 * panel slides away and the nav, the action and the account menu move
 * into the rail.
 *
 * `variant="drawer"`: rendered inside the mobile menu sheet — always
 * expanded, fills its container, no collapse toggle.
 */
export function Sidebar({
  variant = "rail",
  className,
}: {
  variant?: "rail" | "drawer";
  className?: string;
}) {
  const isDrawer = variant === "drawer";
  const storedCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const collapsed = !isDrawer && storedCollapsed;

  return (
    <div className={cn("relative h-full shrink-0", className)}>
      <aside
        className={cn(
          "flex h-full rounded-3xl bg-sidebar text-sidebar-foreground",
          isDrawer && "w-full"
        )}
      >
        {/* Icon rail */}
        <div className="flex w-[68px] shrink-0 flex-col items-center py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
            <Wallet size={19} aria-hidden="true" />
          </div>

          {collapsed && <SidebarNav variant="icon" />}

          <div className="mt-auto mb-1 flex flex-col items-center gap-3">
            {collapsed ? (
              <>
                <BuyAction variant="icon" />
                <AccountMenu variant="icon" />
              </>
            ) : (
              // Just a face while the panel is open; the account button
              // with the menu is in the panel.
              <SidebarAvatar />
            )}
          </div>
        </div>

        {/* Inset panel — width animates to 0 when collapsed. It stays
            mounted so the slide can play; `inert` takes it out of the tab
            order and the accessibility tree meanwhile. */}
        <div
          inert={collapsed}
          className={cn(
            "overflow-hidden py-2 pr-2 transition-[width,opacity] duration-300 ease-in-out",
            isDrawer
              ? "flex-1"
              : collapsed
                ? "w-0 opacity-0"
                : "w-[212px] opacity-100"
          )}
        >
          <div
            className={cn(
              "flex h-full flex-col rounded-2xl border border-sidebar-border bg-white/[0.02] px-3 pt-4 pb-2",
              !isDrawer && "w-[204px]"
            )}
          >
            <p className="px-2.5 text-[25px] font-bold text-white">Pocketly</p>

            <SidebarNav variant="row" />

            <div className="mt-auto">
              <BuyAction variant="row" />
              <div className="mt-3">
                <AccountMenu variant="row" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {!isDrawer && <SidebarCollapseToggle />}
    </div>
  );
}
