import { AppShell } from "@/components/layout/AppShell";
import { ExperimentsPageClient } from "@/components/experiments/ExperimentsPageClient";

/**
 * /experiments -- Experiments module (F-16).
 * Server component: wraps AppShell + defers the experiment UI to the client.
 * Experiments comparison (F-16).
 */
export default function ExperimentsPage() {
  return (
    <AppShell title="Experiments" hideHeaderBar>
      <ExperimentsPageClient />
    </AppShell>
  );
}
