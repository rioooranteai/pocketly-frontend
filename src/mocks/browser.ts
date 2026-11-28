import { setupWorker } from "msw/browser";

import { resetAgentMock } from "@/mocks/agent";
import { resetMockDb } from "@/mocks/db";
import { dataHandlers, handlers } from "@/mocks/handlers";

/**
 * The MSW worker. `includeAuth: false` ("data" mode) leaves sign-in and
 * sign-up out, so with `onUnhandledRequest: "bypass"` they go to the
 * real backend while every other request gets dummy data.
 */
export function createWorker({ includeAuth }: { includeAuth: boolean }) {
  return setupWorker(...(includeAuth ? handlers : dataHandlers));
}

// Console helper while reviewing: `pocketlyMock.reset()` then reload.
declare global {
  interface Window {
    pocketlyMock?: { reset: () => void };
  }
}
window.pocketlyMock = {
  reset: () => {
    resetMockDb();
    resetAgentMock();
  },
};
