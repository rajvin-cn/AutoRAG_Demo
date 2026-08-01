import { formatConfigValue, type ProposedResult } from "@/lib/variant";
import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";
import { formatScorePercent, isHardBlock, scoreBand } from "@/lib/score";
import type { ScoreResult } from "@/types";

/**
 * Improver Workspace's "AI Improvement Summary" (v4.0, expanded 02-Aug-2026
 * per a live-testing review asking for a banner that connects Evaluation's
 * verdict + Diagnoser's finding + Improver's proposal into one narrative,
 * instead of three disconnected cards). Summarizes the same `ProposedResult`
 * (proposed config + recommendations) the page already renders
 * (RecommendationList, ComparisonTable) plus the real deployment-gate state
 * from `score` (lib/score.ts -- same bands/thresholds as every other page).
 * Pure function, no new data fetch, no LLM call.
 */
export function deriveImproverInsights(score: ScoreResult | null, derived: ProposedResult | null): AIInsight | null {
  if (!score || !derived) return null;

  const band = score.unified_score !== null ? scoreBand(score.unified_score) : null;
  const blocked = isHardBlock(score.faithfulness);
  const deploymentContext =
    band === "deploy"
      ? `This pipeline is deploy-eligible (Unified Score ${formatScorePercent(score.unified_score)}).`
      : blocked
        ? `Deployment is hard-blocked: Faithfulness (${formatScorePercent(score.faithfulness)}) is below the non-bypassable safety floor.`
        : band === "hitl"
          ? `This run is in the HITL review band (Unified Score ${formatScorePercent(score.unified_score)}) -- deployment needs human approval.`
          : score.unified_score !== null
            ? `Unified Score (${formatScorePercent(score.unified_score)}) is below the retry threshold.`
            : "No unified score was computed for this run.";

  if (derived.changedKeys.length === 0) {
    return {
      status: "info",
      summary: `${deploymentContext} No configuration changes are recommended -- no active failures were found to derive a proposed variant from.`,
      findings: [{ text: "No active failures were found to derive a proposed variant from.", tone: "positive" }],
      recommendations: ["No action required."],
    };
  }

  const findings: AIInsightFinding[] = derived.changedKeys.map((key) => ({
    text: `${key.replace(/_/g, " ")}: proposed change to ${formatConfigValue(key, derived.proposed[key])}.`,
    tone: "warning",
  }));
  const recommendations = derived.recommendations.map((r) => r.rationale);

  return {
    status: "warning",
    summary: `${deploymentContext} The Improver proposes ${derived.changedKeys.length} configuration change${derived.changedKeys.length === 1 ? "" : "s"} to address ${derived.recommendations.length} detected failure${derived.recommendations.length === 1 ? "" : "s"}.`,
    findings,
    recommendations,
    nextAction: {
      label: "Queue for Evaluation",
      description: "Validate the proposed configuration before considering deployment.",
      href: "/evaluate",
    },
  };
}
