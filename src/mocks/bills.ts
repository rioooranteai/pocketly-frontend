import { toDateInputValue } from "@/lib/utils";
import type { Bill, BillsResponse, CreateBillRequest, Debt } from "@/types/api";

/**
 * Dummy data for the proposed `GET /api/v1/bills` and
 * `POST /api/v1/bills/:id/pay`, served by MSW in mock mode only.
 *
 * The same bills as Beranda's "Tagihan terdekat" and Rencana's split:
 * 2.374.990 due this cycle, 1.954.990 of it still unpaid, one overdue.
 * Dates are relative to `now`, so the screen always looks current.
 * "Paid" marks live in memory until reload (or `resetBillsMock()`).
 */

/** Same anchor as Beranda and Rencana: payday is 27 days away. */
const DAYS_TO_PAYDAY = 27;

const paid = new Map<string, string>();
/** What each payment logged in Dompet really came to, by bill id. */
const paidAmounts = new Map<string, number>();
/** Bills and debts added through the form, until reload. */
const addedBills: Bill[] = [];
const addedDebts: (Omit<Debt, "paid_count" | "remaining" | "payoff_month"> & {
  paidBefore: number;
})[] = [];

export function resetBillsMock() {
  paid.clear();
  paidAmounts.clear();
  addedBills.length = 0;
  addedDebts.length = 0;
}

function addDays(from: Date, days: number): Date {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return date;
}

/** `yyyy-mm-dd` as a local date — never UTC, which shifts the day. */
function localDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function monthOf(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

type Seed = Omit<Bill, "due_date" | "paid_on" | "paid_amount"> & {
  dueIn: number;
  /** Paid this many days ago (before the screen opened). */
  paidAgo?: number;
};

const SEEDS: Seed[] = [
  {
    id: "bill-debt-budi",
    name: "Utang ke Budi",
    kind: "debt",
    category: "others",
    amount: 100_000,
    recurrence: "monthly",
    installment: { number: 3, total: 5 },
    debt_id: "debt-budi",
    dueIn: -2,
  },
  {
    id: "bill-rent",
    name: "Sewa kos",
    kind: "bill",
    category: "bills",
    amount: 1_200_000,
    recurrence: "monthly",
    installment: null,
    debt_id: null,
    dueIn: 3,
  },
  {
    id: "bill-paylater",
    name: "Cicilan paylater",
    kind: "installment",
    category: "shopping",
    amount: 350_000,
    recurrence: "monthly",
    installment: { number: 4, total: 6 },
    debt_id: "debt-paylater",
    dueIn: 5,
  },
  {
    id: "bill-music",
    name: "Langganan musik",
    kind: "subscription",
    category: "entertainment",
    amount: 54_990,
    recurrence: "monthly",
    installment: null,
    debt_id: null,
    dueIn: 6,
  },
  {
    id: "bill-electricity",
    name: "Listrik PLN",
    kind: "bill",
    category: "bills",
    amount: 250_000,
    recurrence: "monthly",
    installment: null,
    debt_id: null,
    dueIn: 8,
  },
  {
    id: "bill-internet",
    name: "Internet rumah",
    kind: "bill",
    category: "bills",
    amount: 300_000,
    recurrence: "monthly",
    installment: null,
    debt_id: null,
    dueIn: -6,
    paidAgo: 8,
  },
  {
    id: "bill-bpjs",
    name: "BPJS Kesehatan",
    kind: "bill",
    category: "health",
    amount: 120_000,
    recurrence: "monthly",
    installment: null,
    debt_id: null,
    dueIn: -16,
    paidAgo: 18,
  },
];

function buildBills(now: Date): Bill[] {
  const seeded = SEEDS.map(({ dueIn, paidAgo, ...bill }) => ({
    ...bill,
    due_date: toDateInputValue(addDays(now, dueIn)),
    paid_on:
      paid.get(bill.id) ??
      (paidAgo !== undefined ? toDateInputValue(addDays(now, -paidAgo)) : null),
  }));
  const added = addedBills.map((bill) => ({
    ...bill,
    paid_on: paid.get(bill.id) ?? null,
  }));
  // Seeded "paid before" bills cost what was planned.
  return [...seeded, ...added].map((bill) => ({
    ...bill,
    paid_amount:
      bill.paid_on === null ? null : (paidAmounts.get(bill.id) ?? bill.amount),
  }));
}

/** Total of this cycle's bills, paid or not — what Rencana sets aside. */
export function billsTotalMock(now: Date = new Date()): number {
  return buildBills(now).reduce((sum, bill) => sum + bill.amount, 0);
}

export function addBillMock(body: CreateBillRequest): Bill {
  const n = addedBills.length + 1;
  const debtId = body.kind === "debt" ? `debt-added-${n}` : null;
  const times = Math.max(1, body.times_left ?? 1);
  const bill: Bill = {
    id: `bill-added-${n}`,
    name: body.name,
    kind: body.kind === "debt" ? "debt" : "bill",
    category: body.kind === "debt" ? "others" : "bills",
    amount: body.amount,
    due_date: body.due_date,
    recurrence: body.kind === "once" ? "once" : "monthly",
    paid_on: null,
    paid_amount: null,
    installment: debtId ? { number: 1, total: times } : null,
    debt_id: debtId,
  };
  addedBills.push(bill);
  if (debtId) {
    addedDebts.push({
      id: debtId,
      name: body.name,
      kind: "debt",
      principal: body.amount * times,
      monthly: body.amount,
      tenor_months: times,
      paidBefore: 0,
      due_day: localDate(body.due_date).getDate(),
      late_fee_percent: null,
    });
  }
  return bill;
}

/** A debt as it stands once this cycle's payment is (or isn't) made. */
function debt(
  bills: Bill[],
  fields: Omit<Debt, "paid_count" | "remaining" | "payoff_month"> & {
    paidBefore: number;
  }
): Debt {
  const { paidBefore, ...rest } = fields;
  const bill = bills.find((b) => b.debt_id === rest.id);
  const paidCount = paidBefore + (bill?.paid_on ? 1 : 0);
  const left = rest.tenor_months - paidCount;
  // This cycle's payment, then one a month until the last.
  const due = bill ? localDate(bill.due_date) : new Date();
  const last = new Date(
    due.getFullYear(),
    due.getMonth() + Math.max(0, left - (bill?.paid_on ? 0 : 1)),
    1
  );
  return {
    ...rest,
    paid_count: paidCount,
    remaining: left * rest.monthly,
    payoff_month: monthOf(last),
  };
}

export function buildBillsMock(now: Date = new Date()): BillsResponse {
  const bills = buildBills(now);
  const payday = addDays(now, DAYS_TO_PAYDAY);
  const cycleStart = new Date(
    payday.getFullYear(),
    payday.getMonth() - 1,
    payday.getDate()
  );
  return {
    cycle_start: toDateInputValue(cycleStart),
    cycle_end: toDateInputValue(addDays(payday, -1)),
    bills,
    debts: [
      debt(bills, {
        id: "debt-paylater",
        name: "Paylater belanja online",
        kind: "installment",
        principal: 2_100_000,
        monthly: 350_000,
        tenor_months: 6,
        paidBefore: 3,
        due_day: localDate(bills[2].due_date).getDate(),
        late_fee_percent: 5,
      }),
      debt(bills, {
        id: "debt-budi",
        name: "Utang ke Budi",
        kind: "debt",
        principal: 500_000,
        monthly: 100_000,
        tenor_months: 5,
        paidBefore: 2,
        due_day: localDate(bills[0].due_date).getDate(),
        late_fee_percent: null,
      }),
      ...addedDebts.map((fields) => debt(bills, fields)),
    ],
  };
}

/**
 * Marks a bill paid — on `date`, for `amount` when a payment in Dompet
 * says what it really cost; null when there is no such bill.
 */
export function payBillMock(
  id: string,
  now: Date = new Date(),
  amount?: number,
  date: string = toDateInputValue(now)
): Bill | null {
  if (!buildBills(now).some((bill) => bill.id === id)) return null;
  paid.set(id, date);
  if (amount !== undefined) paidAmounts.set(id, amount);
  return buildBills(now).find((bill) => bill.id === id) ?? null;
}

/** The payment behind a bill was deleted from Dompet: unpaid again. */
export function unpayBillMock(id: string) {
  paid.delete(id);
  paidAmounts.delete(id);
}
