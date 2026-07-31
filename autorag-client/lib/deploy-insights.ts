import { DEPLOY_GATE, FAITHFULNESS_HARD_BLOCK, formatScorePercent, isHardBlock, scoreBand } from "@/lib/score";
import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";
import type { ScoreResult } from "@/types";

/**
 * Approve & Deploy's AI Insights (v4.0) -- summarizes the same
 * `ScoreResult` the page already renders (ReadinessBanner, QualityGateSummary).
 * Pure function, no new data fetch.
 */
export function deriveDeployInsights(unifiedScore: number | null, score: ScoreResult | null): AIInsight | null {
  if (unifiedScore === null) return null;

  const faithfulnessBlocked = score ? isHardBlock(score.faithfulness) : false;
  const adversarialBlocked = score ? !score.adversarial_passed : false;
  const hardBlocked = faithfulnessBlocked || adversarialBlocked;
  const band = scoreBand(unifiedScore);

  const findings: AIInsightFinding[] = [
    {
      text: `Unified Score ${formatScorePercent(unifiedScore)} ${unifiedScore >= DEPLOY_GATE ? "meets" : "is below"} the ${Math.round(DEPLOY_GATE * 100)}% deployment gate.`,
      tone: unifiedScore >= DEPLOY_GATE ? "positive" : "warning",
    },
  ];
  if (score?.faithfulness != null) {
    findings.push({
      text: faithfulnessBlocked
        ? `Faithfulness ${formatScorePercent(score.faithfulness)} is below the ${Math.round(FAITHFULNESS_HARD_BLOCK * 100)}% hard floor.`
        : `Faithfulness ${formatScorePercent(score.faithfulness)} is above the hard floor.`,
      tone: faithfulnessBlocked ? "warning" : "positive",
    });
  }
  if (score) {
    findings.push({
      text: adversarialBlocked
        ? "Failed the adversarial benchmark — a fabricated answer was detected."
        : "Passed the adversarial benchmark.",
      tone: adversarialBlocked ? "warning" : "positive",
    });
  }

  const recommendations: string[] = [];
  if (hardBlocked) {
    recommendations.push(
      faithfulnessBlocked
        ? "Review retrieved context and prompt grounding before re-evaluating."
        : "Investigate the adversarial failure before re-evaluating.",
    );
  } else if (band === "hitl") {
    recommendations.push("Route this run through HITL approval before deploying.");
  } else if (band === "deploy") {
    recommendations.push("No blockers — deploy when ready.");
  } else {
    recommendations.push("Send this pipeline to the Diagnoser + Improver loop before re-evaluating.");
  }

  return {
    status: hardBlocked ? "critical" : band === "deploy" ? "healthy" : band === "hitl" ? "warning" : "critical",
    summary: hardBlocked
      ? "Deployment is blocked because one or more mandatory quality gates were not satisfied."
      : band === "deploy"
        ? "This pipeline satisfies all deployment gates and is recommended for production deployment."
        : band === "hitl"
          ? "This pipeline is in the HITL approval band — human sign-off is required before deployment."
          : "This pipeline's Unified Score is below the retry threshold — deployment is not recommended.",
    findings,
    recommendations,
    // "Deploy Pipeline" deliberately has no nextAction link here -- the real
    // action is the DeployActionButtons control already on this same page,
    // not a separate route; fabricating a link to nowhere would be worse
    // than omitting the action.
    nextAction: hardBlocked
      ? { label: "Open Diagnoser Workspace", description: "Investigate the blocking failure.", href: "/diagnose" }
      : undefined,
  };
}
