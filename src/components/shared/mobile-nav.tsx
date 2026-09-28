"use client";

import { useState, type MouseEvent } from "react";
import { Menu, Wallet } from "lucide-react";
import { useTranslations } from "use-intl";

import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Sidebar } from "@/components/shared/sidebar";
import { cn } from "@/lib/utils";

/** Top bar for small screens; the menu opens the sidebar as a drawer. */
export function MobileNav({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("nav");

  // Close after a nav link / logout click inside the drawer. Toggles
  // (aria-pressed, e.g. the language switch) change a setting in place,
  // so the drawer stays open for them.
  function closeOnNavigate(e: MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (target.closest("a, button:not([aria-pressed])")) setOpen(false);
  }

  return (
    <header
      className={cn("flex shrink-0 items-center justify-between", className)}
    >
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
          <Wallet size={16} />
        </div>
        <span className="text-[17px] font-bold text-foreground">Pocketly</span>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          aria-label={t("openMenu")}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Menu size={18} />
        </SheetTrigger>
        <SheetContent
          side="left"
          showClose={false}
          aria-describedby={undefined}
          className="bg-transparent shadow-none"
        >
          <SheetTitle className="sr-only">{t("menuTitle")}</SheetTitle>
          <div className="h-full" onClick={closeOnNavigate}>
            <Sidebar variant="drawer" />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
