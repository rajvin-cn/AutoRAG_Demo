"use client";

/**
 * Experiments Page -- client shell (F-16, Ch 30).
 *
 * Data source: usePipelines() (PipelineWithRun[]) + TanStack Query getScore
 * fan-out -- identical pattern to ObserverDashboardClient (F-21).
 * No /api/v1/experiments/* backend exists; each pipeline evaluation run IS
 * an experiment record. Chapter 30 -- Frontend Engineering Handbook v2.0.
 */

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FlaskConical, RefreshCw } from "lucide-react";

import { apiClient } from "@/services/api-client";
import { usePipelines } from "@/hooks/use-pipelines";
import {
  toExperimentRecord,
  computeExperimentSummary,
  buildMetricsChartData,
} from "@/lib/experiments";
import type { ExperimentRecord } from "@/lib/experiments";

import { ExperimentSummaryCards } from "./ExperimentSummaryCards";
import { ExperimentsTable } from "./ExperimentsTable";
import { ComparisonView } from "./ComparisonView";
import { MetricsDashboard } from "./MetricsDashboard";
import { PromotionPanel } from "./PromotionPanel";

const MAX_EXPERIMENTS = 40;

export function ExperimentsPageClient() {
  const { pipelines, isLoading: pipelinesLoading, error, refetch } = usePipelines();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Only fan out getScore for pipelines that have a completed run.
  const monitored = useMemo(() => pipelines.slice(0, MAX_EXPERIMENTS), [pipelines]);
  const runIds = useMemo(
    () =>
      monitored
        .map((p) => p.latest_run?.id)
        .filter((id): id is string => Boolean(id)),
    [monitored],
  );

  const { data: scores = [], isLoading: scoresLoading } = useQuery({
    queryKey: ["experiment-scores", runIds],
    queryFn: () =>
      Promise.all(
        runIds.map((id) =>
          apiClient.getScore(id).catch(() => null),
        ),
      ),
    enabled: runIds.length > 0,
  });

  const records = useMemo<ExperimentRecord[]>(() => {
    const byRun = new Map(
      scores
        .filter(Boolean)
        .map((s) => [s!.run_id, s!]),
    );
    return monitored.map((pipeline) => {
      const score = pipeline.latest_run
        ? (byRun.get(pipeline.latest_run.id) ?? null)
        : null;
      return toExperimentRecord(pipeline, score);
    });
  }, [monitored, scores]);

  const loading = pipelinesLoading || scoresLoading;
  const summary = useMemo(() => computeExperimentSummary(records), [records]);
  const chartData = useMemo(() => buildMetricsChartData(records), [records]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= 2) {
          const [first] = next;
          next.delete(first);
        }
        next.add(id);
      }
      return next;
    });
  };

  const handlePromote = async (id: string) => {
    const rec = records.find((r) => r.id === id);
    if (rec) await apiClient.promote(rec.pipelineId);
  };

  const selectedRecords = records.filter((r) => selectedIds.has(r.id));
  const [compA, compB] = selectedRecords;

  return (
    <div className="space-y-6 p-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FlaskConical className="h-6 w-6 text-orange-500" />
          <div>
            <h1 className="text-xl font-semibold text-neutral-100">Experiments</h1>
            <p className="text-xs text-neutral-500">
              Track, compare, and promote pipeline evaluation runs &middot; Ch 30
            </p>
          </div>
        </div>
        <button
          onClick={refetch}
          disabled={loading}
          className="flex items-center gap-1.5 rounded border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:border-neutral-500 disabled:opacity-40 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="rounded-lg border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400">
          {error.message}
        </div>
      )}

      {/* Summary cards */}
      <ExperimentSummaryCards summary={summary} loading={loading} />

      {/* Experiment table */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-300">All Experiments</h2>
          {selectedIds.size > 0 && (
            <p className="text-xs text-neutral-500">
              {selectedIds.size}/2 selected for comparison
            </p>
          )}
        </div>
        <ExperimentsTable
          records={records}
          selectedIds={selectedIds}
          onToggle={toggleSelect}
        />
      </div>

      {/* Comparison view -- only when 2 selected */}
      {compA && compB && <ComparisonView a={compA} b={compB} />}

      {/* Metrics dashboard */}
      <div>
        <h2 className="mb-4 text-sm font-semibold text-neutral-300">Metrics Dashboard</h2>
        <MetricsDashboard data={chartData} />
      </div>

      {/* Promotion queue */}
      <div>
        <h2 className="mb-2 text-sm font-semibold text-neutral-300">Promotion Queue</h2>
        <PromotionPanel selected={selectedRecords} onPromote={handlePromote} />
      </div>
    </div>
  );
}
