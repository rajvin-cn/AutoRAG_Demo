"use client";

import { useEffect, useState } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";

import { usePipelines } from "@/hooks/use-pipelines";
import { useDeployment } from "@/hooks/use-deployment";
import { apiClient } from "@/services/api-client";
import { pipelineDisplayName } from "@/lib/format";
import { scoreBand, isHardBlock, DEPLOY_GATE, FAITHFULNESS_HARD_BLOCK, formatScore, formatScorePercent } from "@/lib/score";
import { parseRagasBreakdown } from "@/lib/observer";
import { MLFLOW_URL, mlflowExperimentName } from "@/lib/mlflow";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { UnifiedScoreGauge } from "@/components/evaluation/UnifiedScoreGauge";
import { CostLatencyPanel } from "@/components/evaluation/CostLatencyPanel";
import { BlueGreenBar } from "@/components/deployment/BlueGreenBar";
import { DeployActionButtons } from "@/components/deployment/DeployActionButtons";
import { DeploymentHistory } from "@/components/deployment/DeploymentHistory";
import { CurrentVsCandidate } from "@/components/deployment/CurrentVsCandidate";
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
    { label: "Pipeline", value: pipeline ? pipelineDisplayName(pipeline) : "—" },
    { label: "Unified Score", value: formatScore(unifiedScore) },
    { label: "Deployment Gate", value: gateDecision },
    { label: "Current Status", value: current?.status ?? (pipeline ? "Not Deployed" : "—") },
    { label: "Deployments", value: pipeline ? history.length : "—" },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHero
        category="Deployment"
        title="Approve & Deploy"
        description="Review the readiness gate, approve HITL runs, and promote with zero-downtime Blue/Green deployment — rollback is one click away."
        snapshotTitle="Deployment Snapshot"
        snapshotScope={pipeline ? "Selected pipeline" : undefined}
        metrics={heroMetrics}
      />

      {/* Pipeline selector */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <label htmlFor="deploy-pipeline-select" className="eyebrow">
          Pipeline
        </label>
        <select
          id="deploy-pipeline-select"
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

      {!pipeline ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-text-3">
            Select a pipeline to view its deployment status.
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Deployment Readiness */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-foreground">Deployment Readiness</CardTitle>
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
            </CardHeader>
            <CardContent className="space-y-6">
              <BlueGreenBar status={current?.status} />
              <DeployActionButtons pipeline={pipeline} current={current} onActionComplete={refetch} />
            </CardContent>
          </Card>

          {/* Deployment history */}
          <section aria-labelledby="deploy-history-heading">
            <h2 id="deploy-history-heading" className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-3">
              Deployment History
            </h2>
            <DeploymentHistory deployments={history} isLoading={deployLoading} error={deployError} onRetry={refetch} />
          </section>
        </>
      )}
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

  const rows: { label: string; value: string }[] = [
    { label: "Unified Score", value: formatScorePercent(score.unified_score) },
    { label: "Faithfulness", value: formatScorePercent(score.faithfulness) },
    { label: "Context Precision", value: formatScorePercent(ragas.context_precision) },
    { label: "Context Recall", value: formatScorePercent(ragas.context_recall) },
    { label: "Answer Relevancy", value: formatScorePercent(ragas.answer_relevancy) },
    { label: "Recall@5", value: formatScorePercent(ragas.recall_at_5) },
  ];

  return (
    <div className="rounded-lg border border-border bg-accent/5 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-text-3">Quality Gate Summary</h4>
        <span className="text-xs font-semibold text-foreground">{decision}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {rows.map((r) => (
          <div key={r.label}>
            <p className="text-[11px] text-text-3">{r.label}</p>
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
        <p className="text-sm text-text-3">No completed evaluation run for this pipeline yet.</p>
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
