import { AppShell } from "@/components/layout/AppShell";
import { ExperimentsPageClient } from "@/components/experiments/ExperimentsPageClient";

/**
 * /experiments -- Experiments module (F-16).
 * Server component: wraps AppShell + defers the experiment UI to the client.
 * Chapter 30 of the Frontend Engineering Handbook v2.0.
 */
export default function ExperimentsPage() {
  return (
    <AppShell title="Experiments">
      <ExperimentsPageClient />
    </AppShell>
  );
}
