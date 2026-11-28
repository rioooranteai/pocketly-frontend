import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { agentApi } from "@/features/agent/api";
import { agentKeys } from "@/features/agent/query-keys";
import type { AgentReportsResponse } from "@/types/api";

/** This cycle's agent reports, newest first, read and unread. */
export function useAgentReports() {
  return useQuery({
    queryKey: agentKeys.reports(),
    queryFn: ({ signal }) => agentApi.list(signal),
    select: (data) => data.reports,
  });
}

/**
 * Marks reports read. It shows as read right away, so the next unread one
 * (if any) opens without waiting for the server.
 */
export function useMarkAgentReportsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => agentApi.markRead({ ids }),
    onMutate: (ids) => {
      queryClient.setQueryData<AgentReportsResponse>(
        agentKeys.reports(),
        (current) =>
          current && {
            reports: current.reports.map((report) =>
              ids.includes(report.id) ? { ...report, read: true } : report
            ),
          }
      );
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: agentKeys.reports() }),
  });
}
