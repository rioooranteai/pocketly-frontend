"use client";

import { useState } from "react";

import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogSplitContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/**
 * A Rencana form in a modal: the trigger, the heading, and the form,
 * which gets `close` for its save and cancel. `onClose` runs every time
 * it closes — pass the mutation's `reset`, so a failed save's error is
 * gone when it opens again.
 */
export function FormDialog({
  trigger,
  title,
  description,
  onClose,
  children,
}: {
  trigger: React.ReactNode;
  title: string;
  description: string;
  onClose: () => void;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) onClose();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-1 flex-col">
          {children(() => onOpenChange(false))}
        </div>
      </DialogSplitContent>
    </Dialog>
  );
}
