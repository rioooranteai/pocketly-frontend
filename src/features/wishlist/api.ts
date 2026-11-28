import { apiClient } from "@/lib/api-client";
import type {
  CreatePlanWishlistRequest,
  PlanPreviewRequest,
  PlanPreviewResponse,
  PlanWishlistItem,
} from "@/types/api";

/** The wishlist (proposed endpoints, mock only). */
export const wishlistApi = {
  /** Puts something on the wishlist by hand. */
  add(data: CreatePlanWishlistRequest) {
    return apiClient.post<PlanWishlistItem>("/plan/wishlist", data);
  },

  /** What buying it today would do to the daily limit. */
  preview(
    data: Extract<PlanPreviewRequest, { kind: "purchase" }>,
    signal?: AbortSignal
  ) {
    return apiClient.post<PlanPreviewResponse>("/plan/preview", data, {
      signal,
    });
  },
};
