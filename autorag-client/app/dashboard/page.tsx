import { AppShell } from "@/components/layout/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";

/**
 * /dashboard — pipeline list + KPI cards + HITL queue (E-4).
 * Server component composing the client shell + view (Rule 20: server-first).
 */
// 18-Jul-2026 review: "AI Operations Dashboard" duplicated the breadcrumb's
// own "Dashboard" segment right above it -- just "Dashboard" here, letting
// the breadcrumb carry the AutoRAG / Dashboard context.
export default function DashboardPage() {
  return (
    <AppShell title="Dashboard">
      <DashboardView />
    </AppShell>
  );
}
