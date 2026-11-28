import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { IncomeTab } from "@/features/plan/components/income/income-tab";
import { TargetsTab } from "@/features/plan/components/targets/targets-tab";
import { WishlistTab } from "@/features/plan/components/wishlist/wishlist-tab";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { handlers } from "@/mocks/handlers";
import { buildPlanMock, resetPlanMock } from "@/mocks/plan";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

// Smoke tests on the dummy plan: each tab renders its key facts. The
// forms' previews come from the dummy API.
const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  resetPlanMock();
  useAuthStore.setState({ token: "mock-token", user: null });
});

const now = new Date(2026, 8, 28, 9, 0);

const withQuery = (ui: React.ReactElement) => (
  <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>
);

describe("Rencana tabs", () => {
  it("Dompet income: what came in, extras logged here", () => {
    renderWithIntl(
      <QueryClientProvider client={new QueryClient()}>
        <IncomeTab plan={buildPlanMock("warning", now)} />
      </QueryClientProvider>
    );
    expect(screen.getByText("Gaji")).toBeInTheDocument();
    expect(screen.getByText("Freelance desain")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Catat pemasukan" })
    ).toBeInTheDocument();
  });

  it("savings: deposit and finish date in plain lines, the reason behind Kenapa?", async () => {
    const user = userEvent.setup();
    renderWithIntl(
      withQuery(<TargetsTab id="s" plan={buildPlanMock("warning", now)} />)
    );
    expect(
      screen.getByRole("heading", { name: "Tabungan" })
    ).toBeInTheDocument();
    expect(screen.getByText("Liburan Bali")).toBeInTheDocument();

    const laptop = screen.getByText("Laptop kerja").closest("li")!;
    expect(within(laptop).getByText(/telat dari tenggat/)).toBeInTheDocument();
    expect(screen.queryByText(/Butuh .* supaya tepat/)).not.toBeInTheDocument();
    await user.click(within(laptop).getByRole("button", { name: /Kenapa/ }));
    expect(
      await screen.findByText(/Butuh .* supaya tepat/)
    ).toBeInTheDocument();
  });

  it("wishlist: every item with the verdict it got", () => {
    renderWithIntl(
      withQuery(<WishlistTab id="w" plan={buildPlanMock("warning", now)} />)
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getAllByText("Belum aman dibeli")).toHaveLength(2);
  });

  it("deposit: only from the cash still free this cycle", async () => {
    const user = userEvent.setup();
    renderWithIntl(
      withQuery(<TargetsTab id="s" plan={buildPlanMock("warning", now)} />)
    );
    const bali = screen.getByText("Liburan Bali").closest("li")!;
    await user.click(within(bali).getByRole("button", { name: "Setor" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/Uang tersedia/)).toBeInTheDocument();
    const field = within(dialog).getByLabelText("Jumlah setoran");
    await user.clear(field);
    await user.type(field, "99000000");
    expect(within(dialog).getByText(/Melebihi uang/)).toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "Simpan" })
    ).toBeDisabled();
  });

  it("add savings: works out the deposit while typing", async () => {
    const user = userEvent.setup();
    renderWithIntl(
      withQuery(<TargetsTab id="s" plan={buildPlanMock("warning", now)} />)
    );
    await user.click(screen.getByRole("button", { name: "Tambah tabungan" }));
    const dialog = await screen.findByRole("dialog");
    // The emergency fund already exists, so it cannot be made twice.
    expect(
      within(dialog).getByRole("button", { name: "Dana darurat (sudah ada)" })
    ).toBeDisabled();
    await user.type(within(dialog).getByLabelText("Nama"), "Kamera");
    await user.type(within(dialog).getByLabelText("Butuh berapa"), "6000000");
    // Worked out by the backend (the dummy API here), once typing pauses.
    expect(await within(dialog).findByText(/Perlu nabung/)).toBeInTheDocument();
    expect(within(dialog).getByText(/Jatah harian jadi/)).toBeInTheDocument();
  });
});
