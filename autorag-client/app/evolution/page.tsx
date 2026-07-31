import { AppShell } from "@/components/layout/AppShell";
import { PipelineEvolutionWorkspace } from "@/components/optimizer/PipelineEvolutionWorkspace";

export default function EvolutionPage() {
  return (
    <AppShell hideHeaderBar>
      <PipelineEvolutionWorkspace />
    </AppShell>
  );
}
