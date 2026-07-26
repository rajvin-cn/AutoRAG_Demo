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
 * Tailwind classes for a unified-score chip — light-first palette
 * (ADR-008, frontend_design.md §2/§18 — updated 12-Jul-2026 from the
 * original dark-theme SOT values, which read as light-text-on-dark-bg
 * and were low-contrast once the app flipped to a light workspace):
 *   >= 0.85 (deploy) → emerald
 *   >= 0.70 (hitl)   → amber
 *   <  0.70 (retry)  → rose
 */
export function scoreColorClasses(score: number): string {
  switch (scoreBand(score)) {
    case "deploy":
      return "text-emerald-700 bg-emerald-50";
    case "hitl":
      return "text-amber-700 bg-amber-50";
    case "retry":
      return "text-rose-700 bg-rose-50";
  }
}

/**
 * True when faithfulness breaches the non-bypassable hard-block gate.
 * `null` (never measured) is explicitly NOT a hard block -- it's an
 * unrelated "no data yet" state, not a failed safety check (13-Jul-2026 fix:
 * `null < 0.5` coerces to `true` in JS, silently mislabeling every
 * never-evaluated run as hard-blocked).
 */
export function isHardBlock(faithfulness: number | null): boolean {
  return faithfulness !== null && faithfulness < FAITHFULNESS_HARD_BLOCK;
}

/**
 * True when a run is awaiting human-in-the-loop approval (SOT §7 HITL queue).
 * Deployment gating is a single global score formula (CLAUDE.md §9) — there is
 * no per-pipeline approval_mode on the real backend, so any run whose score
 * falls in the HITL band is pending, unconditionally.
 */
export function isHitlPending(
  run: Pick<PipelineRunSummary, "unified_score"> | null | undefined,
): boolean {
  if (!run || run.unified_score === null) return false;
  return run.unified_score >= HITL_LOWER && run.unified_score < DEPLOY_GATE;
}

/** Format a 0–1 score as a 2-dp value, or an em dash when absent. */
export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined || Number.isNaN(score)) return "—";
  return score.toFixed(2);
}

/** Format a 0–1 score as a whole-number percentage — "0.590" tells most
 * users nothing; "59%" does. */
export function formatScorePercent(score: number | null | undefined): string {
  if (score === null || score === undefined || Number.isNaN(score)) return "—";
  return `${Math.round(score * 100)}%`;
}

/** Short, honest label for a score band — never a bare number with no
 * context for what it means against the real deployment gates above. */
export function scoreBandLabel(score: number): string {
  switch (scoreBand(score)) {
    case "deploy":
      return "Deploy Ready";
    case "hitl":
      return "Needs Review";
    case "retry":
      return "Needs Improvement";
  }
}
