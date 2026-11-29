import type { RequestHandler } from "msw";

import { MOCK_MODULES, type MockModuleName } from "@/lib/env";
import { resetAgentMock } from "@/mocks/agent";
import { resetConversationsMock } from "@/mocks/assistant/conversations";
import { resetBalanceMock } from "@/mocks/balance";
import { resetBillsMock } from "@/mocks/bills";
import { resetMockDb } from "@/mocks/db";
import { agentHandlers } from "@/mocks/handlers/agent";
import { assistantHandlers } from "@/mocks/handlers/assistant";
import { authHandlers } from "@/mocks/handlers/auth";
import { billsHandlers } from "@/mocks/handlers/bills";
import { homeHandlers } from "@/mocks/handlers/home";
import { planHandlers } from "@/mocks/handlers/plan";
import { transactionsHandlers } from "@/mocks/handlers/transactions";
import { resetPlanMock } from "@/mocks/plan";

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

/** One backend area's dummy endpoints, and how to put its data back. */
export interface MockModule {
  handlers: RequestHandler[];
  /** Back to the seed data; for modules that keep what the user changed. */
  reset?: () => void;
}

/**
 * Every module, plugged in by default. To hand an area to the real
 * backend, unplug it with NEXT_PUBLIC_API_MOCKS_OFF; once the backend
 * serves it for good, delete its entry here and its files, and let the
 * type checker point at what is left.
 *
 * Modules share one dummy world: Beranda, Rencana and Asisten read the
 * dummy transactions, so unplugging `transactions` alone leaves them on
 * the seed data.
 */
export const MOCK_REGISTRY: Record<MockModuleName, MockModule> = {
  auth: { handlers: authHandlers },
  transactions: { handlers: transactionsHandlers, reset: resetMockDb },
  home: { handlers: homeHandlers, reset: resetBalanceMock },
  plan: { handlers: planHandlers, reset: resetPlanMock },
  bills: { handlers: billsHandlers, reset: resetBillsMock },
  assistant: { handlers: assistantHandlers, reset: resetConversationsMock },
  agent: { handlers: agentHandlers, reset: resetAgentMock },
};

/** The handlers of every module except the unplugged ones. */
export function pluggedHandlers(
  unplugged: readonly MockModuleName[] = []
): RequestHandler[] {
  return MOCK_MODULES.filter((name) => !unplugged.includes(name)).flatMap(
    (name) => MOCK_REGISTRY[name].handlers
  );
}

/** Every module back to its seed data. */
export function resetMocks() {
  for (const name of MOCK_MODULES) MOCK_REGISTRY[name].reset?.();
}

export { authHandlers };

/** Every dummy endpoint — the tests use them all. */
export const handlers = pluggedHandlers();
