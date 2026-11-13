import { describe, expect, it } from "vitest";

import {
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
  paid_amount: null,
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
  it("keeps what is still to pay by due date, paid ones newest first", () => {
    const groups = groupBills([
      bill({ id: "later", due_date: "2026-10-06" }),
      bill({ id: "late", due_date: "2026-09-26" }),
      bill({ id: "soon", due_date: "2026-10-01" }),
      bill({ id: "paid-old", paid_on: "2026-09-10" }),
      bill({ id: "paid-new", paid_on: "2026-09-20" }),
    ]);
    expect(groups.open.map((b) => b.id)).toEqual(["late", "soon", "later"]);
    expect(groups.paid.map((b) => b.id)).toEqual(["paid-new", "paid-old"]);
  });
});

describe("unpaidTotal", () => {
  it("sums only unpaid bills", () => {
    const bills = [
      bill({ amount: 50 }),
      bill({ amount: 100 }),
      bill({ amount: 200, paid_on: "2026-09-20" }),
    ];
    expect(unpaidTotal(bills)).toBe(150);
  });
});
