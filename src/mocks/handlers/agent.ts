import { agentReportsMock, markAgentReportsReadMock } from "@/mocks/agent";
import { HttpResponse, delay, http } from "msw";
import type { MarkAgentReportsReadRequest } from "@/types/api";
import { api, authError, fail } from "@/mocks/handlers/shared";

/** Proposed (see AgentReport): the agent's reports, and marking them read. */
export const agentHandlers = [
  http.get(api("/agent/reports"), async ({ request }) => {
    await delay(300);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    return HttpResponse.json({ data: { reports: agentReportsMock() } });
  }),

  http.post(api("/agent/reports/read"), async ({ request }) => {
    await delay(200);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as MarkAgentReportsReadRequest;
    if (!Array.isArray(body.ids)) return fail(400, "ids must be an array");
    markAgentReportsReadMock(body.ids);
    return new HttpResponse(null, { status: 204 });
  }),
];
