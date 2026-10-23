"use client";

import { Info } from "lucide-react";
import { useTranslations } from "use-intl";

import {
  Dialog,
  DialogSplitContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * "Kenapa?": the reasoning behind a figure, kept out of the way. The
 * card shows the numbers; the explanation opens in a modal on demand.
 */
export function WhyButton({
  title,
  className,
  children,
}: {
  /** The modal's heading — what is being explained. */
  title: string;
  className?: string;
  /** The explanation: a few short paragraphs. */
  children: React.ReactNode;
}) {
  const t = useTranslations("plan.why");

  return (
    <Dialog>
      <DialogTrigger
        className={cn(
          "inline-flex items-center gap-1 rounded-full text-xs font-medium text-primary-strong hover:underline",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <Info size={13} aria-hidden="true" />
        {t("label")}
      </DialogTrigger>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("label")}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-foreground/85">
          {children}
        </div>
      </DialogSplitContent>
    </Dialog>
  );
}
