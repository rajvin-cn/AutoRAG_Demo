"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { usePipelines } from "@/hooks/use-pipelines";
import { useDiagnosis } from "@/hooks/use-diagnosis";
import { pipelineDisplayName } from "@/lib/format";
import { formatScore, inferPrimaryFailureCode } from "@/lib/score";
import { RuleBasedInsightsProvider } from "@/lib/ai-insights";
import { deriveDiagnoserInsights } from "@/lib/diagnoser-insights";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { AIInsightsCard } from "@/components/shared/AIInsightsCard";
import { FailureSummary } from "@/components/diagnoser/FailureSummary";
import { RootCausePanel } from "@/components/diagnoser/RootCausePanel";
import { RecommendationList } from "@/components/diagnoser/RecommendationList";
import { EvidenceViewer } from "@/components/diagnoser/EvidenceViewer";
import { FailedQuestionAnalysisPanel } from "@/components/diagnoser/FailedQuestionAnalysisPanel";

/**
 * Client-side Diagnoser Workspace (F-14; Chapter 28): pipeline selector, failure
 * classification, root cause, recommendations, evidence, and the real per-run
 * Diagnoser verdict (confidence + remediation_hint + root_cause_analysis from
 * GET /diagnose/{run_id} — real LLM-generated content, never fabricated).
 * See types/index.ts's Diagnoser Workspace comment for why FailureTimeline /
 * SimilarFailures / per-recommendation confidence from the original spec are
 * not implemented — no backend history endpoint exists.
 */
export function DiagnoserWorkspace() {
  const { pipelines, isLoading: pipelinesLoading } = usePipelines();
  const searchParams = useSearchParams();
  const requestedPipelineId = searchParams.get("pipeline_id");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // EPIC-02 (02-Aug-2026): Evaluation's AI Insights "Open Diagnoser" next-action
  // deep-links here as /diagnose?pipeline_id=<id> -- same pattern already used by
  // the Configurator wizard -> Documents page handoff (DocumentsPageClient.tsx).
  useEffect(() => {
    if (selectedId || pipelines.length === 0) return;
    if (requestedPipelineId && pipelines.some((p) => p.id === requestedPipelineId)) {
      setSelectedId(requestedPipelineId);
    } else {
      setSelectedId(pipelines[0].id);
    }
  }, [pipelines, selectedId, requestedPipelineId]);

  const pipeline = pipelines.find((p) => p.id === selectedId) ?? null;
  const runId = pipeline?.latest_run?.id ?? null;
  const { score, diagnosis, isLoading, error, refetch } = useDiagnosis(runId);
  const insightsProvider = useMemo(
    () => new RuleBasedInsightsProvider(deriveDiagnoserInsights(score, diagnosis)),
    [score, diagnosis],
  );

  // 02-Aug-2026 fix: `score.failure_taxonomy` is empty for any run that hard-blocked
  // before workflow.py's routing fix (or where Diagnoser genuinely hasn't run yet),
  // which previously left RecommendationList/hero-metric consumers showing "no
  // failures" for a run that actually failed. Fall back to the same metrics-based
  // inference RootCausePanel/AI Insights already use, so every consumer on this page
  // agrees with each other.
  const effectiveCodes = useMemo(() => {
    if (!score) return [];
    if (score.failure_taxonomy.length > 0) return score.failure_taxonomy;
    const inferred = inferPrimaryFailureCode(score);
    return inferred ? [inferred] : [];
  }, [score]);

  // Right-panel "Diagnosis Snapshot" -- this is a single-pipeline drill-down
  // tool with no fleet-wide history endpoint (see file header), so metrics
  // reflect the currently selected pipeline's latest run only.
  const heroMetrics: WorkspaceHeroMetric[] = [
    { label: "Pipeline", value: pipeline ? pipelineDisplayName(pipeline) : "Not selected" },
    {
      label: "Unified Score",
      value: score ? formatScore(score.unified_score) : "Not available",
      tooltip: "Overall quality score combining retrieval and answer-generation metrics.",
    },
    {
      label: "Failure Types",
      value: score ? effectiveCodes.length : "Not available",
      tooltip: "Number of distinct failure categories identified during diagnosis.",
    },
    {
      label: "Diagnosis Confidence",
      value: diagnosis?.confidence != null ? `${Math.round(diagnosis.confidence * 100)}%` : "Not available",
      tooltip: "How confident the Diagnoser is in the identified root cause, based on the available evaluation evidence.",
    },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHero
        category="Optimization"
        title="Diagnoser Workspace"
        description="Analyze failed evaluation runs, identify the most likely root cause, classify failure types, and recommend corrective actions. The Diagnoser provides analysis only — it does not modify pipelines."
        snapshotTitle="Diagnosis Snapshot"
        snapshotScope={pipeline ? "Selected pipeline" : undefined}
        metrics={heroMetrics}
      />

      {/* Pipeline selector */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <label htmlFor="diagnose-pipeline-select" className="text-label">
          Pipeline
        </label>
        <select
          id="diagnose-pipeline-select"
          value={selectedId ?? ""}
          onChange={(e) => setSelectedId(e.target.value || null)}
          disabled={pipelinesLoading || pipelines.length === 0}
          className="w-full max-w-sm rounded-md border border-border bg-accent/5 px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none disabled:opacity-50"
        >
          {pipelines.length === 0 && <option value="">No pipelines available</option>}
          {pipelines.map((p) => (
            <option key={p.id} value={p.id}>
              {pipelineDisplayName(p)}
            </option>
          ))}
        </select>
      </div>

      {pipeline && <FailedQuestionAnalysisPanel pipelineId={pipeline.id} />}

      {!pipeline ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-text-3">
          Select a pipeline to view its diagnosis.
        </div>
      ) : !runId ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-text-3">
            No completed evaluation run for this pipeline yet — Diagnoser needs a real failure to
            analyze.
          </p>
          <Link
            href="/evaluation"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-foreground hover:bg-accent-light"
          >
            Open Evaluation Center
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <>
          <FailureSummary score={score} isLoading={isLoading} error={error} onRetry={refetch} />

          {score && (
            <>
              <section aria-labelledby="diagnose-rootcause-heading">
                <h2
                  id="diagnose-rootcause-heading"
                  className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-3"
                >
                  Root Cause
                </h2>
                <RootCausePanel score={score} />
              </section>

              {diagnosis?.root_cause_analysis && (
                <section aria-labelledby="diagnose-verdict-heading">
                  <h2
                    id="diagnose-verdict-heading"
                    className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-3"
                  >
                    Diagnoser Verdict
                  </h2>
                  <div className="rounded-lg border border-border bg-accent/5 p-5 space-y-3">
                    {diagnosis.confidence !== null && (
                      <p className="text-xs text-text-3">
                        Confidence:{" "}
                        <span className="font-mono font-medium text-foreground">
                          {(diagnosis.confidence * 100).toFixed(0)}%
                        </span>
                      </p>
                    )}
                    <p className="text-sm text-foreground">{diagnosis.root_cause_analysis}</p>
                    {diagnosis.remediation_hint && (
                      <p className="text-sm text-text-3">
                        <span className="font-medium text-foreground">Remediation: </span>
                        {diagnosis.remediation_hint}
                      </p>
                    )}
                  </div>
                </section>
              )}

              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                <section aria-labelledby="diagnose-recs-heading">
                  <h2
                    id="diagnose-recs-heading"
                    className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-3"
                  >
                    Recommendations
                  </h2>
                  <RecommendationList codes={effectiveCodes} />
                </section>

                <section aria-labelledby="diagnose-evidence-heading">
                  <h2
                    id="diagnose-evidence-heading"
                    className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-3"
                  >
                    Evidence
                  </h2>
                  <EvidenceViewer score={score} />
                </section>
              </div>

              {/* "Send to Improver" was a standalone duplicate of AI Insights' own
                  Next Best Action button below (both linked to /improve) -- removed
                  02-Aug-2026, also fixed a real visual overlap with the floating
                  ScrollToTop button in this exact corner. */}
              <AIInsightsCard provider={insightsProvider} sources={["Evaluation", "Diagnoser"]} />
            </>
          )}
        </>
      )}
    </div>
  );
}
