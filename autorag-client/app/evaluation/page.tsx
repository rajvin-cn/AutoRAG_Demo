import { AppShell } from "@/components/layout/AppShell";
import { EvaluationDashboard } from "@/components/evaluation/EvaluationDashboard";

/**
 * /evaluation — Evaluation Dashboard (E-11).
 * Server component: wraps AppShell + defers all interactivity to EvaluationDashboard.
 * Chapter 23 of Frontend Engineering Handbook.
 */
export default function EvaluationPage() {
  return (
    <AppShell title="Evaluation Dashboard">
      <EvaluationDashboard />
    </AppShell>
  );
}
