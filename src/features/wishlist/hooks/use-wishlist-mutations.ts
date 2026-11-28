import { useMutation } from "@tanstack/react-query";

import { wishlistApi } from "@/features/wishlist/api";
import { useInvalidatePlan } from "@/lib/plan-query";
import type { CreatePlanWishlistRequest } from "@/types/api";

/** A new wish moves what is left for the wishlist — refresh the plan. */
export function useAddWish() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: (data: CreatePlanWishlistRequest) => wishlistApi.add(data),
    onSuccess: invalidate,
  });
}
