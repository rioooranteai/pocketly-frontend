import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, waitFor, within } from "@testing-library/react";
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

import { AgentReportDialog } from "@/features/agent/components/agent-report-dialog";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { agentReportsMock, resetAgentMock } from "@/mocks/agent";
import { handlers } from "@/mocks/handlers";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";
import { useAutoModal } from "@/stores/auto-modal";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  resetAgentMock();
  push.mockReset();
  useAutoModal.setState({ owner: null });
  useAuthStore.setState({ token: "mock-token", user: null });
});

function render() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>
      <AgentReportDialog />
    </QueryClientProvider>
  );
}

describe("AgentReportDialog", () => {
  it("reports what changed and why, with no undo", async () => {
    render();
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", {
        name: "Rencanamu sudah kuatur ulang",
      })
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Setelah kamu mencatat Sepatu futsal/)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText("Setoran Liburan Bali bulan ini")
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText("Wishlist: Jaket denim")
    ).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: /batal/i })
    ).not.toBeInTheDocument();
  });

  it("shows the reason first and the changes one page over", async () => {
    const user = userEvent.setup();
    render();
    const dialog = await screen.findByRole("dialog");
    const reason = within(dialog).getByRole("group", { name: /Alasannya/ });
    const changes = within(dialog).getByRole("group", {
      name: /Yang kuubah/,
    });
    expect(reason).not.toHaveAttribute("inert");
    expect(changes).toHaveAttribute("inert");

    await user.click(
      within(dialog).getByRole("button", { name: /Lihat 4 perubahan/ })
    );
    expect(changes).not.toHaveAttribute("inert");
    expect(reason).toHaveAttribute("inert");

    await user.click(
      within(dialog).getByRole("button", { name: "Kembali ke alasan" })
    );
    expect(reason).not.toHaveAttribute("inert");
  });

  it("is read once acknowledged", async () => {
    const user = userEvent.setup();
    render();
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Mengerti" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
    expect(useAutoModal.getState().owner).toBeNull();
    // The server got it too, so it won't come back.
    await waitFor(() =>
      expect(agentReportsMock().every((r) => r.read)).toBe(true)
    );
  });

  it("opens Asisten to talk the change through", async () => {
    const user = userEvent.setup();
    render();
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Bahas dengan Asisten" })
    );
    expect(push).toHaveBeenCalledWith("/chatbot?intent=report");
  });

  it("waits while another modal holds the slot", async () => {
    useAutoModal.setState({ owner: "log-reminder" });
    render();
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
