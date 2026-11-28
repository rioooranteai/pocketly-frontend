import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { HomeView } from "@/features/home/components/home-view";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { resetBalanceMock } from "@/mocks/balance";
import { resetMockDb } from "@/mocks/db";
import { handlers } from "@/mocks/handlers";
import { api, fail } from "@/mocks/handlers/shared";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(),
}));

// Beranda against the dummy API.
const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
beforeEach(() => {
  push.mockReset();
  resetMockDb();
  resetBalanceMock();
  useAuthStore.setState({ token: "mock-token", user: null });
});

function render() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>
      <HomeView />
    </QueryClientProvider>
  );
}

describe("HomeView", () => {
  it("shows today, this month and what to watch", async () => {
    render();
    expect(
      await screen.findByRole("heading", {
        name: "Paling banyak dibelanjakan bulan ini",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Kesehatan keuangan" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Tagihan terdekat" })
    ).toBeInTheDocument();
  });

  it("offers a retry when Beranda fails to load", async () => {
    server.use(http.get(api("/home"), () => fail(500, "internal error")));
    const user = userEvent.setup();
    render();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Gagal memuat beranda."
    );

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(
      await screen.findByRole("heading", { name: "Kesehatan keuangan" })
    ).toBeInTheDocument();
  });

  it("hands a search to the transaction list", async () => {
    const user = userEvent.setup();
    render();
    await user.type(
      screen.getByPlaceholderText("Cari transaksi atau item…"),
      "kopi{Enter}"
    );
    expect(push).toHaveBeenCalledWith("/transactions?q=kopi");
  });
});
