import { Sparkles } from "lucide-react";
import { useTranslations } from "use-intl";

import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  FIELD_LABEL,
  FILLED,
} from "@/features/transactions/components/transaction-fields/field-styles";
import { getCategoryMeta, useCategoryLabel } from "@/lib/categories";
import { TRANSACTION_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/api";

/** What the user can pick; "uncategorized" is only ever an AI miss. */
const PICKABLE = TRANSACTION_CATEGORIES.filter(
  (category) => category !== "uncategorized"
);

/**
 * The category, picked by the user. After a scan, AI's pick is marked as
 * such until it is changed; once picked, the field takes its colours.
 */
export function CategoryField({
  id,
  value,
  onChange,
  aiCategory,
}: {
  id: string;
  value: Category | "";
  onChange: (value: Category | "") => void;
  aiCategory?: string;
}) {
  const t = useTranslations("transactions");
  const categoryLabel = useCategoryLabel();

  return (
    <div className="space-y-1.5">
      <div className="flex h-4 items-center justify-between gap-2">
        <Label htmlFor={id} className={FIELD_LABEL}>
          {t("form.category")}
        </Label>
        {aiCategory && value === aiCategory && (
          <span className="inline-flex items-center gap-1 text-[11px] leading-none text-muted-foreground">
            <Sparkles size={12} aria-hidden="true" />
            {t("review.pickedByAi")}
          </span>
        )}
      </div>
      <Select
        id={id}
        value={value}
        onChange={onChange}
        placeholder={t("form.categoryPlaceholder")}
        triggerClassName={
          value
            ? cn(
                "border-transparent px-3.5 font-semibold",
                getCategoryMeta(value).tileClassName
              )
            : FILLED
        }
        options={PICKABLE.map((category) => ({
          value: category,
          label: categoryLabel(category),
          icon: <CategoryIcon category={category} />,
        }))}
      />
    </div>
  );
}

/** The category's colored tile, small enough for a dropdown row. */
function CategoryIcon({ category }: { category: Category }) {
  const { icon: Icon, tileClassName } = getCategoryMeta(category);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] ring-1 ring-white/60",
        tileClassName
      )}
    >
      <Icon size={13} />
    </span>
  );
}
