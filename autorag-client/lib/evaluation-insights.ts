import {
  DEPLOY_GATE,
  HITL_LOWER,
  buildConclusion,
  deriveInsights,
  deriveRecommendations,
  isHardBlock,
  scoreBand,
  type MetricAverages,
} from "@/lib/score";
import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";
import type { BatchRunSummary, ScoreResult } from "@/types";

/**
 * Evaluation Center Results tab's AI Insights (v4.0) -- thin wrapper around
 * the existing `deriveInsights()`/`deriveRecommendations()`/`buildConclusion()`
 * (lib/score.ts), already used to render the Results tab's Executive
 * Insights/Recommendations/Conclusion sections. Pure function, no new data
 * fetch, no duplicated logic.
 */
export function deriveEvaluationInsights(summary: BatchRunSummary | null): AIInsight | null {
  if (!summary) return null;

  const metricAverages = summary.summary.metric_averages;
  const unifiedScore = summary.summary.average_unified_score;
  const insights = metricAverages ? deriveInsights(metricAverages) : { strengths: [], weaknesses: [] };
  const recommendations = metricAverages ? deriveRecommendations(metricAverages) : [];

  const hardBlocked = metricAverages ? isHardBlock(metricAverages.faithfulness ?? null) : false;
  const status = hardBlocked ? "critical" : unifiedScore !== null && unifiedScore >= DEPLOY_GATE ? "healthy" : "warning";

  const findings: AIInsightFinding[] = [
    ...insights.strengths.map((s): AIInsightFinding => ({ text: `Strength: ${s}`, tone: "positive" })),
    ...insights.weaknesses.map((w): AIInsightFinding => ({ text: `Weakness: ${w}`, tone: "warning" })),
  ];
  if (findings.length === 0 && unifiedScore !== null) {
    findings.push({
      text: `Unified Score ${unifiedScore.toFixed(2)} across ${summary.summary.counts_by_status.completed ?? 0} completed question(s).`,
      tone: unifiedScore >= DEPLOY_GATE ? "positive" : "warning",
    });
  }
  if (summary.summary.low_score_count > 0) {
    findings.push({
      text: `${summary.summary.low_score_count} question(s) scored below the 0.70 deployment threshold.`,
      tone: "warning",
    });
  }

  return {
    status,
    summary: buildConclusion(unifiedScore, insights),
    findings,
    recommendations: recommendations.length > 0 ? recommendations : ["No specific recommendations — results are within expected ranges."],
    nextAction:
      summary.summary.low_score_count > 0
        ? {
            label: "Review Failed Questions",
            description: `${summary.summary.low_score_count} question(s) need investigation.`,
            href: "/evaluation?tab=failed",
          }
        : undefined,
  };
}

function _ragasNum(ragas: Record<string, unknown>, key: string): number | null {
  const v = ragas[key];
  return typeof v === "number" ? v : null;
}

/**
 * Single ad-hoc evaluation's AI Insights (EPIC-02, 02-Aug-2026) -- the "Run"
 * tab (RunEvaluationPanel.tsx's result) previously had no AI Insights variant
 * at all; deriveEvaluationInsights() above only understands BatchRunSummary
 * (the Batch Results tab). Reuses the same deriveInsights()/
 * deriveRecommendations()/buildConclusion() helpers so both tabs stay
 * consistent, rather than a second, drifting implementation of "what counts
 * as a strength/weakness."
 */
export function deriveSingleEvalInsights(score: ScoreResult | null): AIInsight | null {
  if (!score || score.unified_score === null) return null;

  const metricAverages: Partial<MetricAverages> = {
    faithfulness: score.faithfulness,
    context_recall: _ragasNum(score.ragas_metrics, "context_recall"),
    context_precision: _ragasNum(score.ragas_metrics, "context_precision"),
    answer_relevancy:
      _ragasNum(score.ragas_metrics, "answer_relevancy") ?? _ragasNum(score.ragas_metrics, "answer_relevance"),
    answer_correctness: _ragasNum(score.ragas_metrics, "answer_correctness"),
  };
  const insights = deriveInsights(metricAverages);
  const recommendations = deriveRecommendations(metricAverages);

  const hardBlocked = isHardBlock(score.faithfulness);
  const band = scoreBand(score.unified_score);
  const status = hardBlocked || !score.adversarial_passed ? "critical" : band === "deploy" ? "healthy" : "warning";

  const findings: AIInsightFinding[] = [
    ...insights.strengths.map((s): AIInsightFinding => ({ text: `Strength: ${s}`, tone: "positive" })),
    ...insights.weaknesses.map((w): AIInsightFinding => ({ text: `Weakness: ${w}`, tone: "warning" })),
  ];
  if (!score.adversarial_passed) {
    findings.push({ text: "Adversarial benchmark failed — the answer fabricated a response to an unanswerable question.", tone: "warning" });
  }
  findings.push({
    text: `Unified Score ${score.unified_score.toFixed(3)} (${band === "deploy" ? "deploy-eligible" : band === "hitl" ? "HITL band" : "below retry threshold"}).`,
    tone: band === "deploy" ? "positive" : "warning",
  });

  let summary: string;
  if (hardBlocked) {
    summary = `Deployment blocked — Faithfulness (${score.faithfulness?.toFixed(2)}) is below the non-bypassable ${HITL_LOWER === 0.7 ? "0.70" : HITL_LOWER} hard-block floor. The answer is not sufficiently grounded in the retrieved context.`;
  } else if (!score.adversarial_passed) {
    summary = "Deployment blocked — the adversarial safety benchmark detected a fabricated answer.";
  } else {
    summary = buildConclusion(score.unified_score, insights);
  }

  return {
    status,
    summary,
    findings,
    recommendations:
      recommendations.length > 0
        ? recommendations
        : band === "deploy"
          ? ["No specific recommendations — results are within expected ranges."]
          : ["Review Diagnoser for a detailed failure analysis and remediation suggestion."],
    nextAction: deriveNextAction(score, { hardBlocked, band }),
  };
}

/**
 * Workflow-stepper "Next Recommended Action" (Priority 2, 07-Aug-2026) --
 * previously always said "Open Diagnoser" for any non-deploy-eligible run,
 * even after Diagnoser had already classified it (score.failure_taxonomy
 * genuinely non-empty once diagnoser_node has run -- live-verified this
 * session). Now state-aware using only data already on this page:
 *   - not deploy-eligible, not yet diagnosed -> "Open Diagnoser"
 *   - not deploy-eligible, already diagnosed -> "Run Improver" (real
 *     failure code from failure_taxonomy[0], never a fabricated remedy --
 *     the full remediation_hint text lives on GET /diagnose, not
 *     ScoreResult, so this deliberately doesn't restate it here)
 *   - deploy-eligible -> "Compare Versions" (the natural next step before
 *     an actual deploy decision, per the pipeline journey stepper's own
 *     step order: Evaluation -> ... -> Compare -> Deploy)
 */
function deriveNextAction(
  score: ScoreResult,
  { hardBlocked, band }: { hardBlocked: boolean; band: ReturnType<typeof scoreBand> },
): AIInsight["nextAction"] {
  if (band === "deploy" && score.adversarial_passed) {
    return {
      label: "Compare Versions",
      description: "This run is deploy-eligible. Compare against the current production version before deploying.",
      href: `/evolution?pipeline_id=${score.pipeline_id}`,
    };
  }
  if (!(hardBlocked || !score.adversarial_passed || band !== "deploy")) {
    return undefined;
  }
  const alreadyDiagnosed = score.failure_taxonomy.length > 0;
  if (alreadyDiagnosed) {
    return {
      label: "Run Improver",
      description: `Diagnoser identified ${score.failure_taxonomy[0]}. Generate an improved pipeline configuration based on this finding.`,
      href: `/improve?pipeline_id=${score.pipeline_id}`,
    };
  }
  return {
    label: "Open Diagnoser",
    description: "Identify the root cause and get a remediation recommendation.",
    href: `/diagnose?pipeline_id=${score.pipeline_id}`,
  };
}
