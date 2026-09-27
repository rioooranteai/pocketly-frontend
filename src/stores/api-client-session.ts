import type { ApiClientSession } from "@/lib/api-client";
import { endSession, useAuthStore } from "@/stores/auth";
import { useLocaleStore } from "@/stores/locale-store";

/** What apiClient needs from client state; wired in app/providers.tsx. */
export const apiClientSession: ApiClientSession = {
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: endSession,
  getLocale: () => useLocaleStore.getState().locale,
};
