import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AllocationTab } from "@/features/plan/components/allocation/allocation-tab";
import { IncomeTab } from "@/features/plan/components/income/income-tab";
import { TargetsTab } from "@/features/plan/components/targets/targets-tab";
import { WishlistTab } from "@/features/plan/components/wishlist/wishlist-tab";
import { renderWithIntl } from "@/lib/i18n/testing";
import { buildPlanMock } from "@/mocks/plan";

// Smoke tests on the dummy plan: each tab renders its key facts.
const now = new Date(2026, 8, 28, 9, 0);

describe("Rencana tabs", () => {
  it("money split: the committed total, the daily allowance, no budgets", () => {
    renderWithIntl(<AllocationTab plan={buildPlanMock("warning", now)} />);
    expect(
      screen.getByRole("heading", { name: "Uang yang sudah dipesan bulan ini" })
    ).toBeInTheDocument();
    // 2.374.990 bills + 950.000 savings
    expect(screen.getByText(/3\.324\.990/)).toBeInTheDocument();
    expect(screen.getAllByText(/45\.000/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Anggaran pos/)).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Kelola di Arus Kas/ })
    ).toHaveAttribute("href", "/transactions?tab=bills");
  });

  it("money split: a Stop month says how far over it is", () => {
    renderWithIntl(<AllocationTab plan={buildPlanMock("stop", now)} />);
    expect(screen.getByRole("status")).toHaveTextContent(/424\.990/);
  });

  it("income: recurring and one-off entries", () => {
    renderWithIntl(<IncomeTab plan={buildPlanMock("warning", now)} />);
    expect(screen.getByText("Gaji")).toBeInTheDocument();
    expect(screen.getByText("Freelance desain")).toBeInTheDocument();
    expect(screen.getByLabelText("Gaji per bulan")).toHaveValue("3500000");
  });

  it("targets: the late goal says what it would take", () => {
    renderWithIntl(<TargetsTab plan={buildPlanMock("warning", now)} />);
    expect(screen.getByText("Liburan Bali")).toBeInTheDocument();
    expect(screen.getByText(/Telat dari tenggat/)).toBeInTheDocument();
  });

  it("wishlist: every item with the verdict it got", () => {
    renderWithIntl(<WishlistTab plan={buildPlanMock("warning", now)} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getAllByText("Stop")).toHaveLength(2);
  });
});
