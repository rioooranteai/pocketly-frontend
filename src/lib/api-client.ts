import { API_BASE_URL, API_TIMEOUT } from "@/lib/constants";
import { parseRetryAfter, toUserMessage } from "@/lib/api-errors";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/translator";
import type { ApiErrorBody } from "@/types/api";

export class ApiError extends Error {
  status: number;
  details?: unknown;
  /** The backend's raw `error` string, for matching specific failures. */
  serverMessage?: string;
  /** Seconds to wait before retrying, from a 429's `Retry-After`. */
  retryAfter?: number;

  constructor(
    status: number,
    message: string,
    details?: unknown,
    extra: { serverMessage?: string; retryAfter?: number } = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.serverMessage = extra.serverMessage;
    this.retryAfter = extra.retryAfter;
  }
}

/**
 * User-facing message for any thrown error: the backend's message for an
 * ApiError, otherwise the caller's fallback (unexpected/non-API errors).
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export interface RequestOptions {
  /** Lets TanStack Query cancel in-flight requests (unmount, key change). */
  signal?: AbortSignal;
  /** Overrides API_TIMEOUT for slow endpoints (ms). */
  timeoutMs?: number;
}

/**
 * Where apiClient gets the session from. `lib` sits below `stores`, so
 * the session is injected by the composition root (app/providers.tsx)
 * instead of being imported here.
 */
export interface ApiClientSession {
  getToken: () => string | null;
  /** Called on a 401 for an authenticated request (expired/invalid token). */
  onUnauthorized: () => void;
  /** Language for the error messages ApiError carries. */
  getLocale: () => Locale;
}

let session: ApiClientSession = {
  getToken: () => null,
  onUnauthorized: () => {},
  getLocale: () => DEFAULT_LOCALE,
};

export function configureApiClient(next: ApiClientSession) {
  session = next;
}

/**
 * HTTP client for the backend: attaches the auth token and turns
 * failures (HTTP errors, network, timeout) into ApiError.
 */
export const apiClient = {
  async request<T = unknown>(
    endpoint: string,
    { timeoutMs = API_TIMEOUT, ...options }: RequestInit & RequestOptions = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = new Headers(options.headers);

    // FormData needs the browser to set Content-Type (with its boundary).
    if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const token = session.getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    // One signal for both the timeout and the caller's own cancellation.
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    const callerSignal = options.signal;
    const abortFromCaller = () => controller.abort();
    if (callerSignal?.aborted) controller.abort();
    callerSignal?.addEventListener("abort", abortFromCaller, { once: true });

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      // DELETE answers 204 with no body.
      if (response.status === 204) return undefined as T;

      const contentType = response.headers.get("content-type");
      let data: unknown = null;

      // Unknown routes answer a plain-text 404, so check before parsing.
      if (contentType?.includes("application/json")) {
        data = await response.json();
      } else if (contentType?.includes("text")) {
        data = await response.text();
      } else {
        data = await response.blob();
      }

      if (!response.ok) {
        // Only an authenticated request means the session died; a 401
        // from /login is just wrong credentials.
        if (response.status === 401 && token) {
          session.onUnauthorized();
        }

        const serverMessage =
          typeof data === "object" && data !== null && "error" in data
            ? (data as ApiErrorBody).error
            : undefined;
        const retryAfter = parseRetryAfter(response.headers.get("Retry-After"));

        throw new ApiError(
          response.status,
          toUserMessage(
            response.status,
            serverMessage,
            retryAfter,
            session.getLocale()
          ),
          data,
          { serverMessage, retryAfter }
        );
      }

      // Transaction endpoints wrap the payload in {data} (plus a message on
      // writes); auth endpoints return it bare.
      if (
        typeof data === "object" &&
        data !== null &&
        "data" in data &&
        !Array.isArray(data)
      ) {
        return (data as { data: T }).data;
      }

      return data as T;
    } catch (error) {
      // Cancelled by the caller — rethrow as-is so TanStack Query treats
      // it as a cancellation, not a timeout.
      if (error instanceof ApiError || callerSignal?.aborted) {
        throw error;
      }

      // Our own timeout fired (the caller's abort was handled above).
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new ApiError(
          0,
          getTranslator(session.getLocale())("apiErrors.timeout", {
            seconds: timeoutMs / 1000,
          })
        );
      }

      // fetch() rejects with a TypeError only when the request never got a
      // response (offline, DNS, CORS). The message differs per browser —
      // "Failed to fetch", "NetworkError when attempting…", "Load failed" —
      // so match on the type, not the text.
      if (error instanceof TypeError) {
        throw new ApiError(
          0,
          getTranslator(session.getLocale())("apiErrors.network")
        );
      }

      throw error;
    } finally {
      clearTimeout(timeoutId);
      callerSignal?.removeEventListener("abort", abortFromCaller);
    }
  },

  get<T = unknown>(endpoint: string, { signal }: RequestOptions = {}) {
    return this.request<T>(endpoint, { method: "GET", signal });
  },

  post<T = unknown>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  put<T = unknown>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  delete<T = unknown>(endpoint: string) {
    return this.request<T>(endpoint, { method: "DELETE" });
  },

  /** Uploads a single file as multipart/form-data. */
  uploadFile<T = unknown>(
    endpoint: string,
    file: File,
    fieldName: string = "file",
    { timeoutMs }: RequestOptions = {}
  ) {
    const formData = new FormData();
    formData.append(fieldName, file);
    return this.request<T>(endpoint, {
      method: "POST",
      body: formData,
      timeoutMs,
    });
  },
};
