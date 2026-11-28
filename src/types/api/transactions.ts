/** Transactions (Dompet): what was bought, from the backend contract. */

import type { TRANSACTION_CATEGORIES } from "@/lib/constants";

export type Category = (typeof TRANSACTION_CATEGORIES)[number];

export interface TransactionItem {
  name: string;
  /** Integer, >= 0. */
  quantity: number;
  /** Unit price, >= 0. */
  price: number;
}

/**
 * Body for POST /transactions and PUT /transactions/:id. `total_amount`
 * and `id` are computed by the server — never send them.
 */
export interface CreateTransactionRequest {
  description: string;
  /**
   * PROPOSED. The category the user picked; when left out, the server
   * picks one itself as before (AI for scans, keywords for manual).
   */
  category?: Category;
  /**
   * PROPOSED. The bill in Rencana this pays, picked by the user. The
   * bill turns paid with this amount; a transaction without one is
   * day-to-day spending.
   */
  bill_id?: string;
  /** Full RFC 3339 with time and offset; a bare date is rejected. */
  date: string;
  /** At least one; PUT replaces the whole list. */
  items: TransactionItem[];
}

export type UpdateTransactionRequest = CreateTransactionRequest;

export interface TransactionResponse {
  id: string;
  description: string;
  category: Category;
  total_amount: number;
  /** RFC 3339, in the offset it was sent with (scans: UTC). */
  date: string;
  /** Items carry no id of their own. */
  items: TransactionItem[];
  /** PROPOSED. The bill in Rencana this paid, if any. */
  bill_id?: string | null;
}
