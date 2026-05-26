/**
 * /evaluate — start 3-layer evaluation; show live agent progress via AgentStatus.
 * TODO (Team 9): implement — client component; polls job status
 * Spec: .claude/specs/frontend.md § evaluation page
 */

"use client";

// Layout: pipeline selector → start eval button → AgentStatus live view → ScoreGauge
// On complete: show ScoreResult breakdown (recall, quality, faithfulness, adversarial)
// Faithfulness hard-block warning: red banner if faithfulness < 0.5

export default function EvaluatePage(): JSX.Element {
  throw new Error("Not implemented");
}
