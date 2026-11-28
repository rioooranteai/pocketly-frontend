import { authHandlers } from "@/mocks/handlers/auth";
import { transactionsHandlers } from "@/mocks/handlers/transactions";
import { dashboardHandlers } from "@/mocks/handlers/dashboard";
import { homeHandlers } from "@/mocks/handlers/home";
import { planHandlers } from "@/mocks/handlers/plan";
import { billsHandlers } from "@/mocks/handlers/bills";
import { assistantHandlers } from "@/mocks/handlers/assistant";
import { agentHandlers } from "@/mocks/handlers/agent";

/**
 * Dummy API mirroring the backend's docs/api-contract.md: same URLs,
 * envelopes, status codes and (English) error strings.
 *
 * Triggers for the failure paths:
 * - login with password "salah"            → 401 invalid email or password
 * - register an email starting "sudah@"    → 409 email already registered
 * - scan a file named "...gagal..."        → 422 receipt unreadable
 * - scan a file named "...limit..."        → 429 with Retry-After
 */

export { authHandlers };

/** Everything but sign-in: transactions, Beranda, Rencana, Asisten, … */
export const dataHandlers = [
  ...transactionsHandlers,
  ...dashboardHandlers,
  ...homeHandlers,
  ...planHandlers,
  ...billsHandlers,
  ...assistantHandlers,
  ...agentHandlers,
];

/** Every dummy endpoint — the "enabled" mode and the tests. */
export const handlers = [...authHandlers, ...dataHandlers];
