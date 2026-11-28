"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import Image from "next/image";
import { X } from "lucide-react";
import { useTranslations } from "use-intl";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm",
      "data-[state=open]:animate-overlay-in data-[state=closed]:animate-overlay-out motion-reduce:animate-none",
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

/**
 * showClose: hide the X button for a "locked" step (e.g. while
 * processing) so the person can't dismiss it mid-action.
 * preventOutsideClose: block ESC and click-outside dismissal — the X
 * button (or an explicit Close element) becomes the only way out.
 */
const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    showClose?: boolean;
    preventOutsideClose?: boolean;
  }
>(
  (
    {
      className,
      children,
      showClose = true,
      preventOutsideClose = false,
      onEscapeKeyDown,
      onPointerDownOutside,
      onInteractOutside,
      ...props
    },
    ref
  ) => (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        onEscapeKeyDown={(e) => {
          if (preventOutsideClose) e.preventDefault();
          onEscapeKeyDown?.(e);
        }}
        onPointerDownOutside={(e) => {
          if (preventOutsideClose) e.preventDefault();
          onPointerDownOutside?.(e);
        }}
        onInteractOutside={(e) => {
          if (preventOutsideClose) e.preventDefault();
          onInteractOutside?.(e);
        }}
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2",
          "rounded-3xl border border-border bg-card p-6 shadow-xl",
          // Pops in and out smoothly; still for reduced motion.
          "data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out motion-reduce:animate-none",
          "max-h-[90vh] overflow-y-auto scrollbar-none",
          className
        )}
        {...props}
      >
        {children}
        {showClose && (
          <DialogPrimitive.Close className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X size={16} />
            <CloseLabel />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
);
DialogContent.displayName = DialogPrimitive.Content.displayName;

/**
 * The one modal look: the content on the left, the login's cloud photo on
 * the right (hidden on phones, where the content takes the whole width).
 * The X sits in the content's corner so it never lands on the photo; the
 * title is set large, as every modal's headline.
 */
const DialogSplitContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogContent>
>(
  (
    { className, children, showClose = true, onOpenAutoFocus, ...props },
    ref
  ) => (
    <DialogContent
      ref={ref}
      showClose={false}
      // Focus the modal itself, not its first button: a modal that opens by
      // itself would otherwise greet the user with a focus ring. The modal
      // box itself never shows the browser outline when it holds focus.
      onOpenAutoFocus={(e) => {
        onOpenAutoFocus?.(e);
        e.preventDefault();
      }}
      className={cn(
        "max-w-5xl overflow-hidden border-0 p-0 outline-none focus:outline-none focus-visible:outline-none",
        className
      )}
      {...props}
    >
      {/* Capped at the screen: a long form scrolls inside the left half,
        while the photo stays put beside it. */}
      <div className="flex max-h-[90vh] md:min-h-[640px]">
        <div
          className={cn(
            "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-6 scrollbar-none sm:p-8",
            "[&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-balance"
          )}
        >
          {children}
        </div>
        <div className="relative hidden w-[46%] shrink-0 overflow-hidden md:block">
          <Image
            src="/images/Auth-Background.jpg"
            alt=""
            fill
            sizes="(min-width: 768px) 40vw, 0px"
            className="object-cover"
          />
        </div>
      </div>
      {showClose && (
        <DialogPrimitive.Close className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-muted/90 text-foreground/70 shadow-sm backdrop-blur-sm transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <X size={16} />
          <CloseLabel />
        </DialogPrimitive.Close>
      )}
    </DialogContent>
  )
);
DialogSplitContent.displayName = "DialogSplitContent";

/** Screen-reader name for the close button, in the UI language. */
function CloseLabel() {
  const t = useTranslations("common");
  return <span className="sr-only">{t("close")}</span>;
}

function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-4 space-y-1", className)} {...props} />;
}

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("text-lg font-semibold text-foreground", className)}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogSplitContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
};
