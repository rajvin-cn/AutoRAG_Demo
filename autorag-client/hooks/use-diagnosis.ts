/**
 * Hook — fetch the ScoreResult (incl. failure_taxonomy) for a pipeline's latest run.
 *
 * Mirrors hooks/use-deployment.ts: native fetch via apiClient, no SWR/React Query
 * dependency (CLAUDE.md §6). No polling — a completed run's score is immutable.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { apiClient } from "@/services/api-client";
import type { ScoreResult } from "@/types";

interface UseDiagnosisResult {
  score: ScoreResult | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useDiagnosis(runId: string | null): UseDiagnosisResult {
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
      setError(err instanceof Error ? err : new Error("Failed to analyze failure"));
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
