import { inferPrimaryFailureCode, metricsIndicateFailure } from "@/lib/score";
import { FAILURE_CODE_INFO, isFailureCode } from "@/types";
import type { DiagnosisResponse, ScoreResult } from "@/types";
import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";

/**
 * Diagnoser Workspace's AI Insights (v4.0) -- summarizes the same
 * `ScoreResult.failure_taxonomy` + `DiagnosisResponse` the page already
 * renders (FailureSummary, RootCausePanel, Diagnoser Verdict). Pure
 * function, no new data fetch.
 */
export function deriveDiagnoserInsights(
  score: ScoreResult | null,
  diagnosis: DiagnosisResponse | null,
): AIInsight | null {
  if (!score || score.unified_score === null) return null;

  const codes = score.failure_taxonomy.filter(isFailureCode);
  const inferredCode = codes.length === 0 ? inferPrimaryFailureCode(score) : null;

  // 02-Aug-2026 fix: an empty failure_taxonomy on a run whose raw metrics
  // show a hard block (e.g. faithfulness < 0.70) previously rendered a false
  // "healthy" verdict here too -- this run predates workflow.py's routing
  // fix (Diagnoser never ran on a hard block, see .claude/specs/unified-score.md
  // §13.21), or Diagnoser genuinely hasn't run for it yet. Fall back to the
  // same metrics-based inference RootCausePanel.tsx/FailureSummary.tsx use.
  if (codes.length === 0 && !metricsIndicateFailure(score)) {
    return {
      status: "healthy",
      summary: "No failures detected — this pipeline's latest run passed all quality gates.",
      findings: [{ text: `Unified Score ${score.unified_score.toFixed(2)} with no active failure codes.`, tone: "positive" }],
      recommendations: ["No action required."],
    };
  }

  const primaryCode = codes[0] ?? inferredCode;
  if (!primaryCode) return null;
  const primaryInfo = FAILURE_CODE_INFO[primaryCode];

  const findings: AIInsightFinding[] = [
    { text: `Primary failure: ${primaryCode} — ${primaryInfo.label}.`, tone: "warning" },
  ];
  if (codes.length > 1) {
    findings.push({ text: `${codes.length - 1} additional failure type(s) detected.`, tone: "warning" });
  }
  if (diagnosis?.confidence != null) {
    findings.push({ text: `Diagnosis confidence: ${Math.round(diagnosis.confidence * 100)}%.`, tone: "positive" });
  }
  if (codes.length === 0 && inferredCode) {
    findings.push({
      text: "Inferred from unified_score/faithfulness/adversarial_passed — Diagnoser has not classified this run.",
      tone: "warning",
    });
  }

  const recommendations: string[] = [];
  if (diagnosis?.remediation_hint) recommendations.push(diagnosis.remediation_hint);
  recommendations.push(`Review the ${primaryInfo.label} recommendation in the Recommendations panel below.`);

  return {
    status: primaryCode === "F-03" ? "critical" : "warning",
    summary: diagnosis?.root_cause_analysis ?? `Most likely root cause: ${primaryInfo.description}`,
    findings,
    recommendations,
    nextAction: {
      label: "Open Improver Workspace",
      description: "Generate a proposed configuration to address this failure.",
      href: `/improve?pipeline_id=${score.pipeline_id}`,
    },
  };
}
