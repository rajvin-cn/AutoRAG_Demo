/**
 * Pipeline card — shows name, status badge, unified_score, version.
 * TODO (Team 9): implement — Rule 25 UI design; dark card bg #111111
 */

"use client";

import type { Pipeline } from "@/types";

interface PipelineCardProps {
  pipeline: Pipeline;
  onEvaluate: (id: string) => void;
  onDeploy: (id: string) => void;
}

// Status colors: pending=gray, running=blue, ready=green, failed=red
// Score display: show "—" when null; red text when < 0.85

export function PipelineCard({ pipeline, onEvaluate, onDeploy }: PipelineCardProps): JSX.Element {
  throw new Error("Not implemented");
}
