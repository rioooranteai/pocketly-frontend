import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { AgentReportHistory } from "@/features/agent/components/agent-report-history";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { agentReportsMock, resetAgentMock } from "@/mocks/agent";
import { assistantReplyMock } from "@/mocks/assistant";
import { handlers } from "@/mocks/handlers";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

const server = setupServer(...handlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  resetAgentMock();
  useAuthStore.setState({ token: "mock-token", user: null });
});

function render() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>
      <AgentReportHistory />
    </QueryClientProvider>
  );
}

describe("AgentReportHistory", () => {
  it("keeps every report this cycle, read ones included, folded", async () => {
    const user = userEvent.setup();
    render();
    const items = await screen.findAllByRole("listitem");
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/Listrik PLN/)).toBeInTheDocument();
    expect(screen.queryByText("Yang berubah")).not.toBeInTheDocument();

    const first = screen.getAllByRole("button", { expanded: false })[0];
    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Yang berubah")).toBeInTheDocument();
  });
});

describe("re-planning from a conversation", () => {
  it("tells the user, then reports the new plan", () => {
    const before = agentReportsMock().filter((r) => !r.read).length;
    const answer = assistantReplyMock({
      messages: [
        { role: "user", text: "Sepatunya untuk turnamen minggu depan" },
      ],
    });
    expect(answer.text).toMatch(/kususun ulang/);
    const unread = agentReportsMock().filter((r) => !r.read);
    expect(unread).toHaveLength(before + 1);
    expect(unread[0].trigger.kind).toBe("conversation");
  });
});
