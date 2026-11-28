import { toDateInputValue } from "@/lib/utils";
import { addDays } from "@/mocks/calendar";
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
 * A wish added by hand gets the backend's verdict when it is checked;
 * the dummy one is static.
 */
const ADDED_WISH_VERDICT: FinancialStatus = "warning";

export function buildWishlist(now: Date): PlanWishlistItem[] {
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
      verdict: ADDED_WISH_VERDICT,
    })),
  ].filter((wish) => !removedWishes.has(wish.id));
}
