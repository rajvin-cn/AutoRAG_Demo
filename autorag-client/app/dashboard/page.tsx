import { AppShell } from "@/components/layout/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";

/**
 * /dashboard — pipeline list + KPI cards + HITL queue (E-4).
 * Server component composing the client shell + view (Rule 20: server-first).
 */
export default function DashboardPage() {
  return (
    <AppShell title="Dashboard" description="Manage autonomous RAG pipelines and monitor platform activity.">
      <DashboardView />
    </AppShell>
  );
}
