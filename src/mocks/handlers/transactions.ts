import { VALIDATION } from "@/lib/constants";
import { payBillMock, unpayBillMock } from "@/mocks/bills";
import { mockDb } from "@/mocks/db";
import { TEMPLATES, buildTransaction } from "@/mocks/seed";
import { HttpResponse, delay, http } from "msw";
import type { CreateTransactionRequest } from "@/types/api";
import { fromRequest, validate } from "@/mocks/handlers/transaction-rules";
import { api, authError, fail } from "@/mocks/handlers/shared";

const SCAN_RETRY_AFTER_SECONDS = 15;

// Multi-item receipts the fake scanner "reads".
const SCANNABLE = TEMPLATES.filter(
  (t) => t.items.length > 1 && t.category !== "uncategorized"
);

/** Dompet's transactions, as in the backend contract: list, CRUD, scan. */
export const transactionsHandlers = [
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
