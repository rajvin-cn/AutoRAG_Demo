import { AppShell } from "@/components/layout/AppShell";
import { PromptStudioPageClient } from "@/components/prompts/PromptStudioPageClient";

export default function PromptsPage() {
  return (
    <AppShell title="Prompt Studio">
      <PromptStudioPageClient />
    </AppShell>
  );
}
