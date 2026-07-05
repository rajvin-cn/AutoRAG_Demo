"use client";

/**
 * Observer Dashboard — client container (Chapter 27).
 *
 * No /api/v1/observer/* backend exists, so production telemetry is aggregated
 * from each pipeline's latest evaluation run: usePipelines() for the fleet +
 * latest_run ids, then a bounded getScore fan-out for latency/cost/tokens/
 * failures. KPIs, alerts, and recommendations are derived purely (lib/observer).
 * Drift detection (§27.13) and the live per-query stream (§27.8) are omitted —
 * no historical baseline and no query-log endpoint (documented, not faked).
 */

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/services/api-client";
import { usePipelines } from "@/hooks/use-pipelines";
import {
  buildChartData,
  computeObserverKPIs,
  deriveAlerts,
  deriveRecommendations,
  type PipelineTelemetry,
} from "@/lib/observer";
import { ObserverKPIGrid } from "./ObserverKPIGrid";
import { ObserverCharts } from "./ObserverCharts";
import { PipelineMonitorTable } from "./PipelineMonitorTable";
import { AlertCenter } from "./AlertCenter";
import { RecommendationPanel } from "./RecommendationPanel";

/** Cap the getScore fan-out so a large fleet doesn't fire unbounded requests (§27.24). */
const MAX_MONITORED = 40;

export function ObserverDashboardClient() {
  const { pipelines, isLoading: pipelinesLoading, error, refetch } = usePipelines();

  const monitored = useMemo(() => pipelines.slice(0, MAX_MONITORED), [pipelines]);
  const runIds = useMemo(
    () => monitored.map((p) => p.latest_run?.id).filter((id): id is string => Boolean(id)),
    [monitored],
  );

  const { data: scores = [], isLoading: scoresLoading } = useQuery({
    queryKey: ["observer-scores", runIds],
    queryFn: () => Promise.all(runIds.map((id) => apiClient.getScore(id))),
    enabled: runIds.length > 0,
  });

  const telemetry = useMemo<PipelineTelemetry[]>(() => {
    const byRun = new Map(scores.map((s) => [s.run_id, s]));
    return monitored.map((pipeline) => ({
      pipeline,
      score: pipeline.latest_run ? byRun.get(pipeline.latest_run.id) ?? null : null,
    }));
  }, [monitored, scores]);

  const kpis = useMemo(() => computeObserverKPIs(telemetry), [telemetry]);
  const alerts = useMemo(() => deriveAlerts(telemetry), [telemetry]);
  const recommendations = useMemo(() => deriveRecommendations(telemetry), [telemetry]);
  const chartData = useMemo(() => buildChartData(telemetry), [telemetry]);

  const isLoading = pipelinesLoading || (runIds.length > 0 && scoresLoading);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-50">Observer Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">
          Production quality, latency, and cost across monitored pipelines — the first stage of the
          autonomous improvement loop. Observe only; never modifies pipelines.
        </p>
      </header>

      {error ? (
        <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/5 p-6 text-sm text-red-300">
          Unable to load pipelines: {error.message}
          <button
            type="button"
            onClick={refetch}
            className="ml-3 rounded-md bg-bg-input px-3 py-1 text-xs font-medium text-slate-200 hover:bg-line"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <ObserverKPIGrid kpis={kpis} />

          <ObserverCharts data={chartData} />

          <section aria-labelledby="obs-monitor">
            <h2 id="obs-monitor" className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Monitored Pipelines
            </h2>
            <PipelineMonitorTable telemetry={telemetry} isLoading={isLoading} />
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <AlertCenter alerts={alerts} />
            <RecommendationPanel recommendations={recommendations} />
          </div>
        </>
      )}
    </div>
  );
}
