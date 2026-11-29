// @vitest-environment node
import { setupServer } from "msw/node";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { transactionsApi } from "@/features/transactions/api";
import { authApi } from "@/features/auth/api";
import { homeApi } from "@/features/home/api";
import { billsApi } from "@/features/bills/api";
import { planApi } from "@/features/plan/api";
import { savingsApi } from "@/features/savings/api";
import { wishlistApi } from "@/features/wishlist/api";
import { configureApiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-errors";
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
});

describe("plan mock", () => {
  it("answers a preview without storing anything", async () => {
    const before = await planApi.get();
    const savings = await savingsApi.preview({
      kind: "savings_target",
      goal: 6_000_000,
      saved: 0,
      deadline: "2027-06",
    });
    expect(savings.monthly_deposit).toBeGreaterThan(0);
    expect(savings.daily_limit_after).toBeLessThanOrEqual(
      savings.daily_limit_now
    );
    const purchase = await wishlistApi.preview({ kind: "purchase", amount: 1 });
    expect(purchase.monthly_deposit).toBeNull();
    // Nothing stored: the plan reads the same afterwards.
    const after = await planApi.get();
    expect(after.allocation).toEqual(before.allocation);
    expect(after.targets).toEqual(before.targets);
    expect(after.wishlist).toEqual(before.wishlist);
  });

  it("says what a late fund needs to make its deadline", () => {
    const { targets } = buildPlanMock("safe", new Date(2026, 8, 28, 9, 0));
    const laptop = targets.find((t) => t.id === "target-laptop")!;
    const bali = targets.find((t) => t.id === "target-bali")!;
    expect(laptop.projected_month > laptop.deadline!).toBe(true);
    expect(laptop.required_monthly_deposit).toBeGreaterThan(
      laptop.monthly_deposit
    );
    expect(bali.required_monthly_deposit).toBeNull();
  });

  it("adds up, and lands on Beranda's daily allowance in every state", () => {
    const now = new Date(2026, 8, 28, 9, 0);
    for (const status of ["safe", "warning", "stop"] as const) {
      // Both measured against the same Dompet.
      const transactions = createSeedTransactions(now);
      const plan = buildPlanMock(status, now, transactions);
      const home = buildHomeMock(status, now, transactions);
      const a = plan.allocation;

      // Only received income counts; the rest waits as pending.
      expect(a.income + a.income_pending).toBe(plan.income.total);
      expect(a.income_pending).toBe(1_000_000);
      expect(a.savings).toBe(
        plan.targets.reduce((s, t) => s + t.monthly_deposit, 0)
      );
      expect(a.free).toBe(a.income + a.from_savings - a.bills - a.savings);
      expect(a.daily_limit).toBe(home.allowance.daily_limit);
      expect(plan.days_to_payday).toBe(home.health.days_to_payday);
      expect(plan.wishlist.items).toHaveLength(home.wishlist.total);
    }
  });

  it("measures the plan against what Dompet really spent", () => {
    const now = new Date(2026, 8, 28, 9, 0);
    const spend = (amount: number, daysAgo: number) => ({
      id: `t-${daysAgo}-${amount}`,
      description: "Belanja",
      category: "food" as const,
      total_amount: amount,
      date: new Date(2026, 8, 28 - daysAgo, 12).toISOString(),
      items: [{ name: "x", quantity: 1, price: amount }],
    });
    const plain = buildPlanMock("safe", now, []).allocation;
    expect(plain.remaining).toBe(plain.free);

    // Yesterday's 270.000 comes off what is left and off today's limit.
    const after = buildPlanMock("safe", now, [spend(270_000, 1)]).allocation;
    expect(after.spent).toBe(270_000);
    expect(after.remaining).toBe(plain.free - 270_000);
    expect(after.daily_limit).toBe(Math.floor((plain.free - 270_000) / 27));

    // Spending past the plan turns it to stop, with the gap to cover.
    const over = buildPlanMock("safe", now, [
      spend(plain.free + 50_000, 1),
    ]).allocation;
    expect(over.remaining).toBe(-50_000);
    expect(over.status).toBe("stop");
    expect(over.daily_limit).toBe(0);
  });

  it("serves the proposed plan, with ?status= as a preview", async () => {
    const plan = await planApi.get({ previewStatus: "stop" });
    expect(plan.allocation.status).toBe("stop");
    expect(plan.allocation.daily_limit).toBe(0);
    // In the stop story the agent has already balanced what it could.
    expect(plan.rebalance?.still_short).toBeGreaterThan(0);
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

  it("ticks a bill off when its payment is logged in Dompet", async () => {
    const tx = await transactionsApi.create({
      description: "Sewa kos",
      bill_id: "bill-rent",
      date: "2026-09-28T10:00:00+07:00",
      items: [{ name: "Sewa kos", quantity: 1, price: 1_250_000 }],
    });
    let rent = (await billsApi.list()).bills.find((b) => b.id === "bill-rent")!;
    expect(rent.paid_on).toBe("2026-09-28");
    // What it really cost, not what was planned.
    expect(rent.paid_amount).toBe(1_250_000);

    await transactionsApi.remove(tx.id);
    rent = (await billsApi.list()).bills.find((b) => b.id === "bill-rent")!;
    expect(rent.paid_on).toBeNull();
  });

  it("pays a bill and moves its debt along", async () => {
    const before = await billsApi.list();
    const paylater = before.debts.find((d) => d.id === "debt-paylater")!;

    const bill = await billsApi.pay("bill-paylater");
    expect(bill.paid_on).not.toBeNull();

    // Only the plan moves; Dompet is left to what was really logged.
    expect(mockDb.list().some((tx) => tx.id.startsWith("tx-bill-"))).toBe(
      false
    );

    const after = await billsApi.list();
    const debt = after.debts.find((d) => d.id === "debt-paylater")!;
    expect(debt.paid_count).toBe(paylater.paid_count + 1);
    expect(debt.remaining).toBe(paylater.remaining - paylater.monthly);
    expect(debt.payoff_month).toBe(paylater.payoff_month);

    await expect(billsApi.pay("nope")).rejects.toMatchObject({ status: 404 });
  });
});

describe("money checks", () => {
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

describe("mock modules", () => {
  it("leaves an unplugged module's endpoints to the backend", async () => {
    const { pluggedHandlers } = await import("@/mocks/handlers");
    const paths = (unplugged: Parameters<typeof pluggedHandlers>[0]) =>
      pluggedHandlers(unplugged).map((h) => h.info.header);

    const all = paths([]);
    const withoutAuth = paths(["auth"]);
    expect(all.some((p) => p.endsWith("/login"))).toBe(true);
    expect(withoutAuth.some((p) => p.endsWith("/login"))).toBe(false);
    // Only auth's endpoints left; everything else still dummy.
    expect(withoutAuth.some((p) => p.endsWith("/transactions"))).toBe(true);
    expect(all.length - withoutAuth.length).toBe(2);
  });

  it("puts every module back to its seed", async () => {
    const { resetMocks } = await import("@/mocks/handlers");
    mockDb.remove(mockDb.list()[0].id);
    const before = mockDb.list().length;
    resetMocks();
    expect(mockDb.list().length).toBe(before + 1);
  });
});

describe("assistant conversations", () => {
  beforeEach(async () => {
    const { resetConversationsMock } =
      await import("@/mocks/assistant/conversations");
    const { resetAgentMock } = await import("@/mocks/agent");
    resetConversationsMock();
    resetAgentMock();
  });

  it("keeps every exchange, and links a re-plan to its conversation", async () => {
    const { assistantApi } = await import("@/features/assistant/api");
    const { agentApi } = await import("@/features/agent/api");

    const first = await assistantApi.chat({
      messages: [{ role: "user", text: "Tagihan bulan ini apa saja?" }],
    });
    expect(first.conversation_id).toBeTruthy();

    // Same conversation: the re-plan report points back to it.
    await assistantApi.chat({
      conversation_id: first.conversation_id,
      messages: [
        { role: "user", text: "Tagihan bulan ini apa saja?" },
        { role: "assistant", text: first.text },
        { role: "user", text: "Sepatunya untuk turnamen minggu depan" },
      ],
    });

    const { conversations } = await assistantApi.conversations();
    expect(conversations[0]).toMatchObject({
      id: first.conversation_id,
      title: "Tagihan bulan ini apa saja?",
      message_count: 4,
    });
    const { reports } = await agentApi.list();
    const replan = reports.find(
      (r) =>
        r.trigger.kind === "conversation" &&
        r.trigger.conversation_id === first.conversation_id
    );
    expect(replan).toBeDefined();
    expect(conversations[0].report_ids).toEqual([replan!.id]);

    const full = await assistantApi.conversation(first.conversation_id);
    expect(full.messages.map((m) => m.role)).toEqual([
      "user",
      "assistant",
      "user",
      "assistant",
    ]);
  });

  it("starts with past conversations, and 404s an unknown one", async () => {
    const { assistantApi } = await import("@/features/assistant/api");
    const { conversations } = await assistantApi.conversations();
    expect(conversations.length).toBeGreaterThanOrEqual(2);
    await expect(assistantApi.conversation("nope")).rejects.toMatchObject({
      status: 404,
    });
  });
});
