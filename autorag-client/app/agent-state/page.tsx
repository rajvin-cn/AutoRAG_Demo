import { AppShell } from "@/components/layout/AppShell";
import { AgentStatePageClient } from "@/components/agent-state/AgentStatePageClient";

export default function AgentStatePage() {
  return (
    <AppShell title="Agent State Viewer">
      <AgentStatePageClient />
    </AppShell>
  );
}
