import { describe, expect, it } from "vitest";

import { STATUS_OF_LEVEL, headlineLevel } from "@/features/home/status";
import {
  greetingOf,
  isLogReminderDue,
  isOverAllowance,
  usedPercent,
} from "@/features/home/utils";

describe("STATUS_OF_LEVEL", () => {
  it("folds the five levels onto three colour bands", () => {
    expect(STATUS_OF_LEVEL.healthy).toBe("safe");
    expect(STATUS_OF_LEVEL.enough).toBe("safe");
    expect(STATUS_OF_LEVEL.tight).toBe("warning");
    expect(STATUS_OF_LEVEL.short).toBe("stop");
    expect(STATUS_OF_LEVEL.empty).toBe("stop");
  });
});

describe("headlineLevel", () => {
  it("keeps a level that belongs to the status's band", () => {
    expect(headlineLevel("safe", "enough")).toBe("enough");
    expect(headlineLevel("stop", "empty")).toBe("empty");
  });

  it("falls back to the band's default when the two disagree", () => {
    expect(headlineLevel("safe", "empty")).toBe("healthy");
    expect(headlineLevel("warning", "healthy")).toBe("tight");
    expect(headlineLevel("stop", "tight")).toBe("short");
  });
});

describe("usedPercent", () => {
  it("rounds the share that is gone", () => {
    expect(usedPercent(22_000, 85_000)).toBe(26);
    expect(usedPercent(0, 85_000)).toBe(0);
  });

  it("stops at 100 when the limit is passed", () => {
    expect(usedPercent(97_000, 85_000)).toBe(100);
  });

  it("treats a day with nothing left to spend as full", () => {
    expect(usedPercent(12_000, 0)).toBe(100);
    expect(usedPercent(0, 0)).toBe(0);
  });
});

describe("isOverAllowance", () => {
  it("is true only past the limit, not at it", () => {
    expect(isOverAllowance(85_000, 85_000)).toBe(false);
    expect(isOverAllowance(85_001, 85_000)).toBe(true);
  });
});

describe("greetingOf", () => {
  it("follows the hour on the user's own clock", () => {
    expect(greetingOf(new Date(2026, 8, 28, 7))).toBe("morning");
    expect(greetingOf(new Date(2026, 8, 28, 13))).toBe("afternoon");
    expect(greetingOf(new Date(2026, 8, 28, 20))).toBe("evening");
  });
});

describe("isLogReminderDue", () => {
  const today = new Date(2026, 10, 14, 9, 0); // 14 Nov 2026

  it("stays quiet for new users with nothing logged", () => {
    expect(isLogReminderDue(null, null, today)).toBe(false);
  });

  it("stays quiet while the last log is under two days old", () => {
    expect(isLogReminderDue("2026-11-14T08:00:00+07:00", null, today)).toBe(
      false
    );
    expect(isLogReminderDue("2026-11-13T21:00:00+07:00", null, today)).toBe(
      false
    );
  });

  it("asks once nothing was logged for two days or more", () => {
    expect(isLogReminderDue("2026-11-12T10:00:00+07:00", null, today)).toBe(
      true
    );
  });

  it("waits until the put-off date, then asks again", () => {
    const stale = "2026-11-10T10:00:00+07:00";
    expect(isLogReminderDue(stale, "2026-11-15", today)).toBe(false);
    expect(isLogReminderDue(stale, "2026-11-14", today)).toBe(true);
    expect(isLogReminderDue(stale, "2026-11-13", today)).toBe(true);
  });
});
