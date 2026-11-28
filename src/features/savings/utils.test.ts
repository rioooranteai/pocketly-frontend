import { describe, expect, it } from "vitest";

import { isTargetLate } from "@/features/savings/utils";
import { formatMonth, monthsUntil } from "@/lib/dates";
import type { PlanTarget } from "@/types/api";

const target = (fields: Partial<PlanTarget>): PlanTarget => ({
  id: "t",
  name: "Laptop",
  kind: "goal",
  is_primary: false,
  saved: 1_200_000,
  goal: 8_000_000,
  deadline: "2027-07",
  monthly_deposit: 250_000,
  projected_month: "2029-01",
  required_monthly_deposit: 756_000,
  months_covered: null,
  ...fields,
});

describe("targets", () => {
  const now = new Date(2026, 9, 1);

  it("counts months between calendar months", () => {
    expect(monthsUntil("2027-07", now)).toBe(9);
    expect(monthsUntil("2026-10", now)).toBe(0);
  });

  it("is late only when the projection passes a deadline", () => {
    expect(isTargetLate(target({}))).toBe(true);
    expect(isTargetLate(target({ projected_month: "2027-02" }))).toBe(false);
    expect(isTargetLate(target({ deadline: null }))).toBe(false);
  });

  it("formats a month in the UI language", () => {
    expect(formatMonth("2027-02", "id")).toMatch(/Feb.*2027/);
    expect(formatMonth("2027-02", "en")).toMatch(/Feb.*2027/);
  });
});
