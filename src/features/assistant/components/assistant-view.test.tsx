import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, within } from "@testing-library/react";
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
import { useAssistantStore } from "@/stores/assistant";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { resetAgentMock } from "@/mocks/agent";
import { resetConversationsMock } from "@/mocks/assistant/conversations";
import { resetMockDb } from "@/mocks/db";
import { handlers } from "@/mocks/handlers";
import { api, fail } from "@/mocks/handlers/shared";
import { resetPlanMock } from "@/mocks/plan";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

let params = new URLSearchParams();
vi.mock("next/navigation", () => ({ useSearchParams: () => params }));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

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
  resetConversationsMock();
  resetAgentMock();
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

  it("keeps past conversations, read-only, and asks them again today", async () => {
    const user = userEvent.setup();
    render();
    await user.click(screen.getByRole("button", { name: "Riwayat" }));
    const panel = await screen.findByRole("dialog", {
      name: "Riwayat percakapan",
    });
    await user.click(
      await within(panel).findByRole("button", {
        name: /Tagihan apa saja minggu ini\?/,
      })
    );

    // Read-only, with the day its numbers belong to.
    expect(
      await within(panel).findByText(/Listrik PLN Rp350\.000/)
    ).toBeInTheDocument();
    expect(
      within(panel).getByText(/Angka di percakapan ini mengikuti kondisi/)
    ).toBeInTheDocument();

    await user.click(
      within(panel).getByRole("button", {
        name: "Tanya lagi dengan data hari ini",
      })
    );
    expect(composer()).toHaveValue("Tagihan apa saja minggu ini?");
  });

  it("opens a conversation straight from a report's link", async () => {
    params = new URLSearchParams("conversation=conv-headphone");
    render();
    const panel = await screen.findByRole("dialog", {
      name: "Riwayat percakapan",
    });
    expect(
      await within(panel).findByRole("heading", {
        name: "Aman nggak beli headphone Rp450.000?",
      })
    ).toBeInTheDocument();
  });
});
