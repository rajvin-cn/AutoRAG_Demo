import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { DiagnoserWorkspace } from "@/components/diagnoser/DiagnoserWorkspace";

/**
 * /diagnose — Diagnoser Workspace (F-14).
 * Server component: wraps AppShell + defers all interactivity to DiagnoserWorkspace.
 * Diagnoser Workspace (F-14).
 *
 * 07-Aug-2026 real-build-verification fix: DiagnoserWorkspace calls
 * useSearchParams() internally with no Suspense boundary above it -- `next
 * dev` never surfaces this (no static prerendering), but a real `next
 * build` fails outright ("useSearchParams() should be wrapped in a
 * suspense boundary"). Same fix already applied elsewhere in this app
 * (app/configurator/page.tsx, app/evaluation/page.tsx, app/improve/page.tsx,
 * app/documents/page.tsx) -- this page was simply missed.
 */
export default function DiagnosePage() {
  return (
    <AppShell hideHeaderBar>
      <Suspense fallback={null}>
        <DiagnoserWorkspace />
      </Suspense>
    </AppShell>
  );
}
