"use client";

import React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { configureApiClient } from "@/lib/api-client";
import { getQueryClient } from "@/lib/query-client";
import { apiClientSession } from "@/stores/api-client-session";
import { ApiMocking } from "@/components/shared/providers/api-mocking";
import { I18nProvider } from "@/components/shared/providers/i18n-provider";

// Composition root: gives apiClient the auth session (token + 401 handling).
configureApiClient(apiClientSession);

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <ApiMocking>{children}</ApiMocking>
        <Toaster position="top-center" richColors closeButton />
      </I18nProvider>
    </QueryClientProvider>
  );
}
