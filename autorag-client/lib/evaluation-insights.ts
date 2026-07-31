import { DEPLOY_GATE, buildConclusion, deriveInsights, deriveRecommendations, isHardBlock } from "@/lib/score";
import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";
import type { BatchRunSummary } from "@/types";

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
