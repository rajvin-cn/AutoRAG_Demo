import { AppShell } from "@/components/layout/AppShell";
import { CostAnalyticsPageClient } from "@/components/cost/CostAnalyticsPageClient";

export default function CostPage() {
  return (
    <AppShell title="Cost Analytics">
      <CostAnalyticsPageClient />
    </AppShell>
  );
}
