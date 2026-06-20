/**
 * Hook — poll the backend /health endpoint for the Header connectivity dot.
 * /health is NON-enveloped ({ status: "ok", service }), so it goes through the
 * dedicated apiClient.checkHealth raw request. Polls every 30s; fails closed
 * (healthy=false) on any network/parse error.
 */

"use client";

import { useEffect, useRef, useState } from "react";

import { apiClient } from "@/services/api-client";

const HEALTH_POLL_MS = 30_000;

interface UseHealthResult {
  healthy: boolean;
  service: string | null;
}

export function useHealth(): UseHealthResult {
  const [healthy, setHealthy] = useState(false);
  const [service, setService] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const check = async () => {
      try {
        const res = await apiClient.checkHealth();
        if (!mountedRef.current) return;
        setHealthy(res.status === "ok");
        setService(res.service ?? null);
      } catch {
        if (!mountedRef.current) return;
        setHealthy(false);
      }
    };

    void check();
    const id = setInterval(() => void check(), HEALTH_POLL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, []);

  return { healthy, service };
}
