import { describe, expect, it } from "vitest";

import {
  daysSince,
  daysUntil,
  formatDayDate,
  formatMonth,
  formatShortDate,
  monthFromNow,
  monthsUntil,
  toLocalDate,
} from "@/lib/dates";

describe("toLocalDate", () => {
  it("reads yyyy-mm-dd as that local day, never UTC", () => {
    const date = toLocalDate("2026-10-01");
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([
      2026, 9, 1,
    ]);
    expect(date.getHours()).toBe(0);
  });
});

describe("daysUntil", () => {
  const today = new Date(2026, 8, 28, 23, 30); // 28 Sep 2026, late evening

  it("counts calendar days, not 24-hour spans", () => {
    expect(daysUntil("2026-09-28", today)).toBe(0);
    expect(daysUntil("2026-09-29", today)).toBe(1);
    expect(daysUntil("2026-10-01", today)).toBe(3);
  });

  it("goes negative once the date has passed", () => {
    expect(daysUntil("2026-09-27", today)).toBe(-1);
    expect(daysUntil("2026-09-26", today)).toBe(-2);
  });
});

describe("months", () => {
  it("counts months forward across the year", () => {
    expect(monthFromNow(3, new Date(2026, 10, 15))).toBe("2027-02");
  });

  it("counts whole months to a month, negative once it has passed", () => {
    const from = new Date(2026, 8, 28);
    expect(monthsUntil("2027-07", from)).toBe(10);
    expect(monthsUntil("2026-06", from)).toBe(-3);
  });
});

describe("date formatting", () => {
  it("reads a yyyy-mm-dd date as a local day, in the UI language", () => {
    expect(formatDayDate("2026-10-01", "id")).toContain("1 Okt");
    expect(formatDayDate("2026-10-01", "en")).toContain("Oct 1");
  });

  it("keeps the short form to day and month", () => {
    expect(formatShortDate("2026-10-18", "id")).toBe("18 Okt");
  });

  it("names a month with its year", () => {
    expect(formatMonth("2027-02", "en")).toBe("Feb 2027");
  });
});

describe("daysSince", () => {
  it("counts on the user's calendar, not the timestamp's offset", () => {
    // Early morning locally is still the day before in UTC east of it
    // (05:00 in Jakarta is 22:00Z the evening before).
    const loggedAt = new Date(2026, 10, 28, 5, 0).toISOString();
    expect(daysSince(loggedAt, new Date(2026, 10, 29, 9, 0))).toBe(1);
    expect(daysSince(loggedAt, new Date(2026, 10, 28, 23, 0))).toBe(0);
  });
});
