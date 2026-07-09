import { AppShell } from "@/components/layout/AppShell";
import { AgentsHubPageClient } from "@/components/agents/AgentsHubPageClient";

export default function AgentsPage() {
  return (
    <AppShell title="Agent Control Center">
      <AgentsHubPageClient />
    </AppShell>
  );
}
