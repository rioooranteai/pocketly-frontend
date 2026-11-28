import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiClient, configureApiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-errors";
import { getQueryClient } from "@/lib/query-client";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

configureApiClient(apiClientSession);

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function catchApiError(promise: Promise<unknown>) {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  useAuthStore.setState({ token: "token-123", user: null });
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("apiClient", () => {
  it("sends the bearer token and unwraps the {data} envelope", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: { id: "1" } }));

    await expect(apiClient.get("/x")).resolves.toEqual({ id: "1" });
    // Feature APIs pass only the path; the versioned prefix is added here.
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8080/api/v1/x");
    const headers = new Headers(fetchMock.mock.calls[0][1]?.headers);
    expect(headers.get("Authorization")).toBe("Bearer token-123");
  });

  it("uses the backend's error message for failed responses", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: "Tidak valid" }, 400));

    const error = await catchApiError(apiClient.get("/x"));
    expect(error.status).toBe(400);
    expect(error.message).toBe("Tidak valid");
  });

  it("translates known backend errors and keeps the raw message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: "Transaction not found" }, 404)
    );

    const error = await catchApiError(apiClient.get("/x"));
    expect(error.message).toMatch(/Transaksi tidak ditemukan/);
    expect(error.serverMessage).toBe("Transaction not found");
  });

  it("reads Retry-After on a 429", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: "too many requests" }), {
        status: 429,
        headers: { "Content-Type": "application/json", "Retry-After": "42" },
      })
    );

    const error = await catchApiError(apiClient.get("/x"));
    expect(error.retryAfter).toBe(42);
    expect(error.message).toMatch(/42 detik/);
  });

  it("returns undefined for a 204 without a body", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(apiClient.delete("/x")).resolves.toBeUndefined();
  });

  it("handles the plain-text 404 of an unknown route", async () => {
    fetchMock.mockResolvedValue(
      new Response("404 page not found", {
        status: 404,
        headers: { "Content-Type": "text/plain" },
      })
    );

    const error = await catchApiError(apiClient.get("/nope"));
    expect(error.status).toBe(404);
    expect(error.serverMessage).toBeUndefined();
  });

  it.each([
    ["Chrome", "Failed to fetch"],
    ["Firefox", "NetworkError when attempting to fetch resource."],
    ["Safari", "Load failed"],
  ])("recognises a %s network failure", async (_browser, message) => {
    fetchMock.mockRejectedValue(new TypeError(message));

    const error = await catchApiError(apiClient.get("/x"));
    expect(error.status).toBe(0);
    expect(error.message).toMatch(/Tidak dapat terhubung ke server/);
  });

  it("turns its own timeout into a readable error", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError"))
          );
        })
    );

    const pending = catchApiError(apiClient.request("/x", { timeoutMs: 5000 }));
    await vi.advanceTimersByTimeAsync(5000);

    const error = await pending;
    expect(error.status).toBe(0);
    expect(error.message).toMatch(/lebih dari 5 detik/);
  });

  it("rethrows a caller cancellation untouched", async () => {
    const controller = new AbortController();
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError"))
          );
        })
    );

    const pending = apiClient.get("/x", { signal: controller.signal });
    controller.abort();

    await expect(pending).rejects.toBeInstanceOf(DOMException);
  });

  it("clears the session and cache on a 401 with a token", async () => {
    const queryClient = getQueryClient();
    queryClient.setQueryData(["secret"], "data");
    fetchMock.mockResolvedValue(jsonResponse({ error: "Expired" }, 401));

    await catchApiError(apiClient.get("/x"));

    expect(useAuthStore.getState().token).toBeNull();
    expect(queryClient.getQueryData(["secret"])).toBeUndefined();
  });

  it("keeps the session on a 401 without a token (wrong password)", async () => {
    useAuthStore.setState({ token: null });
    const clearAuth = vi.spyOn(useAuthStore.getState(), "clearAuth");
    fetchMock.mockResolvedValue(jsonResponse({ error: "Salah" }, 401));

    await catchApiError(apiClient.post("/login", {}));

    expect(clearAuth).not.toHaveBeenCalled();
  });
});
