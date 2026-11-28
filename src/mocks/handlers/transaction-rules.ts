import type {
  Category,
  CreateTransactionRequest,
  TransactionResponse,
} from "@/types/api";

/**
 * The backend's rules for a transaction body, as far as the UI can hit
 * them: validation, and the category when none was picked. The exact
 * wording of each error matches the backend's.
 */

/** Stand-in for the backend's AI categorizer: keyword guess, else "uncategorized". */
const CATEGORY_KEYWORDS: [RegExp, Category][] = [
  [
    /indomaret|alfamart|kopi|warteg|makan|resto|bakso|gofood|superindo|nasi/i,
    "food",
  ],
  [
    /grab|gojek|krl|bensin|spbu|parkir|tol\b|pertalite|pertamax/i,
    "transportation",
  ],
  [/uniqlo|tokopedia|shopee|ikea|baju|gramedia/i, "shopping"],
  [/pln|listrik|indihome|pdam|pulsa|telkomsel|tagihan/i, "bills"],
  [/cgv|xxi|netflix|spotify|game/i, "entertainment"],
  [/apotek|guardian|klinik|dokter|obat/i, "health"],
  [/sewa|kos|laundry|donasi|transfer/i, "others"],
];

/** Like the backend: decided from the description AND every item name. */
function guessCategory(body: CreateTransactionRequest): Category {
  const text = [body.description, ...body.items.map((i) => i.name)].join(" ");
  return (
    CATEGORY_KEYWORDS.find(([pattern]) => pattern.test(text))?.[1] ??
    "uncategorized"
  );
}

const RFC3339 =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

/** The subset of the backend's body validation the UI can actually hit. */
export function validate(
  body: Partial<CreateTransactionRequest>
): string | null {
  const missing = (["description", "date", "items"] as const).filter(
    (field) => body[field] === undefined
  );
  if (missing.length) {
    return missing.map((field) => `${field} is required`).join("; ");
  }
  if (!RFC3339.test(String(body.date))) return "invalid request body";
  if (!body.items?.length) return "items must be at least 1 items";
  if (!body.description?.trim()) return "description must not be empty";
  const bad = body.items.findIndex(
    (item) =>
      !item.name?.trim() ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 0 ||
      item.price < 0
  );
  if (bad !== -1) {
    return `item ${bad + 1}: item needs a name and a non-negative quantity and price within range`;
  }
  return null;
}

/** A request body as the stored transaction, totals worked out. */
export function fromRequest(
  body: CreateTransactionRequest,
  id: string
): TransactionResponse {
  const items = body.items.map(({ name, quantity, price }) => ({
    name: name.trim(),
    quantity,
    price,
  }));
  return {
    id,
    description: body.description.trim(),
    category: body.category ?? guessCategory(body),
    date: body.date,
    bill_id: body.bill_id ?? null,
    items,
    total_amount: items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    ),
  };
}
