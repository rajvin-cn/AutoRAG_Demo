"use client";

/**
 * Experiments Page -- client shell (F-16, Ch 30).
 *
 * Data source: apiClient.listExperiments() (real GET /experiments, Part E
 * rewiring 12-Jul-2026 -- also fixed two real bugs in that route: it returned
 * the internal run.id PK instead of the external run_id correlation ID, and
 * read a nonexistent `quality_score` column). usePipelines() supplies only
 * display metadata (name, version) per pipeline_id -- no more getScore fan-out.
 */

import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { apiClient } from "@/services/api-client";
import { usePipelines } from "@/hooks/use-pipelines";
import {
  fromExperimentApiRecord,
  computeExperimentSummary,
  buildMetricsChartData,
  deriveExperimentInsights,
} from "@/lib/experiments";
import type { ExperimentRecord } from "@/lib/experiments";
import type { ExperimentApiRecord } from "@/types";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { WorkflowPageShell } from "@/components/layout/WorkflowPageShell";
import { formatScorePercent } from "@/lib/score";
import { formatLatency } from "@/lib/format";
import { AIInsightsCard } from "@/components/shared/AIInsightsCard";
import { PipelineJourneyStepper } from "@/components/shared/PipelineJourneyStepper";
import { RuleBasedInsightsProvider } from "@/lib/ai-insights";

import { ExperimentsTable } from "./ExperimentsTable";
import { ComparisonView } from "./ComparisonView";
import { MetricsDashboard } from "./MetricsDashboard";
import { PromotionPanel } from "./PromotionPanel";

const MAX_EXPERIMENTS = 40;

export function ExperimentsPageClient() {
  const { pipelines, isLoading: pipelinesLoading, error, refetch } = usePipelines();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [apiRecords, setApiRecords] = useState<ExperimentApiRecord[]>([]);
  const [experimentsLoading, setExperimentsLoading] = useState(true);
  const [experimentsError, setExperimentsError] = useState<Error | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let mounted = true;
    setExperimentsLoading(true);
    apiClient
      .listExperiments({ limit: MAX_EXPERIMENTS })
      .then((res) => {
        if (!mounted) return;
        setApiRecords(res.experiments);
        setExperimentsError(null);
      })
      .catch((err: unknown) => {
        if (!mounted) return;
        setExperimentsError(err instanceof Error ? err : new Error("Failed to load experiments"));
      })
      .finally(() => {
        if (mounted) setExperimentsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [refreshToken]);

  const refetchAll = () => {
    refetch();
    setRefreshToken((n) => n + 1);
  };

  const records = useMemo<ExperimentRecord[]>(() => {
    const byPipelineId = new Map(pipelines.map((p) => [p.id, p]));
    return apiRecords.map((r) => fromExperimentApiRecord(r, byPipelineId.get(r.pipeline_id)));
  }, [apiRecords, pipelines]);

  const loading = pipelinesLoading || experimentsLoading;
  const summary = useMemo(() => computeExperimentSummary(records), [records]);
  const chartData = useMemo(() => buildMetricsChartData(records), [records]);
  const insightsProvider = useMemo(
    () => new RuleBasedInsightsProvider(deriveExperimentInsights(records, summary)),
    [records, summary],
  );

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

  // Right-panel "Experiment Summary" -- same real summary() the standalone
  // ExperimentSummaryCards row used to render below (direct product
  // review's hero redesign: "never duplicate content already shown below").
  const heroMetrics: WorkspaceHeroMetric[] = loading
    ? [{ label: "Total Experiments", value: "—" }]
    : [
        {
          label: "Total Experiments",
          value: summary.total,
          tooltip: "Number of recorded experiments — each a pipeline configuration, model, and retrieval setting that was evaluated.",
        },
        { label: "Active", value: summary.active, tooltip: "Experiments whose evaluation is still running." },
        { label: "Completed", value: summary.completed, tooltip: "Experiments that finished evaluation successfully." },
        {
          label: "Best Unified Score",
          value: formatScorePercent(summary.bestUnifiedScore),
          tooltip: "The highest overall quality score achieved across all experiments — combines retrieval and answer-generation metrics.",
        },
        {
          label: "Average Latency",
          value: summary.avgLatencyMs !== null ? formatLatency(summary.avgLatencyMs) : "Not measured",
          tooltip: "Average end-to-end response time across all experiments.",
        },
      ];

  return (
    <div className="space-y-6 p-6">
      <WorkspaceHero
        category="Evaluation"
        title="Experiments"
        description="Compare pipeline configurations and identify the best-performing version for production."
        snapshotTitle="Experiment Summary"
        metrics={heroMetrics}
      />

      <WorkflowPageShell
        purpose="Track evaluation runs across configurations, then promote the best-performing pipeline to production."
        benefits={[
          { label: "Compare configurations" },
          { label: "Benchmark quality and cost" },
          { label: "Identify the best version" },
        ]}
      >

      {!loading && summary.total > 0 && (
        <>
          <AIInsightsCard provider={insightsProvider} sources={["Experiments"]} />
          <PipelineJourneyStepper
            steps={[
              { label: "Evaluation", done: true },
              { label: "Diagnoser", done: true },
              { label: "Improver", done: true },
              { label: "Experiments", done: true, current: true },
              { label: "Compare Results", done: selectedIds.size === 2 },
              { label: "Approve & Deploy", done: false },
            ]}
          />
        </>
      )}

      <div className="flex justify-end">
        <button
          onClick={refetchAll}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-text-2 transition-colors motion-safe:duration-150 hover:bg-sidebar-2 disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Error banner */}
      {(error || experimentsError) && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600">
          {error?.message ?? experimentsError?.message}
        </div>
      )}

      {/* Experiment table */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2
            className="text-sm font-semibold text-foreground"
            title="Experiment: a recorded evaluation of a specific pipeline configuration, model, and retrieval settings. Experiments are compared to identify the best-performing pipeline before deployment."
          >
            All Experiments ⓘ
          </h2>
          {selectedIds.size > 0 && (
            <p className="text-xs text-text-3">
              {selectedIds.size}/2 selected for comparison
            </p>
          )}
        </div>
        <p className="mb-2 text-xs text-text-3">
          Select up to two experiments below to compare their metrics side by side.
        </p>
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
        <h2 className="mb-1 text-sm font-semibold text-foreground">Metrics Dashboard</h2>
        <p className="mb-4 text-xs text-text-3">
          Visual trends across all experiments — quality, latency, cost, and experiment volume by pipeline version.
        </p>
        <MetricsDashboard data={chartData} />
      </div>

      {/* Promotion queue */}
      <div>
        <h2 className="mb-1 text-sm font-semibold text-foreground">Promotion Queue</h2>
        <p className="mb-2 text-xs text-text-3">
          Select completed experiments above and promote the best-performing pipeline to production.
        </p>
        <PromotionPanel selected={selectedRecords} onPromote={handlePromote} />
      </div>
      </WorkflowPageShell>
    </div>
  );
}
