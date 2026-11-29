import Link from "next/link";
import { useTranslations } from "use-intl";

import { CategoryTile } from "@/features/home/components/categories/category-tile";
import { ROUTES } from "@/lib/constants";
import type { HomeCategorySpend } from "@/types/api";

/**
 * Where the month's money went: the three categories with the most spent,
 * summed from the transactions. No caps, just the totals; the full split
 * is in Dompet.
 */
export function TopCategoriesCard({
  categories,
}: {
  categories: HomeCategorySpend[];
}) {
  const t = useTranslations("home.categories");

  return (
    <section className="@container min-w-0 rounded-[20px] bg-card px-5 pt-4 pb-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">{t("title")}</h2>
        <Link
          href={ROUTES.TRANSACTIONS.LIST}
          className="rounded-full text-[13px] font-medium text-primary-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t("viewAll")}
        </Link>
      </div>

      {categories.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="mt-3 grid gap-3 @md:grid-cols-2 @xl:grid-cols-3">
          {categories.map((category) => (
            <CategoryTile key={category.category} spend={category} />
          ))}
        </div>
      )}
    </section>
  );
}
