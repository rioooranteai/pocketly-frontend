// @vitest-environment node
import { setupServer } from "msw/node";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { transactionsApi } from "@/features/transactions/api";
import { authApi } from "@/features/auth/api";
import { dashboardApi } from "@/features/dashboard/api";
import { homeApi } from "@/features/home/api";
import { planApi } from "@/features/plan/api";
import { billsApi } from "@/features/plan/api";
import { ApiError, configureApiClient } from "@/lib/api-client";
import { resetBillsMock, buildBillsMock } from "@/mocks/bills";
import { mockDb, resetMockDb } from "@/mocks/db";
import { buildHomeMock } from "@/mocks/home";
import { buildPlanMock, resetPlanMock } from "@/mocks/plan";
import { resetBalanceMock } from "@/mocks/balance";
import { handlers } from "@/mocks/handlers";
import { createSeedTransactions } from "@/mocks/seed";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

// Exercises the dummy API through the real apiClient, so mock mode and
// the app agree on URLs, envelopes and shapes.
const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  resetMockDb();
  resetBillsMock();
  resetPlanMock();
  resetBalanceMock();
  useAuthStore.setState({ token: "mock-token", user: null });
});

describe("seed data", () => {
  it("always has transactions today and yesterday with consistent totals", () => {
    const now = new Date(2026, 8, 24, 18, 0);
    const seed = createSeedTransactions(now);
    const dayOf = (iso: string) => new Date(iso).toDateString();

    expect(
      seed.filter((tx) => dayOf(tx.date) === now.toDateString())
    ).toHaveLength(3);
    for (const tx of seed) {
      const sum = tx.items.reduce(
        (s, item) => s + item.quantity * item.price,
        0
      );
      expect(tx.total_amount).toBe(sum);
      expect(new Date(tx.date).getTime()).toBeLessThanOrEqual(now.getTime());
    }
    // Both "no category" flavours the UI must tell apart are present.
    expect(seed.some((tx) => tx.category === "others")).toBe(true);
    expect(seed.some((tx) => tx.category === "uncategorized")).toBe(true);
  });
});

describe("mock API", () => {
  it("logs in with any credentials except the 'salah' password", async () => {
    await expect(
      authApi.login({ email: "dewi.lestari@mail.com", password: "rahasia" })
    ).resolves.toMatchObject({ name: "Dewi Lestari", token: "mock-token" });

    await expect(
      authApi.login({ email: "dewi@mail.com", password: "salah" })
    ).rejects.toMatchObject({
      status: 401,
      message: "Email atau password salah.",
    });
  });

  it("creates, updates and deletes a transaction", async () => {
    const created = await transactionsApi.create({
      description: "Grab ke bandara",
      date: "2026-09-24T08:00:00+07:00",
      items: [{ name: "GrabCar", quantity: 1, price: 150000 }],
    });
    expect(created).toMatchObject({
      category: "transportation",
      total_amount: 150000,
    });

    const updated = await transactionsApi.update(created.id, {
      description: "Grab ke bandara",
      date: created.date,
      items: [
        { name: "GrabCar", quantity: 1, price: 150000 },
        { name: "Tol", quantity: 2, price: 12000 },
      ],
    });
    expect(updated.total_amount).toBe(174000);
    expect(updated.category).toBe("transportation");

    await expect(transactionsApi.remove(created.id)).resolves.toBeUndefined();
    const list = await transactionsApi.list();
    expect(list.some((tx) => tx.id === created.id)).toBe(false);

    const gone = await transactionsApi.remove(created.id).catch((e) => e);
    expect(gone).toMatchObject({
      status: 404,
      serverMessage: "Transaction not found",
    });
  });

  it("rejects a bare date like the backend", async () => {
    const error = await transactionsApi
      .create({
        description: "Kopi",
        date: "2026-09-24",
        items: [{ name: "Kopi", quantity: 1, price: 20000 }],
      })
      .catch((e: unknown) => e);
    expect(error).toMatchObject({
      status: 400,
      serverMessage: "invalid request body",
    });
  });

  it("falls back to uncategorized when nothing matches", async () => {
    const created = await transactionsApi.create({
      description: "Titip beli sesuatu",
      date: "2026-09-24T08:00:00+07:00",
      items: [{ name: "Barang", quantity: 1, price: 10000 }],
    });
    expect(created.category).toBe("uncategorized");
  });

  it("rejects requests without a token", async () => {
    useAuthStore.setState({ token: null });
    const error = await transactionsApi.list().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(401);
  });

  it("serves the proposed dashboard, unwrapped from its envelope", async () => {
    const dashboard = await dashboardApi.get();
    expect(dashboard.daily).toHaveLength(35);
    expect(dashboard.summary.month_total).toBeGreaterThanOrEqual(0);
  });
});

describe("plan mock", () => {
  it("adds up, and lands on Beranda's daily allowance in every state", () => {
    const now = new Date(2026, 8, 28, 9, 0);
    for (const status of ["safe", "warning", "stop"] as const) {
      const plan = buildPlanMock(status, now);
      const home = buildHomeMock(status, now);
      const a = plan.allocation;

      // Only received income counts; the rest waits as pending.
      expect(a.income + a.income_pending).toBe(plan.income.total);
      expect(a.income_pending).toBe(1_000_000);
      expect(a.savings).toBe(
        plan.targets.reduce((s, t) => s + t.monthly_deposit, 0)
      );
      expect(a.free).toBe(a.income - a.bills - a.savings);
      expect(a.daily_limit).toBe(home.allowance.daily_limit);
      expect(plan.days_to_payday).toBe(home.health.days_to_payday);
      expect(plan.wishlist.items).toHaveLength(home.wishlist.total);
    }
  });

  it("serves the proposed plan, with ?status= as a preview", async () => {
    const plan = await planApi.get({ previewStatus: "stop" });
    expect(plan.allocation.status).toBe("stop");
    expect(plan.allocation.daily_limit).toBe(0);
    expect((await planApi.get()).allocation.status).toBe("safe");
  });
});

describe("bills mock", () => {
  const sum = (amounts: number[]) => amounts.reduce((s, a) => s + a, 0);

  it("matches the totals Beranda and Rencana use", () => {
    const { bills } = buildBillsMock(new Date(2026, 8, 28, 9, 0));
    expect(sum(bills.map((b) => b.amount))).toBe(2_374_990);
    expect(
      sum(bills.filter((b) => b.paid_on === null).map((b) => b.amount))
    ).toBe(1_954_990);
  });

  it("pays a bill and moves its debt along", async () => {
    const before = await billsApi.list();
    const paylater = before.debts.find((d) => d.id === "debt-paylater")!;

    const bill = await billsApi.pay("bill-paylater");
    expect(bill.paid_on).not.toBeNull();

    // The payment lands in Arus Kas once, marked as a bill.
    await billsApi.pay("bill-paylater");
    const payments = mockDb
      .list()
      .filter((tx) => tx.bill_id === "bill-paylater");
    expect(payments).toHaveLength(1);
    expect(payments[0].total_amount).toBe(bill.amount);

    const after = await billsApi.list();
    const debt = after.debts.find((d) => d.id === "debt-paylater")!;
    expect(debt.paid_count).toBe(paylater.paid_count + 1);
    expect(debt.remaining).toBe(paylater.remaining - paylater.monthly);
    expect(debt.payoff_month).toBe(paylater.payoff_month);

    await expect(billsApi.pay("nope")).rejects.toMatchObject({ status: 404 });
  });
});

describe("money checks", () => {
  it("closes last cycle once, the leftover going into a fund", async () => {
    const before = await planApi.get({ closing: true });
    expect(before.cycle_close?.leftover).toBe(230_000);
    const fund = before.targets[0];

    await planApi.closeCycle({ target_id: fund.id });
    const after = await planApi.get({ closing: true });
    expect(after.cycle_close).toBeNull();
    expect(after.targets[0].saved).toBe(fund.saved + 230_000);
    // Last cycle's money: this cycle's cash is untouched.
    expect(after.allocation.free).toBe(before.allocation.free);
  });

  it("logs the gap when the real balance is lower", async () => {
    const home = await homeApi.get();
    const actual = home.balance.expected - 50_000;
    await homeApi.checkBalance({ actual, record_difference: true });

    const gap = mockDb.list().find((tx) => tx.description === "Selisih saldo");
    expect(gap?.total_amount).toBe(50_000);
    const after = await homeApi.get();
    expect(after.balance.last_check?.actual).toBe(actual);
    expect(after.balance.expected).toBe(actual);
  });
});
