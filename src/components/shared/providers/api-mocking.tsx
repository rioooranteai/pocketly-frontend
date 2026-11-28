"use client";

import { useEffect, useState } from "react";

import { env, isApiMocking } from "@/lib/env";

// Never in production builds, whatever the env var says.
const MOCKING_ENABLED = process.env.NODE_ENV === "development" && isApiMocking;

/** "data" mode: real sign-in, dummy everything else. */
const REAL_AUTH = env.NEXT_PUBLIC_API_MOCKING === "data";

declare global {
  var __pocketlyMockingStart: Promise<unknown> | undefined;
}

/**
 * MSW throws if `worker.start()` runs while it's already active, and in
 * dev React Strict Mode runs effects twice while Fast Refresh re-evaluates
 * this module — so the start promise lives on `globalThis`, once per page.
 */
function startMocking() {
  globalThis.__pocketlyMockingStart ??=
    // Written out here, not through MOCKING_ENABLED, so the bundler can
    // see the branch is dead in production and leave the mocks out of
    // the build entirely.
    process.env.NODE_ENV === "development"
      ? import("@/mocks/browser").then(({ createWorker }) =>
          createWorker({ includeAuth: !REAL_AUTH }).start({
            // Anything without a dummy handler — sign-in in "data" mode —
            // goes on to the real backend.
            onUnhandledRequest: "bypass",
          })
        )
      : Promise.resolve();
  return globalThis.__pocketlyMockingStart;
}

/**
 * When mock mode is on, starts the MSW service worker before rendering
 * the app so the very first request already hits the dummy data. The
 * mocks are dynamically imported, so they never load otherwise.
 */
export function ApiMocking({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!MOCKING_ENABLED);

  useEffect(() => {
    if (!MOCKING_ENABLED) return;
    let active = true;
    startMocking().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!ready) return null;

  return <>{children}</>;
}
