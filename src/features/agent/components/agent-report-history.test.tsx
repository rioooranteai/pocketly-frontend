import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, within } from "@testing-library/react";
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
  it("shows every report this cycle in full, grouped by day", async () => {
    render();
    const reports = await screen.findAllByRole("article");
    expect(reports.length).toBeGreaterThanOrEqual(3);
    // Each one whole: what set it off, the reason, every change.
    expect(screen.getByText(/Listrik PLN/)).toBeInTheDocument();
    expect(screen.getAllByText("Yang kuubah")).toHaveLength(reports.length);
    // Days head their reports (the mock spans more than one day).
    expect(
      screen.getAllByRole("heading", { level: 2 }).length
    ).toBeGreaterThanOrEqual(2);
  });

  it("marks the unread and takes any report to Asisten", async () => {
    render();
    const reports = await screen.findAllByRole("article");
    const unread = agentReportsMock().filter((r) => !r.read).length;
    expect(screen.queryAllByText("Baru")).toHaveLength(unread);
    // Each link names its own report, so Asisten knows which one.
    for (const report of reports) {
      const href = within(report)
        .getByRole("link", { name: "Bahas dengan Asisten" })
        .getAttribute("href")!;
      const url = new URL(href, "http://localhost");
      expect(url.pathname).toBe("/chatbot");
      expect(url.searchParams.get("intent")).toBe("report");
      // The article is labelled by its trigger line, the one named.
      expect(report).toHaveAccessibleName(
        expect.stringContaining(url.searchParams.get("about")!)
      );
    }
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
