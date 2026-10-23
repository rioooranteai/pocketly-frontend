import { Trash2 } from "lucide-react";
import { useTranslations } from "use-intl";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ItemRow } from "@/features/transactions/types";

interface TransactionItemRowProps {
  item: ItemRow;
  onChange: (patch: Partial<ItemRow>) => void;
  onRemove: () => void;
  canRemove: boolean;
  /** Leave the delete button out entirely (single-item manual entry). */
  hideRemove?: boolean;
}

/** One editable line item (name, qty, price) in the transaction form. */
export function TransactionItemRow({
  item,
  onChange,
  onRemove,
  canRemove,
  hideRemove = false,
}: TransactionItemRowProps) {
  const t = useTranslations("transactions.form");

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Input
        placeholder={t("itemName")}
        aria-label={t("itemName")}
        value={item.name}
        onChange={(e) => onChange({ name: e.target.value })}
        className="h-11 min-w-0 flex-1 rounded-[12px] px-3.5"
      />
      <Input
        type="number"
        min={0}
        step={1}
        placeholder={t("quantityPlaceholder")}
        aria-label={t("quantity")}
        value={item.quantity}
        onChange={(e) => onChange({ quantity: e.target.value })}
        className="h-11 w-14 shrink-0 rounded-[12px] px-2 text-center"
      />
      <Input
        type="number"
        min={0}
        placeholder={t("price")}
        aria-label={t("price")}
        value={item.price}
        onChange={(e) => onChange({ price: e.target.value })}
        className="h-11 w-28 shrink-0 rounded-[12px] px-3 text-right"
      />
      {!hideRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors",
            "hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:hover:bg-transparent"
          )}
          aria-label={t("removeItem")}
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}
