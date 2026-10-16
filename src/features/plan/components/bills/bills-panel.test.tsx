import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { BillsPanel } from "@/features/plan/components/bills/bills-panel";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { resetBillsMock } from "@/mocks/bills";
import { handlers } from "@/mocks/handlers";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

// The bills tab against the dummy API, through the real apiClient.
const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  resetBillsMock();
  useAuthStore.setState({ token: "mock-token", user: null });
});

function renderPanel() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>
      <BillsPanel />
    </QueryClientProvider>
  );
}

const group = (name: string) =>
  screen.getByRole("heading", { name }).closest("section")!;

describe("BillsPanel", () => {
  it("groups the bills and lists the debts beside them", async () => {
    renderPanel();
    expect(
      await screen.findByRole("heading", { name: "Lewat jatuh tempo" })
    ).toBeInTheDocument();
    expect(
      within(group("Lewat jatuh tempo")).getByText("Utang ke Budi")
    ).toBeInTheDocument();
    expect(
      within(group("Belum dibayar")).getAllByRole("listitem")
    ).toHaveLength(4);
    expect(within(group("Sudah lunas")).getAllByRole("listitem")).toHaveLength(
      2
    );
    expect(
      screen.getByRole("heading", { name: "Cicilan & utang" })
    ).toBeInTheDocument();
    expect(screen.getByText("Paylater belanja online")).toBeInTheDocument();
  });

  it("marks a bill paid and moves it to the paid group", async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(
      await screen.findByRole("button", {
        name: "Tandai Sewa kos sudah dibayar",
      })
    );
    expect(
      await within(group("Sudah lunas")).findByText("Sewa kos")
    ).toBeInTheDocument();
    expect(
      within(group("Belum dibayar")).getAllByRole("listitem")
    ).toHaveLength(3);
  });

  it("filters by kind", async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(
      await screen.findByRole("button", { name: "Langganan · 1" })
    );
    expect(
      screen.getAllByRole("listitem").filter((li) => li.closest("section"))
    ).toHaveLength(1);
    expect(screen.getByText("Langganan musik")).toBeInTheDocument();
  });
});
