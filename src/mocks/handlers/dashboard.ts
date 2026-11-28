import { buildDashboardMock } from "@/mocks/dashboard";
import { HttpResponse, delay, http } from "msw";
import { api, authError } from "@/mocks/handlers/shared";

/** Proposed: the dashboard (Laporan, later). */
export const dashboardHandlers = [
  // Proposed endpoint, not in the backend contract yet (see DashboardResponse).
  http.get(api("/dashboard"), async ({ request }) => {
    await delay(400);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    return HttpResponse.json({ data: buildDashboardMock() });
  }),
];
