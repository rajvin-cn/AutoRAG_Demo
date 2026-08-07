"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";

import { usePipelines } from "@/hooks/use-pipelines";
import { useDeployment } from "@/hooks/use-deployment";
import { usePipelineVersions } from "@/hooks/use-pipeline-versions";
import { apiClient } from "@/services/api-client";
import { pipelineDisplayName } from "@/lib/format";
import { scoreBand, isHardBlock, DEPLOY_GATE, FAITHFULNESS_HARD_BLOCK, formatScore, formatScorePercent } from "@/lib/score";
import { parseRagasBreakdown } from "@/lib/observer";
import { MLFLOW_URL, mlflowExperimentName } from "@/lib/mlflow";
import { RuleBasedInsightsProvider } from "@/lib/ai-insights";
import { deriveDeployInsights } from "@/lib/deploy-insights";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { WorkflowPageShell } from "@/components/layout/WorkflowPageShell";
import { EmptyState } from "@/components/ui/empty-state";
import { AIInsightsCard } from "@/components/shared/AIInsightsCard";
import { UnifiedScoreGauge } from "@/components/evaluation/UnifiedScoreGauge";
import { CostLatencyPanel } from "@/components/evaluation/CostLatencyPanel";
import { BlueGreenBar } from "@/components/deployment/BlueGreenBar";
import { DeployActionButtons } from "@/components/deployment/DeployActionButtons";
import { DeploymentHistory } from "@/components/deployment/DeploymentHistory";
import { CurrentVsCandidate } from "@/components/deployment/CurrentVsCandidate";
import { ExportValidationReportButton } from "@/components/deployment/ExportValidationReportButton";
import { PipelineJourneyStepper } from "@/components/shared/PipelineJourneyStepper";
import type { ScoreResult } from "@/types";

/**
 * Client-side Deployment Center (E-12; Chapter 24): pipeline selector,
 * deployment readiness gate, live Blue/Green status, deploy/promote/rollback
 * controls, and deployment history — all live-polled via hooks/use-deployment.ts.
 */
export function DeploymentCenter() {
  const { pipelines, isLoading: pipelinesLoading } = usePipelines();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedId && pipelines.length > 0) setSelectedId(pipelines[0].id);
  }, [pipelines, selectedId]);

  const pipeline = pipelines.find((p) => p.id === selectedId) ?? null;
  const { current, history, isLoading: deployLoading, error: deployError, refetch } = useDeployment(selectedId);
  // Real "current production" deployment -- the most recent one with
  // status "promoted" in the real history list (newest-first per
  // DeploymentHistory.tsx). No run_id exists on Deployment, so only its
  // unified_score_at_deploy snapshot is usable for comparison.
  const currentProductionDeployment = history.find((d) => d.status === "promoted") ?? null;

  // Powers the Validation Report's Configuration Snapshot section -- the
  // version row matching the pipeline's current_version, if it has loaded.
  const { versions: pipelineVersions } = usePipelineVersions(selectedId);
  const versionConfig = pipeline
    ? (pipelineVersions.find((v) => v.version_number === pipeline.current_version) ?? null)
    : null;

  const [score, setScore] = useState<ScoreResult | null>(null);
  useEffect(() => {
    let cancelled = false;
    setScore(null);
    if (pipeline?.latest_run) {
      apiClient
        .getScore(pipeline.latest_run.id)
        .then((result) => {
          if (!cancelled) setScore(result);
        })
        .catch(() => {
          if (!cancelled) setScore(null);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [pipeline?.latest_run]);

  // Right-panel "Deployment Snapshot" -- same hard-block/gate-band decision
  // logic ReadinessBanner/QualityGateSummary already compute inline below,
  // condensed to a glance-level string rather than duplicating their full
  // rendered detail (direct product review's hero redesign).
  const unifiedScore = pipeline?.latest_run?.unified_score ?? null;
  const insightsProvider = useMemo(
    () => new RuleBasedInsightsProvider(deriveDeployInsights(unifiedScore, score)),
    [unifiedScore, score],
  );
  let gateDecision = "—";
  if (unifiedScore !== null) {
    const hardBlocked = score ? isHardBlock(score.faithfulness) || !score.adversarial_passed : false;
    gateDecision = hardBlocked
      ? "Hard Block"
      : scoreBand(unifiedScore) === "deploy"
        ? "Deploy Eligible"
        : scoreBand(unifiedScore) === "hitl"
          ? "HITL Required"
          : "Retry Required";
  }
  const heroMetrics: WorkspaceHeroMetric[] = [
    { label: "Pipeline", value: pipeline ? pipelineDisplayName(pipeline) : "Not selected" },
    {
      label: "Unified Score",
      value: formatScore(unifiedScore),
      tooltip: "Overall quality score combining retrieval and answer-generation metrics.",
    },
    {
      label: "Deployment Gate",
      value: gateDecision,
      tooltip: "Whether this pipeline satisfies all quality, latency, and cost requirements before deployment.",
    },
    { label: "Current Status", value: current?.status ?? (pipeline ? "Not Deployed" : "Not selected") },
    { label: "Deployments", value: pipeline ? history.length : "Not selected" },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHero
        category="Deployment"
        title="Approve & Deploy"
        description="Review deployment readiness, approve validated pipeline versions, and deploy safely using Blue/Green deployment with one-click rollback."
        snapshotTitle="Deployment Snapshot"
        snapshotScope={pipeline ? "Selected pipeline" : undefined}
        metrics={heroMetrics}
      />

      <WorkflowPageShell
        purpose="Verify readiness and promote a validated pipeline to production with Blue/Green rollout and one-click rollback."
        benefits={[
          { label: "Deployment gate check" },
          { label: "Blue/Green traffic split" },
          { label: "One-click rollback" },
          { label: "Immutable deployment history" },
        ]}
        actions={
          <div className="flex items-center gap-3">
            <select
              id="deploy-pipeline-select"
              aria-label="Pipeline"
              value={selectedId ?? ""}
              onChange={(e) => setSelectedId(e.target.value || null)}
              disabled={pipelinesLoading || pipelines.length === 0}
              className="w-full max-w-sm rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-amber-500/40 disabled:opacity-50"
            >
              {pipelines.length === 0 && <option value="">No pipelines available</option>}
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {pipelineDisplayName(p)}
                </option>
              ))}
            </select>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/5 px-2.5 py-1 text-label">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              production
            </span>
          </div>
        }
      >
      {!pipeline ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={ShieldCheck}
              title="No Pipeline Selected"
              description="Select a pipeline above to review its deployment readiness and history."
              whatYoullGet={["Deployment gate status", "Blue/Green traffic controls", "Deployment history"]}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* AI Deployment Recommendation -- moved to the top of the story
              (matches Improver/Observer pattern), so the verdict is visible
              before scrolling into individual gate cards. */}
          <AIInsightsCard provider={insightsProvider} sources={["Evaluation", "Observer"]} />

          <PipelineJourneyStepper
            steps={[
              { label: "Retrieval", done: true },
              { label: "Evaluation", done: unifiedScore !== null },
              { label: "Diagnoser", done: false },
              { label: "Improver", done: false },
              { label: "Evolution History", done: false },
              { label: "Approve & Deploy", done: false, current: true },
              { label: "Observer", done: false },
            ]}
          />

          {score && (isHardBlock(score.faithfulness) || !score.adversarial_passed) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-foreground">Deployment Risk</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
                  <p className="text-sm font-bold text-rose-700">High</p>
                  <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
                    <div>
                      <dt className="text-text-3">Reason</dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {isHardBlock(score.faithfulness) ? "Critical faithfulness failure" : "Adversarial benchmark failure"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-text-3">Potential Impact</dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {isHardBlock(score.faithfulness) ? "Hallucinated responses in production" : "Fabricated answers reaching end users"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-text-3">Mitigation</dt>
                      <dd className="mt-0.5 font-medium text-foreground">Improve retrieval/grounding and re-evaluate before deploying.</dd>
                    </div>
                  </dl>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Deployment Readiness */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-foreground">Deployment Readiness</CardTitle>
              <p className="mt-0.5 text-xs text-text-3">
                Whether this pipeline&apos;s latest evaluation run satisfies every quality gate
                required before it can go to production.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
                <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-accent/5 p-4">
                  <UnifiedScoreGauge score={pipeline.latest_run?.unified_score ?? 0} />
                </div>
                <ReadinessBanner unifiedScore={pipeline.latest_run?.unified_score ?? null} score={score} />
              </div>
              {score && <QualityGateSummary score={score} />}
              {score && <CostLatencyPanel score={score} />}
              <a
                href={MLFLOW_URL}
                target="_blank"
                rel="noopener noreferrer"
                title={`Search this experiment in MLflow: ${mlflowExperimentName(pipeline.id)}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in MLflow
              </a>
            </CardContent>
          </Card>

          {score && <CurrentVsCandidate currentDeployment={currentProductionDeployment} candidateScore={score} />}

          {/* Blue/Green status + actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-foreground">Blue/Green Traffic Split</CardTitle>
              <p className="mt-0.5 text-xs text-text-3">
                <span title="The current production deployment." className="font-medium">Blue ⓘ</span> is
                live; <span title="The candidate deployment being promoted or tested." className="font-medium">Green ⓘ</span> receives
                traffic during a safe, zero-downtime rollout, with one-click rollback if needed.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <BlueGreenBar status={current?.status} />
              <DeployActionButtons pipeline={pipeline} current={current} onActionComplete={refetch} />
            </CardContent>
          </Card>

          {/* Deployment history */}
          <section aria-labelledby="deploy-history-heading">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="deploy-history-heading" className="text-xs font-semibold uppercase tracking-wide text-text-3">
                Deployment History
              </h2>
              {score && (
                <ExportValidationReportButton
                  pipeline={pipeline}
                  score={score}
                  currentProductionDeployment={currentProductionDeployment}
                  history={history}
                  versionConfig={versionConfig}
                />
              )}
            </div>
            <DeploymentHistory deployments={history} isLoading={deployLoading} error={deployError} onRetry={refetch} />
          </section>
        </>
      )}
      </WorkflowPageShell>
    </div>
  );
}

/**
 * Quality Gate summary — the individual metrics ReadinessBanner's headline
 * decision is derived from, laid out side by side so a reviewer can see
 * *why* without re-deriving it. Reuses the same RAGAS parsing as the
 * Observer page's AIQualityPanel (lib/observer.ts) — same source data.
 */
function QualityGateSummary({ score }: { score: ScoreResult }) {
  const ragas = parseRagasBreakdown(score.ragas_metrics);
  const decision = score.unified_score === null
    ? "No score"
    : isHardBlock(score.faithfulness) || !score.adversarial_passed
      ? "Hard Block"
      : scoreBand(score.unified_score) === "deploy"
        ? "Deploy Eligible"
        : scoreBand(score.unified_score) === "hitl"
          ? "HITL Required"
          : "Retry Required";

  const rows: { label: string; tooltip: string; value: string }[] = [
    { label: "Unified Score", tooltip: "Overall quality score combining retrieval and answer-generation metrics.", value: formatScorePercent(score.unified_score) },
    { label: "Faithfulness", tooltip: "Whether the answer is grounded in the retrieved documents, not invented.", value: formatScorePercent(score.faithfulness) },
    { label: "Context Precision", tooltip: "Of the retrieved chunks, how many were actually relevant to the question.", value: formatScorePercent(ragas.context_precision) },
    { label: "Context Recall", tooltip: "Of the relevant chunks available, how many were successfully retrieved.", value: formatScorePercent(ragas.context_recall) },
    { label: "Answer Relevancy", tooltip: "How directly the generated answer addresses the question asked.", value: formatScorePercent(ragas.answer_relevancy) },
    { label: "Recall@5", tooltip: "Of the top 5 retrieved results, how many were actually relevant.", value: formatScorePercent(ragas.recall_at_5) },
  ];

  return (
    <div className="rounded-lg border border-border bg-accent/5 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4
          className="text-xs font-semibold uppercase tracking-wide text-text-3"
          title="Determines whether the pipeline satisfies all quality, latency, and cost requirements before deployment."
        >
          Quality Gate Summary ⓘ
        </h4>
        <span className="text-xs font-semibold text-foreground">{decision}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {rows.map((r) => (
          <div key={r.label}>
            <p className="text-[11px] text-text-3" title={r.tooltip}>
              {r.label} ⓘ
            </p>
            <p className="font-mono text-sm font-semibold text-foreground">{r.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReadinessBanner({
  unifiedScore,
  score,
}: {
  unifiedScore: number | null;
  score: ScoreResult | null;
}) {
  if (unifiedScore === null) {
    return (
      <div className="flex items-center rounded-lg border border-border bg-accent/5 px-5 py-4">
        <p className="text-sm text-text-3">
          Deployment Gate: Not evaluated — no completed evaluation run for this pipeline yet.
        </p>
      </div>
    );
  }

  // Hard blocks take precedence over the score band (mirrors
  // EvaluationService.get_deployment_gate()'s ordering exactly) -- a high
  // unified_score never overrides a faithfulness/adversarial failure.
  // `score` can be null briefly while the latest run's scorecard is still
  // loading; in that case fall back to the score-only band rather than
  // block the whole banner on a second fetch.
  const faithfulnessBlocked = score ? isHardBlock(score.faithfulness) : false;
  const adversarialBlocked = score ? !score.adversarial_passed : false;
  const hardBlocked = faithfulnessBlocked || adversarialBlocked;

  const band = hardBlocked ? "retry" : scoreBand(unifiedScore); // "retry" styling reused for hard_block below
  const isHard = hardBlocked;
  const containerClass = isHard
    ? "border-status-error/40 bg-status-error/10"
    : band === "deploy"
      ? "border-status-success/40 bg-status-success/10"
      : band === "hitl"
        ? "border-status-warning/40 bg-status-warning/10"
        : "border-status-error/40 bg-status-error/10";
  const textClass = isHard
    ? "text-status-error"
    : band === "deploy"
      ? "text-status-success"
      : band === "hitl"
        ? "text-status-warning"
        : "text-status-error";
  const label = isHard
    ? "Hard Block"
    : band === "deploy"
      ? "Deploy Eligible"
      : band === "hitl"
        ? "HITL Approval Required"
        : "Hard Block";
  const sublabel = isHard
    ? faithfulnessBlocked
      ? `Faithfulness ${formatScorePercent(score!.faithfulness)} is below the ${Math.round(FAITHFULNESS_HARD_BLOCK * 100)}% hard floor — non-bypassable regardless of Unified Score.`
      : "Failed the adversarial benchmark (fabricated answer detected) — non-bypassable regardless of Unified Score."
    : band === "deploy"
      ? `Score ${formatScorePercent(unifiedScore)} exceeds the ${Math.round(DEPLOY_GATE * 100)}% deployment gate.`
      : band === "hitl"
        ? `Score ${formatScorePercent(unifiedScore)} is in the HITL band (70–84%). Approval token required.`
        : `Score ${formatScorePercent(unifiedScore)} is below 70%. Diagnoser + Improver loop required.`;

  return (
    <div className={`flex items-center justify-between rounded-lg border px-5 py-4 ${containerClass}`}>
      <div>
        <p className={`text-base font-bold ${textClass}`}>{label}</p>
        <p className={`mt-0.5 text-xs opacity-80 ${textClass}`}>{sublabel}</p>
      </div>
      <span className={`font-mono text-2xl font-bold ${textClass}`}>{formatScorePercent(unifiedScore)}</span>
    </div>
  );
}
