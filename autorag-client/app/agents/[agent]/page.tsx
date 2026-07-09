import { AppShell } from "@/components/layout/AppShell";
import { AgentDetailPageClient } from "@/components/agents/AgentDetailPageClient";

interface Props {
  params: Promise<{ agent: string }>;
}

export default async function AgentDetailPage({ params }: Props) {
  const { agent } = await params;
  return (
    <AppShell title={`Agent: ${agent.replace(/-/g, " ")}`}>
      <AgentDetailPageClient agentId={agent} />
    </AppShell>
  );
}
