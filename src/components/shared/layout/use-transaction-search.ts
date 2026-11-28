import { useState } from "react";
import { useRouter } from "next/navigation";

import { ROUTES } from "@/lib/constants";

/**
 * The top bar's search on a page with nothing of its own to search:
 * Enter hands the query to the transaction list, which does. An empty
 * query just opens it. Spread the result into `<TopBar>`.
 */
export function useTransactionSearch() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  function onSubmit() {
    const query = search.trim();
    router.push(
      query
        ? `${ROUTES.TRANSACTIONS.LIST}?q=${encodeURIComponent(query)}`
        : ROUTES.TRANSACTIONS.LIST
    );
  }

  return { search, onSearchChange: setSearch, onSubmit };
}
