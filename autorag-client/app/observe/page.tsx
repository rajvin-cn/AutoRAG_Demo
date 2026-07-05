import { AppShell } from "@/components/layout/AppShell";
import { ObserverDashboardClient } from "@/components/observer/ObserverDashboardClient";

/**
 * /observe — Observer Dashboard (F-21).
 * Server component: wraps AppShell + defers the monitoring UI to the client.
 * Chapter 27 of the Frontend Engineering Handbook.
 */
export default function ObservePage() {
  return (
    <AppShell title="Observer Dashboard">
      <ObserverDashboardClient />
    </AppShell>
  );
}
