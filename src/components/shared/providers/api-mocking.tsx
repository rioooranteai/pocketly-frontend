"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "use-intl";

import { isApiMocking, MOCK_MODULES, unpluggedMocks } from "@/lib/env";

// Never in production builds, whatever the env var says.
const MOCKING_ENABLED = process.env.NODE_ENV === "development" && isApiMocking;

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
          createWorker(unpluggedMocks).start({
            // Anything without a dummy handler — an unplugged module —
            // goes on to the real backend.
            onUnhandledRequest: "bypass",
          })
        )
      : Promise.resolve();
  return globalThis.__pocketlyMockingStart;
}

/**
 * When mock mode is on, starts the MSW service worker before rendering
 * the app so the very first request already hits the dummy data, and
 * marks the screen so dummy data is never mistaken for real. The mocks
 * are dynamically imported, so they never load otherwise.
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

  return (
    <>
      {children}
      {MOCKING_ENABLED && <MockBadge />}
    </>
  );
}

/** Bottom-left pill: dummy data is on, and which modules are real. */
function MockBadge() {
  const t = useTranslations("dev");
  const dummy = MOCK_MODULES.length - unpluggedMocks.length;

  return (
    <p
      title={
        unpluggedMocks.length > 0
          ? t("mockBackend", { modules: unpluggedMocks.join(", ") })
          : undefined
      }
      className="fixed bottom-3 left-3 z-[60] rounded-full bg-btn-dark/85 px-3 py-1 text-xs font-medium text-white normal-case backdrop-blur-sm max-lg:bottom-24"
    >
      {t("mockBadge", { dummy, total: MOCK_MODULES.length })}
    </p>
  );
}
