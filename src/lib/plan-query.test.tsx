import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePlanPreview } from "@/lib/plan-query";
import type { PlanPreviewRequest, PlanPreviewResponse } from "@/types/api";

type Bill = Extract<PlanPreviewRequest, { kind: "bill" }>;

function setup() {
  const fetchPreview = vi.fn(
    async (request: Bill): Promise<PlanPreviewResponse> => ({
      monthly_deposit: null,
      daily_limit_now: 100_000,
      daily_limit_after: 100_000 - request.amount / 10,
    })
  );
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  let renders = 0;
  const hook = renderHook(
    ({ amount }: { amount: number | null }) => {
      renders += 1;
      // A new object every render, as the forms build it.
      return usePlanPreview(
        amount === null ? null : { kind: "bill", amount },
        fetchPreview
      );
    },
    {
      initialProps: { amount: 50_000 as number | null },
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    }
  );
  return { ...hook, fetchPreview, renders: () => renders };
}

describe("usePlanPreview", () => {
  it("asks once typing pauses, then stops re-rendering", async () => {
    const { result, fetchPreview, renders } = setup();
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data?.daily_limit_after).toBe(95_000);
    expect(result.current.isStale).toBe(false);

    // Settled: no timer re-arming itself, so nothing renders again.
    await new Promise((resolve) => setTimeout(resolve, 400));
    const settled = renders();
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(renders()).toBe(settled);
    expect(fetchPreview).toHaveBeenCalledTimes(1);
  });

  it("marks the last answer stale until the new one lands", async () => {
    const { result, rerender } = setup();
    await waitFor(() => expect(result.current.isStale).toBe(false));

    rerender({ amount: 200_000 });
    expect(result.current.data?.daily_limit_after).toBe(95_000);
    expect(result.current.isStale).toBe(true);

    await waitFor(() => expect(result.current.isStale).toBe(false));
    expect(result.current.data?.daily_limit_after).toBe(80_000);
  });

  it("shows nothing once the amount is cleared", async () => {
    const { result, rerender } = setup();
    await waitFor(() => expect(result.current.data).toBeDefined());

    rerender({ amount: null });
    expect(result.current.data).toBeUndefined();
    expect(result.current.isStale).toBe(false);
  });
});
