/**
 * Hook — fetch the ScoreResult (baseline metrics + failure_taxonomy) that the
 * Improver Workspace derives its proposed variant from.
 *
 * Thin clone of hooks/use-diagnosis.ts: native fetch via apiClient, no SWR/React
 * Query (CLAUDE.md §6). The Improver reads exactly the same real endpoint
 * (GET /score/{run_id}) because that is where the persisted failure_taxonomy and
 * baseline unified_score / latency live — there is no /improver/* endpoint.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { apiClient } from "@/services/api-client";
import type { ScoreResult } from "@/types";

interface UseImprovementResult {
  score: ScoreResult | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useImprovement(runId: string | null): UseImprovementResult {
  const [score, setScore] = useState<ScoreResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const mountedRef = useRef(true);

  const load = useCallback(async () => {
    if (!runId) {
      setScore(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const result = await apiClient.getScore(runId);
      if (!mountedRef.current) return;
      setScore(result);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err instanceof Error ? err : new Error("Failed to load pipeline metrics"));
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [runId]);

  useEffect(() => {
    mountedRef.current = true;
    void load();
    return () => {
      mountedRef.current = false;
    };
  }, [load]);

  const refetch = useCallback(() => {
    void load();
  }, [load]);

  return { score, isLoading, error, refetch };
}
