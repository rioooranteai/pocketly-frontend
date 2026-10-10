import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { IncomeTab } from "@/features/plan/components/income/income-tab";
import { TargetsTab } from "@/features/plan/components/targets/targets-tab";
import { WishlistTab } from "@/features/plan/components/wishlist/wishlist-tab";
import { renderWithIntl } from "@/lib/i18n/testing";
import { buildPlanMock } from "@/mocks/plan";

// Smoke tests on the dummy plan: each tab renders its key facts.
const now = new Date(2026, 8, 28, 9, 0);

describe("Rencana tabs", () => {
  it("income: recurring and one-off entries", () => {
    renderWithIntl(
      <QueryClientProvider client={new QueryClient()}>
        <IncomeTab plan={buildPlanMock("warning", now)} />
      </QueryClientProvider>
    );
    expect(screen.getByText("Gaji")).toBeInTheDocument();
    expect(screen.getByText("Freelance desain")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tambah pemasukan" })
    ).toBeInTheDocument();
  });

  it("allocations: the map leads, the reasoning waits behind Kenapa?", async () => {
    const user = userEvent.setup();
    renderWithIntl(<TargetsTab plan={buildPlanMock("warning", now)} />);
    expect(
      screen.getByRole("heading", { name: "Peta uang sampai gajian" })
    ).toBeInTheDocument();
    expect(screen.getByText("Liburan Bali")).toBeInTheDocument();
    expect(screen.queryByText(/Telat dari tenggat/)).not.toBeInTheDocument();

    const laptop = screen.getByText("Laptop kerja").closest("li")!;
    await user.click(within(laptop).getByRole("button", { name: /Kenapa/ }));
    expect(await screen.findByText(/Telat dari tenggat/)).toBeInTheDocument();
  });

  it("wishlist: every item with the verdict it got", () => {
    renderWithIntl(<WishlistTab plan={buildPlanMock("warning", now)} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getAllByText("Stop")).toHaveLength(2);
  });
});
