"use client";

import { useRef, type Dispatch, type SetStateAction } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "use-intl";

import { cn } from "@/lib/utils";
import type { ItemRow } from "@/features/transactions/types";
import { TransactionItemRow } from "@/features/transactions/components/transaction-item-row";
import { createItemRow } from "@/features/transactions/utils";

interface TransactionItemsEditorProps {
  items: ItemRow[];
  onItemsChange: Dispatch<SetStateAction<ItemRow[]>>;
  /** From md up: fill the parent's height and scroll only the rows. */
  scrollItems?: boolean;
  /** One item only (manual entry): no "Tambah item", no delete. */
  single?: boolean;
}

/**
 * The "Item" section of TransactionFieldsForm: a header with the add
 * button and one editable row per item. The form owns the rows (it needs
 * them for the subtotal and on submit); this owns editing them.
 */
export function TransactionItemsEditor({
  items,
  onItemsChange,
  scrollItems = false,
  single = false,
}: TransactionItemsEditorProps) {
  const itemListRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("transactions.form");

  function updateItem(index: number, patch: Partial<ItemRow>) {
    onItemsChange((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function addItem() {
    onItemsChange((prev) => [...prev, createItemRow()]);
    // Bring the new row into view once it has rendered.
    requestAnimationFrame(() => {
      const list = itemListRef.current;
      list?.lastElementChild?.scrollIntoView({ block: "nearest" });
    });
  }

  function removeItem(index: number) {
    onItemsChange((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div
      className={cn(
        "space-y-2",
        scrollItems && "md:flex md:min-h-0 md:flex-1 md:flex-col"
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">
          {t("items")}
        </p>
        {!single && (
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <Plus size={14} />
            {t("addItem")}
          </button>
        )}
      </div>

      <div
        ref={itemListRef}
        className={cn(
          "space-y-2",
          // Padding keeps input focus rings from being clipped.
          scrollItems
            ? "md:-mx-1 md:min-h-0 md:flex-1 md:overflow-y-auto md:px-1 md:py-1"
            : // About seven rows, then the list scrolls on its own, so the
              // total and the save button stay in view.
              "-mx-1 max-h-[25rem] overflow-y-auto px-1 py-1 scrollbar-none"
        )}
      >
        {items.map((item, index) => (
          <TransactionItemRow
            key={item.id}
            item={item}
            onChange={(patch) => updateItem(index, patch)}
            onRemove={() => removeItem(index)}
            canRemove={!single && items.length > 1}
            hideRemove={single}
          />
        ))}
      </div>
    </div>
  );
}
