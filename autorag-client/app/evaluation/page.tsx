import { Suspense } from "react";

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
    // hideHeaderBar: EvaluationCenterClient renders its own single, shared
    // PageHeader ("Evaluation Center") across all tabs -- without this,
    // AppShell's PageHeaderBar stacked an identical duplicate title above it
    // (25-Jul-2026 fix, per external review).
    // Suspense: EvaluationCenterClient reads `?tab=` via useSearchParams
    // (25-Jul-2026, /evaluate deep-link fix) -- same requirement as
    // app/improve/page.tsx's ImproverWorkspace.
    <AppShell title="Evaluation Center" hideHeaderBar>
      <Suspense
        fallback={<div className="h-40 animate-pulse rounded-xl border border-border bg-[rgba(15,23,42,0.06)]" />}
      >
        <EvaluationCenterClient />
      </Suspense>
    </AppShell>
  );
}
