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

import { AssistantView } from "@/features/assistant/components/assistant-view";
import { useAssistantStore } from "@/features/assistant/store";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { resetMockDb } from "@/mocks/db";
import { handlers } from "@/mocks/handlers";
import { api, fail } from "@/mocks/handlers/shared";
import { resetPlanMock } from "@/mocks/plan";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

let params = new URLSearchParams();
vi.mock("next/navigation", () => ({ useSearchParams: () => params }));

// Asisten against the dummy API.
const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
  // jsdom has no layout; the chat keeps its newest message in view.
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
beforeEach(() => {
  params = new URLSearchParams();
  resetMockDb();
  resetPlanMock();
  useAssistantStore.getState().clear();
  useAuthStore.setState({ token: "mock-token", user: null });
});

function render() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>
      <AssistantView />
    </QueryClientProvider>
  );
}

const composer = () =>
  screen.getByPlaceholderText("Tanya apa saja soal uangmu…");

describe("AssistantView", () => {
  it("opens with the question started when it comes from a shortcut", () => {
    params = new URLSearchParams("intent=buy");
    render();
    expect(composer()).toHaveValue("Mau beli ");
  });

  it("answers from the user's own plan", async () => {
    const user = userEvent.setup();
    render();
    await user.type(composer(), "Sisa uangku berapa?");
    await user.click(screen.getByRole("button", { name: "Kirim" }));

    expect(screen.getByText("Sisa uangku berapa?")).toBeInTheDocument();
    expect(await screen.findByText(/Rp/)).toBeInTheDocument();
    expect(composer()).toHaveValue("");
  });

  it("says so when it can't answer, and starts over on request", async () => {
    server.use(
      http.post(api("/assistant/chat"), () => fail(500, "internal error"))
    );
    const user = userEvent.setup();
    render();
    await user.type(composer(), "Tagihan apa saja?");
    await user.click(screen.getByRole("button", { name: "Kirim" }));
    expect(
      await screen.findByText("Asisten gagal menjawab. Coba kirim lagi.")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Mulai baru" }));
    expect(screen.queryByText("Tagihan apa saja?")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Asisten gagal menjawab. Coba kirim lagi.")
    ).not.toBeInTheDocument();
  });
});
