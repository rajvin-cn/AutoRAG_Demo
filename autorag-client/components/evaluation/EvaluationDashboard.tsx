"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";

import { apiClient } from "@/services/api-client";
import { isHardBlock, scoreBand, scoreBandLabel } from "@/lib/score";
import { RuleBasedInsightsProvider } from "@/lib/ai-insights";
import { deriveSingleEvalInsights } from "@/lib/evaluation-insights";
import type { ScoreResult } from "@/types";

import { History } from "lucide-react";
import { SectionCard } from "@/components/ui/section-card";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkflowPageShell } from "@/components/layout/WorkflowPageShell";
import { AIInsightsCard } from "@/components/shared/AIInsightsCard";
import { PipelineJourneyStepper } from "@/components/shared/PipelineJourneyStepper";
import { ExportReportButton } from "@/components/evaluation/ExportReportButton";
import { GeneratedAnswerCard } from "@/components/evaluation/GeneratedAnswerCard";
import { UnifiedScoreGauge } from "@/components/evaluation/UnifiedScoreGauge";
import { RAGASMetrics, extractRAGASMetrics } from "@/components/evaluation/RAGASMetrics";
import { HallucinationScore } from "@/components/evaluation/HallucinationScore";
import { EvalHistoryChart } from "@/components/evaluation/EvalHistoryChart";
import type { EvalHistoryEntry } from "@/components/evaluation/EvalHistoryChart";
import { CostLatencyPanel } from "@/components/evaluation/CostLatencyPanel";
import { EvaluationEngineCard } from "@/components/evaluation/EvaluationEngineCard";
import { RunEvaluationPanel } from "@/components/evaluation/RunEvaluationPanel";
import { ScoreProvenance } from "@/components/evaluation/ScoreProvenance";

export function EvaluationDashboard() {
  const [runId, setRunId] = useState("");
  const [score, setScore] = useState<ScoreResult | null>(null);
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const insightsProvider = useMemo(
    () => new RuleBasedInsightsProvider(deriveSingleEvalInsights(score)),
    [score],
  );

  // Real evaluation history for the currently-loaded pipeline (replaces the
  // previous hardcoded MOCK_HISTORY — 12-Jul-2026 "no mock data" directive).
  const [history, setHistory] = useState<EvalHistoryEntry[]>([]);

  // ADR-012 follow-up (06-Aug-2026): the pipeline's real embedding_model,
  // for EvaluationEngineCard's Embedding row. ScoreResult itself carries no
  // embedding/reranker fields (pipeline-level config, not per-run data), so
  // this is a second, small fetch keyed off score.pipeline_id -- same
  // pattern as the history fetch just above. Reranker has no equivalent
  // stored field anywhere (it's a runtime Cohere/BGE fallback decision, not
  // a persisted pipeline setting) so there is nothing to fetch for it.
  const [embeddingModel, setEmbeddingModel] = useState<string | null>(null);

  useEffect(() => {
    if (!score?.pipeline_id) {
      setEmbeddingModel(null);
      return;
    }
    let mounted = true;
    apiClient
      .getPipeline(score.pipeline_id)
      .then((res) => {
        if (mounted) setEmbeddingModel(res.pipeline.embedding_model ?? null);
      })
      .catch(() => {
        if (mounted) setEmbeddingModel(null);
      });
    return () => {
      mounted = false;
    };
  }, [score?.pipeline_id]);

  const fetchScore = useCallback(async (id: string) => {
    const trimmed = id.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getScore(trimmed);
      setScore(result);
      setSubmittedQuery(null); // manual run_id lookup -- original question unknown
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load evaluation results");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!score?.pipeline_id) return;
    let mounted = true;
    apiClient
      .getEvaluationHistory(score.pipeline_id)
      .then((res) => {
        if (!mounted) return;
        // Oldest first for the chart's left-to-right timeline.
        const items = [...res.items].reverse();
        setHistory(
          items
            .filter((i) => i.unified_score !== null && i.faithfulness !== null)
            .map((i) => {
              const unified_score = i.unified_score as number;
              const faithfulness = i.faithfulness as number;
              // Real date instead of "Run N" (06-Aug-2026 redesign) --
              // EvaluationHistoryItem carries no pipeline-version or
              // config-diff data today (no backend join between evaluation
              // runs and pipeline version history exists yet), so a
              // "v1.1 — Top-K increased" style label would be fabricated.
              // created_at/status are real, already-returned fields -- use
              // those instead of inventing version semantics that don't
              // exist. Deployment status label reuses the exact same
              // scoreBand/isHardBlock logic every other screen in this app
              // uses, never a separate ad-hoc classification.
              const label = i.created_at
                ? new Date(i.created_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })
                : i.run_id.slice(0, 8);
              const deploymentStatus = isHardBlock(faithfulness)
                ? "Blocked (Faithfulness)"
                : scoreBandLabel(unified_score);
              return {
                label,
                unified_score,
                faithfulness,
                run_id: i.run_id,
                status: i.status,
                deploymentStatus,
              };
            }),
        );
      })
      .catch(() => setHistory([]));
    return () => {
      mounted = false;
    };
  }, [score?.pipeline_id]);

  // faithfulness and unified_score are computed together in the same Evaluator
  // step (evaluator.py) -- non-null here is provably safe once unified_score
  // is non-null (checked by the `score.unified_score !== null` render gate below).
  const ragas =
    score && score.faithfulness !== null
      ? extractRAGASMetrics(score.faithfulness, score.ragas_metrics)
      : null;
  const faithfulnessBlocked = score ? isHardBlock(score.faithfulness) : false;
  // score.unified_score is null when a run fails before Evaluator ever runs
  // (e.g. an ingestion/embedding error) -- band is only meaningful once a
  // real score exists (13-Jul-2026 fix, see types/index.ts ScoreResult).
  const band = score && score.unified_score !== null ? scoreBand(score.unified_score) : null;

  return (
    // No own PageHeader here -- this renders as EvaluationCenterClient's
    // "Run Evaluation" tab, directly below that component's single shared
    // PageHeader ("Evaluation Center"). A second nested header here duplicated
    // it (25-Jul-2026 fix, per external review feedback).
    <WorkflowPageShell
      purpose="Test one question against your pipeline and inspect retrieval quality before running a full batch evaluation."
      benefits={[
        { label: "Retrieval Quality" },
        { label: "Answer Quality" },
        { label: "Faithfulness" },
        { label: "Context Recall" },
        { label: "Unified Score" },
      ]}
    >
      {/* One-click run — no run_id needed */}
      <RunEvaluationPanel
        onScoreLoaded={(id, result, query) => {
          setRunId(id);
          setScore(result);
          setSubmittedQuery(query);
          setError(null);
        }}
      />

      {/* Manual run_id lookup (secondary path) */}
      <details className="group">
        <summary className="cursor-pointer text-label hover:text-foreground">
          Look up a past run by ID…
        </summary>
        <div className="mt-3 flex gap-3">
          <input
            type="text"
            value={runId}
            onChange={(e) => setRunId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchScore(runId)}
            placeholder="Paste a run_id…"
            aria-label="Evaluation run ID"
            className="flex-1 rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400"
          />
          <button
            type="button"
            onClick={() => fetchScore(runId)}
            disabled={loading || !runId.trim()}
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2 text-sm font-semibold text-foreground hover:bg-accent/5 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-colors"
            aria-busy={loading}
          >
            {loading ? <RefreshCw className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
            {loading ? "Loading…" : "Load"}
          </button>
        </div>
      </details>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-4" aria-hidden="true">
          <div className="h-40 motion-safe:animate-pulse rounded-xl bg-accent/5" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 motion-safe:animate-pulse rounded-xl bg-accent/5" />
            ))}
          </div>
        </div>
      )}

      {score && !loading && score.unified_score === null && (
        <div className="animate-fade-in rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-sm font-semibold text-text-3">NO EVALUATION RESULT</p>
          <p className="mt-1 text-xs text-text-3">
            Not collected — this run (status: {score.status}) did not reach the Evaluator, so no
            deployment threshold was evaluated.
          </p>
        </div>
      )}

      {score && !loading && score.unified_score !== null && band && (
        <div className="animate-fade-in space-y-6">
          {/* Pipeline Journey (EPIC-04b/09, 02-Aug-2026; Diagnoser step made
              honest 07-Aug-2026): Document/Retrieval are marked done because
              a completed evaluation run necessarily means both already
              happened for this run -- not fabricated, just an honest
              inference from the fact that `score` exists at all. Diagnoser
              is now real too -- score.failure_taxonomy is only ever
              non-empty once diagnoser_node has genuinely classified this run
              (live-verified this session: F-03/confidence 0.97 persisted and
              returned by GET /diagnose, not an inferred fallback). Improver/
              v2/Compare/Deploy still stay pending -- ScoreResult carries no
              signal for those (ImproverCandidate/ImprovementResponse are a
              separate endpoint's response shape, not part of this run's
              score), so this page still has no way to know without
              guessing. */}
          <PipelineJourneyStepper
            steps={[
              { label: "Document", done: true },
              { label: "Retrieval", done: true },
              { label: "Evaluation", done: true, current: score.failure_taxonomy.length === 0 },
              {
                label: "Diagnoser",
                done: score.failure_taxonomy.length > 0,
                current: score.failure_taxonomy.length > 0,
              },
              { label: "Improver", done: false },
              { label: "v2", done: false },
              { label: "Compare", done: false },
              { label: "Deploy", done: false },
            ]}
          />

          <div className="flex justify-end">
            <ExportReportButton
              score={score}
              question={submittedQuery}
              pipelineName={`Pipeline ${score.pipeline_id.slice(0, 8)}`}
            />
          </div>

          {/* Story order (per 02-Aug-2026 UX review): Answer -> Insights ->
              Decision -> Metrics, so a user knows "did I pass, why, what next"
              within 5 seconds, before scrolling into raw numbers. */}
          <GeneratedAnswerCard question={submittedQuery} score={score} />

          <AIInsightsCard provider={insightsProvider} sources={["Evaluation"]} />

          <DeploymentGateBanner
            score={score.unified_score}
            faithfulness={score.faithfulness}
            adversarialPassed={score.adversarial_passed}
            faithfulnessBlocked={faithfulnessBlocked}
            band={band}
          />

          <ScoreProvenance score={score} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_1fr]">
            <SectionCard compact className="flex flex-col items-center justify-center">
              <h2 className="eyebrow mb-4">Unified Score</h2>
              <UnifiedScoreGauge score={score.unified_score} />
            </SectionCard>
            <section aria-labelledby="ragas-heading">
              <h2 id="ragas-heading" className="eyebrow mb-1">RAGAS Evaluation Metrics</h2>
              <p className="mb-3 text-[11px] leading-snug text-text-3">
                These metrics evaluate the quality of the generated answer using the RAGAS
                (Retrieval-Augmented Generation Assessment) framework, and feed into the Quality
                and Recall components of the Unified Score below.
              </p>
              {ragas && <RAGASMetrics metrics={ragas} />}
            </section>
          </div>

          <div>
            <h2 className="eyebrow mb-1">Platform Metrics</h2>
            <p className="mb-3 text-[11px] leading-snug text-text-3">
              AutoRAG-specific operational and safety metrics — distinct from RAGAS, these
              contribute the Latency/Cost penalty terms to the Unified Score and gate deployment
              independently of answer quality.
            </p>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <section aria-labelledby="hallucination-heading">
                <h3 id="hallucination-heading" className="eyebrow mb-3">Adversarial Safety</h3>
                <HallucinationScore passed={score.adversarial_passed} failureTaxonomy={score.failure_taxonomy} />
              </section>
              <section aria-labelledby="cost-heading">
                <h3 id="cost-heading" className="eyebrow mb-3">Cost &amp; Latency (Rule 86)</h3>
                <CostLatencyPanel score={score} />
              </section>
              <section aria-labelledby="engine-heading">
                <h3 id="engine-heading" className="eyebrow mb-3">Evaluation Engine</h3>
                <EvaluationEngineCard score={score} embeddingModel={embeddingModel} />
              </section>
            </div>
          </div>
        </div>
      )}

      <section aria-labelledby="history-heading">
        <h2 id="history-heading" className="eyebrow mb-3">Evaluation History</h2>
        <div className="panel-card p-4">
          {score?.pipeline_id ? (
            <EvalHistoryChart history={history} />
          ) : (
            <EmptyState
              icon={History}
              title="No Evaluations Yet"
              description="Run your first evaluation above to establish a quality baseline for this pipeline."
            />
          )}
        </div>
      </section>
    </WorkflowPageShell>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Deployment gate banner — verdict + what happens next
// ─────────────────────────────────────────────────────────────────────────────

interface DeploymentGateBannerProps {
  score: number;
  faithfulness: number | null;
  adversarialPassed: boolean;
  faithfulnessBlocked: boolean;
  band: ReturnType<typeof scoreBand>;
}

/** Deployment Decision card (renamed + restructured 02-Aug-2026 per UX review) --
 * explicit Reason/Required/Policy/Impact rows when blocked, instead of a single
 * terse "Hard Block" label, so the deployment verdict is self-explanatory without
 * needing to cross-reference the metric cards below. */
function DeploymentGateBanner({ score, faithfulness, adversarialPassed, faithfulnessBlocked, band }: DeploymentGateBannerProps) {
  const eligible = band === "deploy" && adversarialPassed && !faithfulnessBlocked;
  const hitl = band === "hitl" && adversarialPassed && !faithfulnessBlocked;
  const blocked = !eligible && !hitl;

  const containerClass = eligible
    ? "border-emerald-200 bg-emerald-50"
    : hitl
      ? "border-amber-200 bg-amber-50"
      : "border-rose-200 bg-rose-50";
  const textClass = eligible ? "text-emerald-700" : hitl ? "text-amber-700" : "text-rose-700";

  const label = eligible ? "Deploy Eligible" : hitl ? "HITL Approval Required" : "Hard Block";
  const next = eligible
    ? "Next: go to Deploy (Step 4) — this pipeline can promote automatically."
    : hitl
      ? "Next: go to Deploy (Step 4) and approve or reject this run."
      : "Next: check Diagnoser for the root cause — the Improver agent will suggest a better configuration.";

  const reason = faithfulnessBlocked
    ? `Faithfulness (${faithfulness !== null ? faithfulness.toFixed(2) : "0.00"})`
    : !adversarialPassed
      ? "Adversarial benchmark failure"
      : band === "hitl"
        ? `Score ${score.toFixed(2)} is in the HITL band (0.70 – 0.84)`
        : `Score ${score.toFixed(2)} is below 0.70`;
  const required = faithfulnessBlocked ? "≥ 0.70" : !adversarialPassed ? "100% pass (no fabricated answers)" : "≥ 0.70";

  return (
    <div role="status" aria-live="polite" className={`rounded-xl border px-5 py-4 ${containerClass}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-text-3">Deployment Decision</p>
          <p className={`mt-0.5 text-base font-bold ${textClass}`}>{label}</p>
        </div>
        <span className={`font-mono text-3xl font-bold tabular-nums ${textClass}`} aria-label={`Unified Score: ${score.toFixed(3)}`}>
          {score.toFixed(3)}
        </span>
      </div>

      {blocked ? (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-black/5 pt-3 text-xs sm:grid-cols-4">
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-text-3">Reason</dt>
            <dd className={`font-semibold ${textClass}`}>{reason}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-text-3">Required</dt>
            <dd className="font-semibold text-foreground">{required}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-text-3">Policy</dt>
            <dd className="text-text-2">This rule cannot be bypassed.</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-text-3">Impact</dt>
            <dd className="text-text-2">Pipeline cannot be deployed.</dd>
          </div>
        </dl>
      ) : (
        <p className={`mt-1.5 text-xs ${textClass} opacity-80`}>{reason}</p>
      )}
      <p className="mt-1.5 text-label">{next}</p>
    </div>
  );
}
