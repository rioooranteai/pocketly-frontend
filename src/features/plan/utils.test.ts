import { describe, expect, it } from "vitest";

import {
  dailyLimitAfter,
  depositFor,
  formatMonth,
  isTargetLate,
  monthFromNow,
  monthsUntil,
  parsePlanTab,
  requiredMonthlyDeposit,
  ringDashArray,
  shareOf,
} from "@/features/plan/utils";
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
  months_covered: null,
  ...fields,
});

describe("parsePlanTab", () => {
  it("accepts the two tabs and falls back to income", () => {
    expect(parsePlanTab("income")).toBe("income");
    expect(parsePlanTab("allocation")).toBe("allocation");
    expect(parsePlanTab("wishlist")).toBe("income");
    expect(parsePlanTab(null)).toBe("income");
  });

  it("sends the merged tabs' old links to Alokasi", () => {
    expect(parsePlanTab("bills")).toBe("allocation");
    expect(parsePlanTab("targets")).toBe("allocation");
  });
});

describe("shareOf", () => {
  it("rounds to whole percents and survives a zero total", () => {
    expect(shareOf(2_374_990, 6_500_000)).toBe(37);
    expect(shareOf(10, 0)).toBe(0);
  });
});

describe("ringDashArray", () => {
  it("draws the share of the circumference and clamps out-of-range values", () => {
    expect(ringDashArray(50, 50)).toBe("157.1 314.2");
    expect(ringDashArray(150, 50)).toBe("314.2 314.2");
    expect(ringDashArray(-5, 50)).toBe("0.0 314.2");
  });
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

  it("works out the deposit that still makes the deadline", () => {
    // 6.8 jt over 9 months = 755.556 → rounded up to the next thousand.
    expect(requiredMonthlyDeposit(target({}), now)).toBe(756_000);
    expect(
      requiredMonthlyDeposit(target({ projected_month: "2027-02" }), now)
    ).toBeNull();
  });

  it("formats a month in the UI language", () => {
    expect(formatMonth("2027-02", "id")).toMatch(/Feb.*2027/);
    expect(formatMonth("2027-02", "en")).toMatch(/Feb.*2027/);
  });
});

describe("savings form maths", () => {
  it("spreads what is left over the months, up to the next thousand", () => {
    expect(depositFor(8_000_000, 1_200_000, 9)).toBe(756_000);
    expect(depositFor(1_000_000, 2_000_000, 6)).toBe(0);
  });

  it("takes the new cost out of the daily limit, never below 0", () => {
    // The mock's safe cycle: 2.295.010 free over 27 days is Beranda's 85.000.
    expect(dailyLimitAfter(2_295_010, 0, 27)).toBe(85_000);
    expect(dailyLimitAfter(2_295_010, 756_000, 27)).toBe(57_000);
    expect(dailyLimitAfter(100_000, 500_000, 27)).toBe(0);
  });

  it("counts months forward across the year", () => {
    expect(monthFromNow(3, new Date(2026, 10, 15))).toBe("2027-02");
  });
});
