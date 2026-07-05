import { AppShell } from "@/components/layout/AppShell";
import { SystemHealthPageClient } from "@/components/health/SystemHealthPageClient";

/**
 * /health — System Health Dashboard (F-19).
 * Server component: wraps AppShell + defers the live polling UI to the client.
 * Chapter 33 of the Frontend Engineering Handbook.
 */
export default function HealthPage() {
  return (
    <AppShell title="System Health">
      <SystemHealthPageClient />
    </AppShell>
  );
}
