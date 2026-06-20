/**
 * Hook — fetch + poll the pipeline list, enriched with each pipeline's latest run.
 *
 * Why enrichment: the frozen GET /pipelines payload carries no score and no name,
 * so we fan out to GET /pipelines/{id} for `latest_run` and resolve display names
 * from GET /projects (interim approach — Dev Notes "Open Question", Team 10).
 *
 * Polling (AC #6): 5s while any run is `running`, otherwise 30s. Native fetch via
 * apiClient + setInterval — no SWR/React Query dependency (CLAUDE.md §6).
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { apiClient } from "@/services/api-client";
import type { PipelineWithRun, Project } from "@/types";

const FAST_POLL_MS = 5_000;
const SLOW_POLL_MS = 30_000;

interface UsePipelinesOptions {
  projectId?: string;
}

interface UsePipelinesResult {
  pipelines: PipelineWithRun[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

function anyRunning(pipelines: PipelineWithRun[]): boolean {
  return pipelines.some((p) => p.latest_run?.status === "running");
}

export function usePipelines(options: UsePipelinesOptions = {}): UsePipelinesResult {
  const { projectId } = options;
  const [pipelines, setPipelines] = useState<PipelineWithRun[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Guard against state updates after unmount.
  const mountedRef = useRef(true);

  const load = useCallback(async () => {
    try {
      const [list, projects] = await Promise.all([
        apiClient.listPipelines(projectId),
        apiClient.listProjects().catch((): Project[] => []),
      ]);
      const projectNames = new Map(projects.map((p) => [p.id, p.name]));

      const enriched = await Promise.all(
        list.map(async (pipeline): Promise<PipelineWithRun> => {
          const detail = await apiClient.getPipeline(pipeline.id).catch(() => null);
          return {
            ...pipeline,
            name: pipeline.name ?? projectNames.get(pipeline.project_id),
            latest_run: detail?.latest_run ?? null,
          };
        }),
      );

      if (!mountedRef.current) return;
      setPipelines(enriched);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err instanceof Error ? err : new Error("Failed to load pipelines"));
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [projectId]);

  // Initial + reactive load. setState fires only after the awaits inside load()
  // (asynchronously) — the "subscribe to an external system" pattern, not a
  // synchronous cascading render.
  useEffect(() => {
    mountedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    return () => {
      mountedRef.current = false;
    };
  }, [load]);

  // Adaptive polling: cadence depends on whether any run is in flight.
  useEffect(() => {
    const intervalMs = anyRunning(pipelines) ? FAST_POLL_MS : SLOW_POLL_MS;
    const id = setInterval(() => void load(), intervalMs);
    return () => clearInterval(id);
  }, [load, pipelines]);

  const refetch = useCallback(() => {
    void load();
  }, [load]);

  return { pipelines, isLoading, error, refetch };
}
