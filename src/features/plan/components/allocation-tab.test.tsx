import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupServer } from "msw/node";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { AllocationTab } from "@/features/plan/components/allocation-tab";
import { BillsSection } from "@/features/plan/components/bills/bills-section";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { resetBillsMock } from "@/mocks/bills";
import { handlers } from "@/mocks/handlers";
import { buildPlanMock, resetPlanMock } from "@/mocks/plan";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

// The money map's bills column opens Dompet through the router.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

// Rencana and the bills (shown in Dompet) against the dummy API.
const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  resetBillsMock();
  resetPlanMock();
  useAuthStore.setState({ token: "mock-token", user: null });
});

function render(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
}

const renderTab = () => {
  const plan = buildPlanMock("safe");
  return render(
    <BillsSection
      id="bills"
      allocation={plan.allocation}
      daysToPayday={plan.days_to_payday}
    />
  );
};

describe("Rencana", () => {
  it("is planning only: the map, savings and the wishlist", () => {
    render(<AllocationTab plan={buildPlanMock("safe")} />);
    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(headings).toEqual(["Alokasi uang", "Tabungan", "Wishlist"]);
  });
});

// Bills now live in Dompet, against the same dummy API.
describe("BillsSection", () => {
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

  it("sends a bill's payment to Dompet instead of ticking it here", async () => {
    renderTab();
    const link = await screen.findByRole("link", {
      name: "Catat pembayaran Sewa kos",
    });
    expect(link).toHaveAttribute(
      "href",
      "/transactions?add=manual&bill=bill-rent"
    );
  });
});
