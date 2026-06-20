/**
 * Unified Score presentation logic — the single source for score colour rules.
 * Mirrors UI/UX Design System SOT §7 "Score Color Rules" exactly. Pure functions
 * (no React) so they are cheaply unit-testable — the highest bug-risk area (Dev Notes).
 */

import type { PipelineRunSummary } from "@/types";

export const HITL_LOWER = 0.7; // inclusive lower bound for HITL band
export const DEPLOY_GATE = 0.85; // >= this is deploy-eligible
export const FAITHFULNESS_HARD_BLOCK = 0.5; // < this is a non-bypassable hard block

export type ScoreBand = "deploy" | "hitl" | "retry";

/** Classify a unified score into its governance band. */
export function scoreBand(score: number): ScoreBand {
  if (score >= DEPLOY_GATE) return "deploy";
  if (score >= HITL_LOWER) return "hitl";
  return "retry";
}

/**
 * Tailwind classes for a unified-score chip. Verbatim from SOT §7:
 *   >= 0.85 → text-green-400 bg-green-900/30
 *   >= 0.70 → text-yellow-400 bg-yellow-900/30
 *   <  0.70 → text-red-400 bg-red-900/30
 */
export function scoreColorClasses(score: number): string {
  switch (scoreBand(score)) {
    case "deploy":
      return "text-green-400 bg-green-900/30";
    case "hitl":
      return "text-yellow-400 bg-yellow-900/30";
    case "retry":
      return "text-red-400 bg-red-900/30";
  }
}

/** True when faithfulness breaches the non-bypassable hard-block gate. */
export function isHardBlock(faithfulness: number): boolean {
  return faithfulness < FAITHFULNESS_HARD_BLOCK;
}

/** True when a run is awaiting human-in-the-loop approval (SOT §7 HITL queue). */
export function isHitlPending(
  run: Pick<PipelineRunSummary, "unified_score"> | null | undefined,
  approvalMode: "auto" | "hitl",
): boolean {
  if (!run) return false;
  if (approvalMode !== "hitl") return false;
  return run.unified_score >= HITL_LOWER && run.unified_score < DEPLOY_GATE;
}

/** Format a 0–1 score as a 2-dp value, or an em dash when absent. */
export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined || Number.isNaN(score)) return "—";
  return score.toFixed(2);
}
