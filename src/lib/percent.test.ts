import { describe, expect, it } from "vitest";

import { ringDashArray, shareOf } from "@/lib/percent";

describe("shareOf", () => {
  it("rounds to whole percents and survives a zero total", () => {
    expect(shareOf(2_374_990, 6_500_000)).toBe(37);
    expect(shareOf(10, 0)).toBe(0);
  });
});

describe("ringDashArray", () => {
  const full = 2 * Math.PI * 52;

  it("fills the share of the circumference asked for", () => {
    expect(ringDashArray(100, 52)).toBe(
      `${full.toFixed(1)} ${full.toFixed(1)}`
    );
    expect(ringDashArray(0, 52)).toBe(`0.0 ${full.toFixed(1)}`);
    expect(ringDashArray(50, 52)).toBe(
      `${(full / 2).toFixed(1)} ${full.toFixed(1)}`
    );
    expect(ringDashArray(50, 50)).toBe("157.1 314.2");
  });

  it("clamps a value outside 0–100", () => {
    expect(ringDashArray(140, 52)).toBe(
      `${full.toFixed(1)} ${full.toFixed(1)}`
    );
    expect(ringDashArray(-10, 52)).toBe(`0.0 ${full.toFixed(1)}`);
    expect(ringDashArray(150, 50)).toBe("314.2 314.2");
  });
});
