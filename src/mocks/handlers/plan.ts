import { mockDb } from "@/mocks/db";
import { previewPlanMock } from "@/mocks/plan/preview";
import {
  addPlanIncomeMock,
  addPlanTargetMock,
  addPlanWishMock,
  buildPlanMock,
  depositPlanTargetMock,
  removePlanIncomeMock,
  updatePlanIncomeMock,
} from "@/mocks/plan";
import { HttpResponse, delay, http } from "msw";
import type {
  CreatePlanDepositRequest,
  CreatePlanIncomeRequest,
  CreatePlanTargetRequest,
  CreatePlanWishlistRequest,
  PlanPreviewRequest,
} from "@/types/api";
import { api, authError, fail, previewStatus } from "@/mocks/handlers/shared";

/** Proposed: Rencana — the plan, income, savings and the wishlist. */
export const planHandlers = [
  // Proposed endpoint, not in the backend contract yet (see PlanResponse).
  // `?status=` mirrors /home so Rencana and Beranda tell the same story.
  http.get(api("/plan"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const status = previewStatus(request);
    return HttpResponse.json({
      data: buildPlanMock(status, new Date(), mockDb.list()),
    });
  }),

  http.post(api("/plan/income"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CreatePlanIncomeRequest;
    if (!body.name?.trim()) return fail(400, "name must not be empty");
    if (!(body.amount > 0)) return fail(400, "amount must be greater than 0");
    return HttpResponse.json(
      { message: "income added", data: addPlanIncomeMock(body) },
      { status: 201 }
    );
  }),

  http.put(api("/plan/income/:id"), async ({ request, params }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CreatePlanIncomeRequest;
    if (!body.name?.trim()) return fail(400, "name must not be empty");
    if (!(body.amount > 0)) return fail(400, "amount must be greater than 0");
    const entry = updatePlanIncomeMock(String(params.id), body);
    if (!entry) return fail(404, "income not found");
    return HttpResponse.json({ message: "income updated", data: entry });
  }),

  http.delete(api("/plan/income/:id"), async ({ request, params }) => {
    await delay(300);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    if (!removePlanIncomeMock(String(params.id))) {
      return fail(404, "income not found");
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(api("/plan/targets"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CreatePlanTargetRequest;
    if (!body.name?.trim()) return fail(400, "name must not be empty");
    if (!(body.goal > 0)) return fail(400, "goal must be greater than 0");
    return HttpResponse.json(
      { message: "target added", data: addPlanTargetMock(body) },
      { status: 201 }
    );
  }),

  http.post(api("/plan/targets/:id/deposits"), async ({ request, params }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CreatePlanDepositRequest;
    if (!(body.amount > 0)) return fail(400, "amount must be greater than 0");
    const target = depositPlanTargetMock(String(params.id), body.amount);
    if (!target) return fail(404, "target not found");
    return HttpResponse.json(
      { message: "deposit added", data: target },
      { status: 201 }
    );
  }),

  // Proposed (see PlanPreviewRequest): static, the backend works it out.
  http.post(api("/plan/preview"), async ({ request }) => {
    await delay(200);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as PlanPreviewRequest;
    return HttpResponse.json({ data: previewPlanMock(body) });
  }),

  http.post(api("/plan/wishlist"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CreatePlanWishlistRequest;
    if (!body.name?.trim()) return fail(400, "name must not be empty");
    if (!(body.amount > 0)) return fail(400, "amount must be greater than 0");
    return HttpResponse.json(
      { message: "wish added", data: addPlanWishMock(body) },
      { status: 201 }
    );
  }),
];
