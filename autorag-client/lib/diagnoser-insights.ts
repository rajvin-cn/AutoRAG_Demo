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
  if (codes.length === 0) {
    return {
      status: "healthy",
      summary: "No failures detected — this pipeline's latest run passed all quality gates.",
      findings: [{ text: `Unified Score ${score.unified_score.toFixed(2)} with no active failure codes.`, tone: "positive" }],
      recommendations: ["No action required."],
    };
  }

  const primaryCode = codes[0];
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
      href: "/improve",
    },
  };
}
