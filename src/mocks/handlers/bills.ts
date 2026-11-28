import { addBillMock, buildBillsMock, payBillMock } from "@/mocks/bills";
import { HttpResponse, delay, http } from "msw";
import type { CreateBillRequest } from "@/types/api";
import { api, authError, fail } from "@/mocks/handlers/shared";

/** Proposed: bills & debts, and paying one. */
export const billsHandlers = [
  // Proposed endpoints, not in the backend contract yet (see BillsResponse).
  http.get(api("/bills"), async ({ request }) => {
    await delay(350);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    return HttpResponse.json({ data: buildBillsMock() });
  }),

  http.post(api("/bills"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CreateBillRequest;
    if (!body.name?.trim()) return fail(400, "name must not be empty");
    if (!(body.amount > 0)) return fail(400, "amount must be greater than 0");
    return HttpResponse.json(
      { message: "bill added", data: addBillMock(body) },
      { status: 201 }
    );
  }),

  http.post(api("/bills/:id/pay"), async ({ request, params }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const bill = payBillMock(String(params.id));
    if (!bill) return fail(404, "bill not found");
    // Rencana is the plan, Dompet is what really happened: ticking a
    // bill off only moves the plan along. The real payment is logged in
    // Dompet like any other spending.
    return HttpResponse.json({ message: "bill paid", data: bill });
  }),
];
