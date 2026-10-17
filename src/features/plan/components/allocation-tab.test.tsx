import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { AllocationTab } from "@/features/plan/components/allocation-tab";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { resetBillsMock } from "@/mocks/bills";
import { handlers } from "@/mocks/handlers";
import { buildPlanMock, resetPlanMock } from "@/mocks/plan";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

// Alokasi against the dummy API: the money map, then the bills it starts with.
const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  resetBillsMock();
  resetPlanMock();
  useAuthStore.setState({ token: "mock-token", user: null });
});

function renderTab() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>
      <AllocationTab plan={buildPlanMock("safe")} />
    </QueryClientProvider>
  );
}

describe("AllocationTab", () => {
  it("reads like the money map: map, bills, savings, wishlist", async () => {
    renderTab();
    await screen.findByRole("heading", { name: "Tagihan & utang" });
    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(headings).toEqual([
      "Alokasi uang",
      "Tagihan & utang",
      "Tabungan",
      "Wishlist",
    ]);
  });

  it("lists what is still to pay, the paid ones folded away", async () => {
    const user = userEvent.setup();
    renderTab();
    const bills = (
      await screen.findByRole("heading", { name: "Tagihan & utang" })
    ).closest("section")!;
    expect(within(bills).getByText(/1 sudah telat/)).toBeInTheDocument();
    expect(within(bills).getByText("Sewa kos")).toBeInTheDocument();
    expect(within(bills).queryByText("BPJS Kesehatan")).not.toBeInTheDocument();

    await user.click(
      within(bills).getByRole("button", { name: "Sudah dibayar (2)" })
    );
    expect(within(bills).getByText("BPJS Kesehatan")).toBeInTheDocument();
  });

  it("shows each debt once, on its bill, with details on demand", async () => {
    const user = userEvent.setup();
    renderTab();
    const row = (await screen.findByText("Cicilan paylater")).closest("li")!;
    expect(within(row).getByText(/Cicilan 3 dari 6/)).toBeInTheDocument();
    await user.click(within(row).getByRole("button", { name: "Detail" }));
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: "Paylater belanja online" })
    ).toBeInTheDocument();
    expect(within(dialog).getByText("Pinjaman awal")).toBeInTheDocument();
  });

  it("sums up the month and the debts beside the list", async () => {
    renderTab();
    expect(await screen.findByText("Bulan ini")).toBeInTheDocument();
    expect(screen.getByText("Sisa utang")).toBeInTheDocument();
    expect(screen.getByText(/kena denda 5%/)).toBeInTheDocument();
  });

  it("marks a bill paid", async () => {
    const user = userEvent.setup();
    renderTab();
    await user.click(
      await screen.findByRole("button", {
        name: "Tandai Sewa kos sudah dibayar",
      })
    );
    expect(
      await screen.findByRole("button", { name: "Sudah dibayar (3)" })
    ).toBeInTheDocument();
  });
});
