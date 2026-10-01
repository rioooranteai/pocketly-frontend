"use client";

import { useEffect, useState } from "react";
import { FlaskConical } from "lucide-react";
import { useTranslations } from "use-intl";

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
  globalThis.__pocketlyMockingStart ??= import("@/mocks/browser").then(
    ({ createWorker }) =>
      createWorker({ includeAuth: !REAL_AUTH }).start({
        // Anything without a dummy handler — sign-in in "data" mode —
        // goes on to the real backend.
        onUnhandledRequest: "bypass",
      })
  );
  return globalThis.__pocketlyMockingStart;
}

/**
 * When mock mode is on, starts the MSW service worker before rendering
 * the app so the very first request already hits the dummy data. The
 * mocks are dynamically imported, so they never load otherwise.
 */
export function ApiMocking({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!MOCKING_ENABLED);
  const t = useTranslations("status");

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

  return (
    <>
      {children}
      {MOCKING_ENABLED && (
        <div
          role="status"
          className="pointer-events-none fixed bottom-3 left-1/2 z-[60] -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background shadow-lg"
        >
          <FlaskConical size={13} aria-hidden="true" />
          {t(REAL_AUTH ? "mockModeData" : "mockMode")}
        </div>
      )}
    </>
  );
}
