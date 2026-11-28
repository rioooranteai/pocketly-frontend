import { toRfc3339 } from "@/lib/utils";
import { checkBalanceMock, expectedBalance } from "@/mocks/balance";
import { mockDb } from "@/mocks/db";
import { buildHomeMock } from "@/mocks/home";
import { HttpResponse, delay, http } from "msw";
import type { CheckBalanceRequest } from "@/types/api";
import { api, authError, fail, previewStatus } from "@/mocks/handlers/shared";

/**
 * Proposed (see HomeResponse): Beranda, and the balance check. `?status=`
 * is a dummy-mode convenience so Beranda can be reviewed in all three
 * states; the real backend works the status out itself.
 */
export const homeHandlers = [
  http.get(api("/home"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const status = previewStatus(request);
    return HttpResponse.json({
      data: buildHomeMock(status, new Date(), mockDb.list()),
    });
  }),

  http.post(api("/home/balance"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CheckBalanceRequest;
    if (!(body.actual >= 0)) return fail(400, "actual must not be negative");
    const now = new Date();
    const gap = expectedBalance("safe", now, mockDb.list()) - body.actual;
    // Less money than the records say: log the gap as one expense.
    if (body.record_difference && gap > 0) {
      mockDb.insert({
        id: `tx-balance-${now.getTime()}`,
        description: "Selisih saldo",
        category: "others",
        total_amount: gap,
        date: toRfc3339(now),
        items: [{ name: "Belum tercatat", quantity: 1, price: gap }],
      });
    }
    checkBalanceMock(body.actual, now);
    return new HttpResponse(null, { status: 204 });
  }),
];
