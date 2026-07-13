import { Suspense } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { ImproverWorkspace } from "@/components/improver/ImproverWorkspace";

/**
 * /improve — Improver Workspace (F-15).
 * Server component: wraps AppShell + defers all interactivity to ImproverWorkspace.
 * Suspense boundary is required because ImproverWorkspace reads `?pipeline_id=`
 * via useSearchParams (Diagnoser deep-link).
 */
export default function ImprovePage() {
  return (
    <AppShell title="Improver Workspace">
      <Suspense
        fallback={<div className="h-40 animate-pulse rounded-xl border border-[#E6EAF0] bg-[#F1F5F9]" />}
      >
        <ImproverWorkspace />
      </Suspense>
    </AppShell>
  );
}
