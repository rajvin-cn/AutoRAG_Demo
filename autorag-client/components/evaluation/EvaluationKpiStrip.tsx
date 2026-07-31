"use client";

import { useEffect, useState } from "react";

import { apiClient } from "@/services/api-client";
import { formatScore, isHardBlock, scoreBand } from "@/lib/score";
import type { WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import type { PipelineDetail, ScoreResult } from "@/types";

/**
 * Real evaluation KPIs for the given pipeline (25-Jul-2026, per external
 * review: "the top of the Evaluation page feels empty"; 31-Jul-2026: lifted
 * out of a standalone StatCard strip into this hook so the WorkspaceHero's
 * "Evaluation Snapshot" panel and any other consumer share one real-data
 * source instead of duplicating the fetch). GET /pipelines/{id} for the
 * latest run's unified_score/faithfulness, GET /score/{run_id} for
 * recall/latency_p95_ms, GET /evaluation/batch-runs for a real count. No
 * fabricated numbers, no illustrative placeholders.
 */
export function useEvaluationKpiMetrics(pipelineId: string): { metrics: WorkspaceHeroMetric[]; loading: boolean } {
  const [detail, setDetail] = useState<PipelineDetail | null>(null);
  const [score, setScore] = useState<ScoreResult | null>(null);
  const [batchCount, setBatchCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pipelineId) {
      setDetail(null);
      setScore(null);
      setBatchCount(null);
      setLoading(false);
      return;
    }
    let mounted = true;
    setLoading(true);

    (async () => {
      try {
        const [d, runs] = await Promise.all([
          apiClient.getPipeline(pipelineId),
          apiClient.listBatchRuns({ pipelineId, status: undefined }),
        ]);
        if (!mounted) return;
        setDetail(d);
        setBatchCount(runs.length);
        setScore(d.latest_run ? await apiClient.getScore(d.latest_run.id).catch(() => null) : null);
      } catch {
        if (mounted) {
          setDetail(null);
          setBatchCount(null);
          setScore(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [pipelineId]);

  const unifiedScore = detail?.latest_run?.unified_score ?? null;
  const faithfulness = detail?.latest_run?.faithfulness_score ?? null;
  const latencyLabel = score?.latency_p95_ms != null ? `${(score.latency_p95_ms / 1000).toFixed(1)}s` : "—";

  let gateLabel = "—";
  if (!loading && unifiedScore !== null) {
    if (isHardBlock(faithfulness)) {
      gateLabel = "BLOCKED";
    } else {
      const band = scoreBand(unifiedScore);
      gateLabel = band === "deploy" ? "PASS" : band === "hitl" ? "HITL" : "BLOCKED";
    }
  }

  const v = (val: string | number) => (loading ? "—" : val);

  return {
    loading,
    metrics: [
      { label: "Unified Score", value: v(formatScore(unifiedScore)) },
      { label: "Faithfulness", value: v(formatScore(faithfulness)) },
      { label: "Recall", value: v(formatScore(score?.recall ?? null)) },
      { label: "Latency (p95)", value: v(latencyLabel) },
      { label: "Batch Runs", value: v(batchCount ?? "—") },
      { label: "Deployment Gate", value: v(gateLabel) },
    ],
  };
}
