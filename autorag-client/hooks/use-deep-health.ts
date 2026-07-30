/**
 * Hook — poll GET /api/v1/health for the System Health Dashboard's per-service
 * status table (database, redis, prometheus, grafana, mlflow). Separate from
 * use-system-health.ts (which drives the header dot + latency/uptime strip off
 * the shallow GET /health) because this hits a different endpoint whose value
 * is the per-dependency `checks`/`optional_checks` breakdown, not round-trip
 * timing. Native fetch/setInterval, matching this codebase's existing polling
 * hooks (see use-pipelines.ts) rather than introducing React Query for one hook.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { apiClient } from "@/services/api-client";
import type { DeepHealth } from "@/types";

const POLL_MS = 15_000;

export interface DeepHealthState {
  deepHealth: DeepHealth | null;
  isLoading: boolean;
  lastCheckedAt: number | null;
  refresh: () => void;
}

export function useDeepHealth(): DeepHealthState {
  const [deepHealth, setDeepHealth] = useState<DeepHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);
  const mountedRef = useRef(true);

  const probe = useCallback(async () => {
    try {
      const result = await apiClient.getDeepHealth();
      if (!mountedRef.current) return;
      setDeepHealth(result);
    } catch {
      if (!mountedRef.current) return;
      setDeepHealth(null);
    }
    setLastCheckedAt(Date.now());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void probe();
    const id = setInterval(() => void probe(), POLL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [probe]);

  const refresh = useCallback(() => {
    void probe();
  }, [probe]);

  return { deepHealth, isLoading, lastCheckedAt, refresh };
}
