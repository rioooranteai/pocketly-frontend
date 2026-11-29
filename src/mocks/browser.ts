import { setupWorker } from "msw/browser";

import { MOCK_MODULES, type MockModuleName } from "@/lib/env";
import { pluggedHandlers, resetMocks } from "@/mocks/handlers";

// Console helpers while reviewing:
// - `pocketlyMock.reset()` then reload: every module back to its seed.
// - `pocketlyMock.modules`: which modules are dummy, which go to the backend.
declare global {
  interface Window {
    pocketlyMock?: {
      reset: () => void;
      modules: { dummy: MockModuleName[]; backend: MockModuleName[] };
    };
  }
}

/**
 * The MSW worker with every module but the unplugged ones. Started with
 * `onUnhandledRequest: "bypass"`, so an unplugged module's requests go
 * on to the real backend.
 */
export function createWorker(unplugged: readonly MockModuleName[]) {
  window.pocketlyMock = {
    reset: resetMocks,
    modules: {
      dummy: MOCK_MODULES.filter((name) => !unplugged.includes(name)),
      backend: [...unplugged],
    },
  };
  return setupWorker(...pluggedHandlers(unplugged));
}
