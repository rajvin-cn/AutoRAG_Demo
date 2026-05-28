/**
 * Circular gauge showing Unified Score (0–1) with deploy-eligibility color.
 * TODO (Team 9): implement — green >= 0.85, amber 0.70–0.84, red < 0.70
 */

"use client";

interface ScoreGaugeProps {
  score: number | null;
  label?: string;
}

// Green: score >= 0.85 (deploy eligible)
// Amber: 0.70 <= score < 0.85 (HITL required)
// Red:   score < 0.70 (hard block)

export function ScoreGauge({ score, label }: ScoreGaugeProps): JSX.Element {
  throw new Error("Not implemented");
}
