import { toDateInputValue } from "@/lib/utils";
import { addDays, DAYS_TO_PAYDAY } from "@/mocks/calendar";
import type {
  CreatePlanWishlistRequest,
  FinancialStatus,
  PlanWishlistItem,
} from "@/types/api";

/** Wishes added by hand, and ids taken off (made into a savings fund). */
const addedWishes: Omit<PlanWishlistItem, "verdict">[] = [];
const removedWishes = new Set<string>();

export function resetWishlistMock() {
  addedWishes.length = 0;
  removedWishes.clear();
}

/** Stores a wish added by hand; returns its id. */
export function storeWish(body: CreatePlanWishlistRequest, now: Date): string {
  const id = `wish-added-${addedWishes.length + 1}`;
  addedWishes.push({
    id,
    name: body.name,
    amount: body.amount,
    deferred_on: toDateInputValue(now),
    image_url: body.image_url,
  });
  return id;
}

/** A wish that became a savings fund leaves the wishlist. */
export function removeWish(id: string) {
  removedWishes.add(id);
}

/**
 * Verdict for a wish added by hand, the way the assistant would give it:
 * how much of the daily limit is left after buying it today.
 */
function verdictFor(amount: number, free: number): FinancialStatus {
  const daily = free / DAYS_TO_PAYDAY;
  const after = (free - amount) / DAYS_TO_PAYDAY;
  if (after <= 0) return "stop";
  return after >= daily * 0.8 ? "safe" : "warning";
}

export function buildWishlist(now: Date, free: number): PlanWishlistItem[] {
  const ago = (days: number) => toDateInputValue(addDays(now, -days));
  const seeded: PlanWishlistItem[] = [
    {
      id: "wish-running-shoes",
      name: "Sepatu lari",
      amount: 450_000,
      deferred_on: ago(7),
      verdict: "stop",
      image_url: null,
    },
    {
      id: "wish-headphones",
      name: "Headphone",
      amount: 799_000,
      deferred_on: ago(11),
      verdict: "stop",
      image_url: null,
    },
    {
      id: "wish-denim-jacket",
      name: "Jaket denim",
      amount: 350_000,
      deferred_on: ago(19),
      verdict: "warning",
      image_url: null,
    },
  ];
  return [
    ...seeded,
    ...addedWishes.map((wish) => ({
      ...wish,
      verdict: verdictFor(wish.amount, free),
    })),
  ].filter((wish) => !removedWishes.has(wish.id));
}
