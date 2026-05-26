/**
 * Hook — fetch and manage pipeline list state.
 * TODO (Team 9): implement — wraps apiClient.listPipelines with SWR or React Query
 */

"use client";

import type { Pipeline } from "@/types";

export function usePipelines(orgId: string): {
  pipelines: Pipeline[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
} {
  // TODO: use SWR or React Query; poll every 5s when any pipeline is "running"
  throw new Error("Not implemented");
}
