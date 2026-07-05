import { AppShell } from "@/components/layout/AppShell";
import { DiagnoserWorkspace } from "@/components/diagnoser/DiagnoserWorkspace";

/**
 * /diagnose — Diagnoser Workspace (F-14).
 * Server component: wraps AppShell + defers all interactivity to DiagnoserWorkspace.
 * Chapter 28 of Frontend Engineering Handbook.
 */
export default function DiagnosePage() {
  return (
    <AppShell title="Diagnoser Workspace">
      <DiagnoserWorkspace />
    </AppShell>
  );
}
