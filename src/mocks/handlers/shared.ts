import { API_BASE_URL } from "@/lib/constants";
import { HttpResponse } from "msw";
import type { FinancialStatus } from "@/types/api";

/** Helpers every dummy handler uses: URLs, errors, auth, the preview. */
export const api = (path: string) => `${API_BASE_URL}${path}`;

export const fail = (status: number, error: string, init: ResponseInit = {}) =>
  HttpResponse.json({ error }, { ...init, status });

/** 401 exactly as the backend's auth middleware words it. */
export function authError(request: Request) {
  const header = request.headers.get("Authorization");
  if (!header) return fail(401, "missing authorization header");
  if (!/^bearer \S+$/i.test(header)) {
    return fail(
      401,
      "authorization header must be in the format: Bearer <token>"
    );
  }
  return null;
}

/**
 * Dummy mode only: `?status=safe|warning|stop` previews a state, so every
 * screen can be reviewed in all three. The real backend decides itself.
 */
export function previewStatus(request: Request): FinancialStatus {
  const requested = new URL(request.url).searchParams.get("status");
  return requested === "warning" || requested === "stop" ? requested : "safe";
}
