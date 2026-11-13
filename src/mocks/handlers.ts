import { delay, http, HttpResponse } from "msw";

import { API_BASE_URL, VALIDATION } from "@/lib/constants";
import { toRfc3339 } from "@/lib/utils";
import {
  addBillMock,
  buildBillsMock,
  payBillMock,
  unpayBillMock,
} from "@/mocks/bills";
import { assistantReplyMock } from "@/mocks/assistant";
import { buildDashboardMock } from "@/mocks/dashboard";
import { checkBalanceMock, expectedBalance } from "@/mocks/balance";
import { buildHomeMock } from "@/mocks/home";
import {
  addPlanIncomeMock,
  closePlanCycleMock,
  addPlanTargetMock,
  addPlanWishMock,
  buildPlanMock,
  depositPlanTargetMock,
  removePlanIncomeMock,
  withdrawPlanTargetMock,
  updatePlanIncomeMock,
} from "@/mocks/plan";
import { mockDb } from "@/mocks/db";
import { buildTransaction, TEMPLATES } from "@/mocks/seed";
import type {
  AssistantChatRequest,
  AuthLoginRequest,
  AuthRegisterRequest,
  Category,
  CheckBalanceRequest,
  ClosePlanCycleRequest,
  CreateBillRequest,
  CreatePlanDepositRequest,
  CreatePlanIncomeRequest,
  CreatePlanTargetRequest,
  CreatePlanWishlistRequest,
  CreateTransactionRequest,
  FinancialStatus,
  TransactionResponse,
} from "@/types/api";

/**
 * Dummy API mirroring the backend's docs/api-contract.md: same URLs,
 * envelopes, status codes and (English) error strings.
 *
 * Triggers for the failure paths:
 * - login with password "salah"            → 401 invalid email or password
 * - register an email starting "sudah@"    → 409 email already registered
 * - scan a file named "...gagal..."        → 422 receipt unreadable
 * - scan a file named "...limit..."        → 429 with Retry-After
 */

const api = (path: string) => `${API_BASE_URL}${path}`;

const MOCK_TOKEN = "mock-token";
const SCAN_RETRY_AFTER_SECONDS = 15;

const fail = (status: number, error: string, init: ResponseInit = {}) =>
  HttpResponse.json({ error }, { ...init, status });

/** 401 exactly as the backend's auth middleware words it. */
function authError(request: Request) {
  const header = request.headers.get("Authorization");
  if (!header) return fail(401, "missing authorization header");
  if (!/^bearer \S+$/i.test(header)) {
    return fail(
      401,
      "authorization header must be in the format: Bearer <token>"
    );
  }
  return null;
}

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
function validate(body: Partial<CreateTransactionRequest>): string | null {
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

function fromRequest(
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

/** Auth responses are NOT wrapped in `data`. */
function authResponse(name: string, email: string, status = 200) {
  return HttpResponse.json(
    { name: name.trim(), email: email.trim().toLowerCase(), token: MOCK_TOKEN },
    { status }
  );
}

// Multi-item receipts the fake scanner "reads".
const SCANNABLE = TEMPLATES.filter(
  (t) => t.items.length > 1 && t.category !== "uncategorized"
);

/** Sign-in and sign-up. Left out in "data" mode, so they reach the backend. */
export const authHandlers = [
  http.post(api("/login"), async ({ request }) => {
    await delay(400);
    const { email, password } = (await request.json()) as AuthLoginRequest;
    if (!email) return fail(400, "email is required");
    if (password === "salah") return fail(401, "invalid email or password");
    const name = email.split("@")[0].replace(/[._-]+/g, " ");
    return authResponse(
      name.replace(/\b\w/g, (c) => c.toUpperCase()),
      email
    );
  }),

  http.post(api("/register"), async ({ request }) => {
    await delay(400);
    const { name, email } = (await request.json()) as AuthRegisterRequest;
    if (!name?.trim()) return fail(400, "name must not be empty");
    if (email.trim().toLowerCase().startsWith("sudah@")) {
      return fail(409, "email already registered");
    }
    return authResponse(name, email, 201);
  }),
];

/** Everything else: transactions, Beranda, the dashboard, … */
export const dataHandlers = [
  // Proposed: the assistant, answering from the user's own plan and
  // Dompet. `?status=` mirrors /plan so its numbers match the preview.
  http.post(api("/assistant/chat"), async ({ request }) => {
    await delay(900);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as AssistantChatRequest;
    const last = body.messages?.[body.messages.length - 1];
    if (!last?.text?.trim()) return fail(400, "message must not be empty");
    const requested = new URL(request.url).searchParams.get("status");
    const status: FinancialStatus =
      requested === "warning" || requested === "stop" ? requested : "safe";
    return HttpResponse.json({
      data: assistantReplyMock(body, status, new Date(), mockDb.list()),
    });
  }),

  http.get(api("/transactions"), async ({ request }) => {
    await delay(500); // long enough to see the loading skeleton
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    // Newest first, like the backend.
    const data = [...mockDb.list()].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    return HttpResponse.json({ data });
  }),

  // Proposed endpoint, not in the backend contract yet (see DashboardResponse).
  http.get(api("/dashboard"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    return HttpResponse.json({ data: buildDashboardMock() });
  }),

  // Proposed endpoint, not in the backend contract yet (see HomeResponse).
  // `?status=` is a dummy-mode convenience so Beranda can be reviewed in
  // all three states; the real backend works the status out itself.
  http.get(api("/home"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const requested = new URL(request.url).searchParams.get("status");
    const status: FinancialStatus =
      requested === "warning" || requested === "stop" ? requested : "safe";
    return HttpResponse.json({
      data: buildHomeMock(status, new Date(), mockDb.list()),
    });
  }),

  // Proposed endpoint, not in the backend contract yet (see PlanResponse).
  // `?status=` mirrors /home so Rencana and Beranda tell the same story.
  http.get(api("/plan"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const requested = new URL(request.url).searchParams.get("status");
    const status: FinancialStatus =
      requested === "warning" || requested === "stop" ? requested : "safe";
    // `?close=1` previews the payday "close last cycle" step.
    const closing = new URL(request.url).searchParams.get("close") === "1";
    return HttpResponse.json({
      data: buildPlanMock(status, new Date(), closing, mockDb.list()),
    });
  }),

  http.post(api("/plan/cycle/close"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as ClosePlanCycleRequest;
    closePlanCycleMock(body.target_id ?? null);
    return new HttpResponse(null, { status: 204 });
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

  // Proposed: money taken back out of a fund to cover a shortfall.
  http.post(
    api("/plan/targets/:id/withdrawals"),
    async ({ request, params }) => {
      await delay(400);
      const unauthorized = authError(request);
      if (unauthorized) return unauthorized;
      const body = (await request.json()) as CreatePlanDepositRequest;
      if (!(body.amount > 0)) return fail(400, "amount must be greater than 0");
      const target = withdrawPlanTargetMock(String(params.id), body.amount);
      if (!target) return fail(400, "not enough in this fund");
      return HttpResponse.json(
        { message: "withdrawal added", data: target },
        { status: 201 }
      );
    }
  ),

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

  http.get(api("/transactions/:id"), async ({ request, params }) => {
    await delay(300);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const tx = mockDb.find(String(params.id));
    return tx
      ? HttpResponse.json({ data: tx })
      : fail(404, "Transaction not found");
  }),

  http.post(api("/transactions"), async ({ request }) => {
    await delay(500);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CreateTransactionRequest;
    const invalid = validate(body);
    if (invalid) return fail(400, invalid);
    const tx = fromRequest(body, crypto.randomUUID());
    // Paying a bill from Dompet ticks it off in Rencana, at what it
    // really cost.
    if (tx.bill_id) {
      if (
        !payBillMock(
          tx.bill_id,
          new Date(),
          tx.total_amount,
          tx.date.slice(0, 10)
        )
      ) {
        return fail(400, "bill not found");
      }
    }
    return HttpResponse.json(
      { message: "Transaction created successfully", data: mockDb.insert(tx) },
      { status: 201 }
    );
  }),

  http.put(api("/transactions/:id"), async ({ request, params }) => {
    await delay(500);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as CreateTransactionRequest;
    const invalid = validate(body);
    if (invalid) return fail(400, invalid);
    const existing = mockDb.find(String(params.id));
    if (!existing) return fail(404, "Transaction not found");
    // Items replaced wholesale; category and total recomputed. A bill
    // payment stays tied to its bill, which takes the new amount.
    const next = {
      ...fromRequest(body, existing.id),
      bill_id: existing.bill_id,
    };
    if (next.bill_id) {
      payBillMock(
        next.bill_id,
        new Date(),
        next.total_amount,
        next.date.slice(0, 10)
      );
    }
    return HttpResponse.json({
      message: "Transaction updated successfully",
      data: mockDb.update(existing.id, next),
    });
  }),

  http.delete(api("/transactions/:id"), async ({ request, params }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const existing = mockDb.find(String(params.id));
    // Deleting a bill's payment leaves the bill unpaid again.
    if (existing?.bill_id) unpayBillMock(existing.bill_id);
    return mockDb.remove(String(params.id))
      ? new HttpResponse(null, { status: 204 })
      : fail(404, "Transaction not found");
  }),

  http.post(api("/transactions/scan"), async ({ request }) => {
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const receipt = (await request.formData()).get("receipt");
    if (!(receipt instanceof File)) {
      return fail(400, "Missing or invalid file field 'receipt'");
    }
    if (receipt.size === 0) return fail(400, "image data is empty");
    if (receipt.size > VALIDATION.MAX_FILE_SIZE) {
      return fail(413, "receipt image too large");
    }
    if (/limit/i.test(receipt.name)) {
      return fail(429, "too many requests, please try again later", {
        headers: { "Retry-After": String(SCAN_RETRY_AFTER_SECONDS) },
      });
    }

    await delay(2500); // the AI read is slow — show the processing step
    if (/gagal|error/i.test(receipt.name)) {
      return fail(
        422,
        "receipt could not be read as a valid transaction: transaction must have at least one item"
      );
    }

    const template = SCANNABLE[Math.floor(Math.random() * SCANNABLE.length)];
    // Scans are dated at scan time, in UTC, without milliseconds.
    const scannedAt = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    const tx = {
      ...buildTransaction(template, new Date()),
      id: crypto.randomUUID(),
      date: scannedAt,
    };
    return HttpResponse.json(
      {
        message: "Transaction created successfully from receipt",
        data: mockDb.insert(tx),
      },
      { status: 201 }
    );
  }),
];

/** Every dummy endpoint — the "enabled" mode and the tests. */
export const handlers = [...authHandlers, ...dataHandlers];
