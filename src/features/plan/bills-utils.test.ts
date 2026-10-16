import { describe, expect, it } from "vitest";

import {
  countByKind,
  daysUntil,
  groupBills,
  unpaidTotal,
} from "@/features/plan/bills-utils";
import type { Bill } from "@/types/api";

const bill = (fields: Partial<Bill>): Bill => ({
  id: "b",
  name: "Tagihan",
  kind: "bill",
  category: "bills",
  amount: 100,
  due_date: "2026-10-01",
  recurrence: "monthly",
  paid_on: null,
  installment: null,
  debt_id: null,
  ...fields,
});

const today = new Date(2026, 8, 28, 22, 30);

describe("daysUntil", () => {
  it("counts calendar days, late in the evening too", () => {
    expect(daysUntil("2026-09-28", today)).toBe(0);
    expect(daysUntil("2026-10-01", today)).toBe(3);
    expect(daysUntil("2026-09-26", today)).toBe(-2);
  });
});

describe("groupBills", () => {
  it("splits overdue, unpaid and paid, each in its own order", () => {
    const groups = groupBills(
      [
        bill({ id: "later", due_date: "2026-10-06" }),
        bill({ id: "late", due_date: "2026-09-26" }),
        bill({ id: "soon", due_date: "2026-10-01" }),
        bill({ id: "today", due_date: "2026-09-28" }),
        bill({ id: "paid-old", paid_on: "2026-09-10" }),
        bill({ id: "paid-new", paid_on: "2026-09-20" }),
      ],
      today
    );
    expect(groups.overdue.map((b) => b.id)).toEqual(["late"]);
    expect(groups.unpaid.map((b) => b.id)).toEqual(["today", "soon", "later"]);
    expect(groups.paid.map((b) => b.id)).toEqual(["paid-new", "paid-old"]);
  });
});

describe("counts and totals", () => {
  it("counts per kind and sums only unpaid bills", () => {
    const bills = [
      bill({ kind: "subscription", amount: 50 }),
      bill({ kind: "debt", amount: 100 }),
      bill({ kind: "debt", amount: 200, paid_on: "2026-09-20" }),
    ];
    expect(countByKind(bills)).toEqual({
      all: 3,
      bill: 0,
      subscription: 1,
      installment: 0,
      debt: 2,
    });
    expect(unpaidTotal(bills)).toBe(150);
  });
});
