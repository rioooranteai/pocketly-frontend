"use client";

import { useState, type MouseEvent } from "react";
import { Menu } from "lucide-react";
import { useTranslations } from "use-intl";

import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PocketlyMark } from "@/components/shared/brand/pocketly-mark";
import { Sidebar } from "@/components/shared/layout/sidebar/sidebar";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Top bar for small screens; the menu opens the sidebar as a drawer. */
export function MobileNav({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("nav");

  // Close after following a link inside the drawer. Every button in it
  // acts in place (language switch, account menu, disabled "coming soon"
  // actions), so they keep it open. Log out needs no case of its own:
  // AuthGuard unmounts the whole app shell, drawer included.
  function closeOnNavigate(e: MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("a[href]")) setOpen(false);
  }

  return (
    <header
      className={cn("flex shrink-0 items-center justify-between", className)}
    >
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
          <PocketlyMark size={21} />
        </div>
        <span className="text-[17px] font-bold text-foreground">
          {APP_NAME}
        </span>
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
