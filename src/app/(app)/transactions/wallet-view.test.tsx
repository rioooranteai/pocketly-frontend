import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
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

import { WalletView } from "@/app/(app)/transactions/wallet-view";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { resetMockDb } from "@/mocks/db";
import { handlers } from "@/mocks/handlers";
import { resetPlanMock } from "@/mocks/plan";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

const push = vi.fn();
const replace = vi.fn();
let params = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => "/transactions",
  useSearchParams: () => params,
}));

// Dompet: two features, composed in app/, against the dummy API.
const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  params = new URLSearchParams();
  resetMockDb();
  resetPlanMock();
  useAuthStore.setState({ token: "mock-token", user: null });
});

function render() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>
      <WalletView />
    </QueryClientProvider>
  );
}

describe("WalletView", () => {
  it("opens on the expenses, the purchases log", async () => {
    render();
    expect(screen.getByRole("tab", { name: "Pengeluaran" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(
      await screen.findByRole("region", { name: "Daftar transaksi" })
    ).toBeInTheDocument();
  });

  it("shows the income that came in on its own tab", async () => {
    params = new URLSearchParams("tab=income");
    render();
    expect(screen.getByRole("tab", { name: "Pemasukan" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(
      await screen.findByRole("heading", { name: "Uang masuk siklus ini" })
    ).toBeInTheDocument();
  });

  it("keeps the open tab in the URL, and search opens the purchases", async () => {
    params = new URLSearchParams("tab=income");
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("tab", { name: "Pengeluaran" }));
    expect(replace).toHaveBeenCalledWith("/transactions", { scroll: false });

    await user.type(
      screen.getByPlaceholderText("Cari deskripsi atau item…"),
      "kopi{Enter}"
    );
    // Written straight to the list's URL, which has no `tab`: Pengeluaran.
    expect(window.location.pathname + window.location.search).toBe(
      "/transactions?q=kopi"
    );
  });
});
