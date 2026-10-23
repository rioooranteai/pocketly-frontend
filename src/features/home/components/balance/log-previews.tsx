import { cn } from "@/lib/utils";

/**
 * Tiny looping previews of the real flows, one per "Update catatan"
 * option — a thumbnail of the modal that option opens, moving the way
 * that modal works. Pure CSS (the preview-* animations in globals.css),
 * decorative only, and still for reduced motion.
 */

const MOTION = "motion-reduce:animate-none";

/** A blank "page" in the thumbnail: the modal the option opens. */
function Sheet({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-x-3 top-3 bottom-0 rounded-t-[10px] bg-card p-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.08)]",
        className
      )}
    >
      {children}
    </div>
  );
}

function Bar({ className }: { className?: string }) {
  return <span className={cn("block h-1.5 rounded-full", className)} />;
}

/** Scan: the receipt goes under the scan line, then the items fill in. */
export function ScanPreview() {
  return (
    <Sheet className="flex gap-2.5">
      <div className="relative h-[76px] w-12 shrink-0 overflow-hidden rounded-[6px] bg-background p-1.5 shadow-sm">
        <div className="flex flex-col gap-1">
          <Bar className="w-6 bg-foreground/25" />
          <Bar className="w-8 bg-foreground/15" />
          <Bar className="w-7 bg-foreground/15" />
          <Bar className="w-8 bg-foreground/15" />
          <Bar className="w-5 bg-foreground/25" />
        </div>
        <span
          className={cn(
            "absolute inset-x-0 top-0 h-[2px] bg-primary shadow-[0_0_8px_var(--color-primary)]",
            "animate-preview-scan",
            MOTION
          )}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className={cn(
              "flex items-center justify-between gap-2 animate-preview-pop",
              MOTION,
              row === 1 && "[animation-delay:300ms]",
              row === 2 && "[animation-delay:600ms]"
            )}
          >
            <Bar className="w-10 bg-foreground/20" />
            <Bar className="w-6 bg-primary/50" />
          </div>
        ))}
        <div
          className={cn(
            "mt-auto flex items-center justify-between rounded-[6px] bg-muted px-1.5 py-1 animate-preview-pop [animation-delay:900ms]",
            MOTION
          )}
        >
          <Bar className="w-6 bg-foreground/25" />
          <Bar className="w-8 bg-foreground/40" />
        </div>
      </div>
    </Sheet>
  );
}

/** Manual: the fields fill in as if typed, then the save button lights up. */
export function ManualPreview() {
  return (
    <Sheet className="flex flex-col gap-1.5">
      <div className="flex gap-1.5">
        <Field className="flex-[2]" width="w-[70%]" />
        <Field
          className="flex-1"
          width="w-[60%]"
          delay="[animation-delay:250ms]"
        />
      </div>
      <div className="flex gap-1.5">
        <Field
          className="flex-[2]"
          width="w-[55%]"
          delay="[animation-delay:500ms]"
        />
        <Field
          className="w-5"
          width="w-[50%]"
          delay="[animation-delay:650ms]"
        />
        <Field
          className="flex-1"
          width="w-[65%]"
          delay="[animation-delay:800ms]"
        />
      </div>
      <span
        className={cn(
          "mt-auto block h-3 rounded-full bg-foreground/80 animate-preview-press",
          MOTION
        )}
      />
    </Sheet>
  );
}

function Field({
  className,
  width,
  delay,
}: {
  className?: string;
  width: string;
  delay?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-[18px] items-center rounded-[5px] bg-muted px-1.5",
        className
      )}
    >
      <span
        className={cn(
          "block h-1.5 origin-left rounded-full bg-foreground/35 animate-preview-type",
          MOTION,
          width,
          delay
        )}
      />
    </div>
  );
}

/** Income: the type switch flips, the amount fills, a green +amount lands. */
export function IncomePreview() {
  return (
    <Sheet className="flex flex-col gap-1.5">
      <div className="relative grid h-[18px] grid-cols-2 rounded-full bg-muted p-[2px]">
        <span
          className={cn(
            "absolute inset-y-[2px] left-[2px] w-[calc(50%-2px)] rounded-full bg-card shadow-sm animate-preview-switch",
            MOTION
          )}
        />
      </div>
      <Field
        className="w-full"
        width="w-[45%]"
        delay="[animation-delay:400ms]"
      />
      <Field
        className="w-full"
        width="w-[35%]"
        delay="[animation-delay:650ms]"
      />
      <div
        className={cn(
          "mt-auto self-start rounded-full bg-status-safe-tint px-2 py-[3px] animate-preview-pop [animation-delay:1000ms]",
          MOTION
        )}
      >
        <Bar className="w-10 bg-status-safe-strong/70" />
      </div>
    </Sheet>
  );
}
