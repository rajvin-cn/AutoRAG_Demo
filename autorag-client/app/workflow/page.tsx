import { AppShell } from "@/components/layout/AppShell";
import { WorkflowView } from "@/components/workflow/WorkflowView";

export default function WorkflowPage() {
  return (
    <AppShell title="Workflow">
      <WorkflowView />
    </AppShell>
  );
}
