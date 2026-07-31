import { formatConfigValue, type ProposedResult } from "@/lib/variant";
import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";
import type { ScoreResult } from "@/types";

/**
 * Improver Workspace's AI Insights (v4.0) -- summarizes the same
 * `ProposedResult` (proposed config + recommendations) the page already
 * renders (RecommendationList, ComparisonTable). Pure function, no new data
 * fetch.
 */
export function deriveImproverInsights(score: ScoreResult | null, derived: ProposedResult | null): AIInsight | null {
  if (!score || !derived) return null;

  if (derived.changedKeys.length === 0) {
    return {
      status: "info",
      summary: "No configuration changes are recommended for this pipeline's latest run.",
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
    summary: `The Improver proposes ${derived.changedKeys.length} configuration change${derived.changedKeys.length === 1 ? "" : "s"} to address ${derived.recommendations.length} detected failure${derived.recommendations.length === 1 ? "" : "s"}.`,
    findings,
    recommendations,
    nextAction: {
      label: "Queue for Evaluation",
      description: "Validate the proposed configuration before considering deployment.",
      href: "/evaluate",
    },
  };
}
