import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import {
  parseListParams,
  toListSearch,
  type CategoryFilter,
  type TransactionListParams,
} from "@/features/transactions/list-utils";

/**
 * Month, search, category and page of the transaction list, kept in the
 * URL so a reload, a shared link or Back restores the same view. Uses the
 * native History API, which Next.js syncs with useSearchParams without a
 * server round-trip.
 *
 * Month, category and page push a history entry (Back undoes them);
 * search replaces the current one, so typing doesn't flood the history.
 * Any filter change starts over at page 1.
 */
export function useTransactionListParams() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const fromUrl = parseListParams(searchParams);

  // The search box keeps its own state: URL updates land in a transition,
  // and an input fed from them would drop fast keystrokes.
  const [search, setSearchState] = useState(fromUrl.search);
  const params: TransactionListParams = { ...fromUrl, search };

  function write(next: TransactionListParams, mode: "push" | "replace") {
    const url = `${pathname}${toListSearch(next)}`;
    if (mode === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }

  return {
    ...params,
    setSearch(value: string) {
      setSearchState(value);
      write({ ...params, search: value, page: 1 }, "replace");
    },
    setCategory(category: CategoryFilter) {
      write({ ...params, category, page: 1 }, "push");
    },
    setMonth(month: Date) {
      write({ ...params, month, page: 1 }, "push");
    },
    setPage(page: number) {
      write({ ...params, page }, "push");
    },
  };
}
