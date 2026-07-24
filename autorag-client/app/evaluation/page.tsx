import { AppShell } from "@/components/layout/AppShell";
import { EvaluationCenterClient } from "@/components/evaluation/EvaluationCenterClient";

/**
 * /evaluation — Evaluation Center (Phase 2d, 24-Jul-2026).
 * Server component: wraps AppShell + defers all interactivity to
 * EvaluationCenterClient, which tabs between the original single-question
 * Evaluation Dashboard ("Run Evaluation") and the new golden-dataset batch
 * evaluation surfaces (Overview/Batch Runs/Live Monitor/Results/Failed
 * Questions/Compare Runs/Settings). No new top-level route.
 */
export default function EvaluationPage() {
  return (
    <AppShell title="Evaluation Center">
      <EvaluationCenterClient />
    </AppShell>
  );
}
