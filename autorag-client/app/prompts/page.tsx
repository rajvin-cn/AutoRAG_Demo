import { AppShell } from "@/components/layout/AppShell";
import { AdvancedFeaturePlaceholder } from "@/components/ui/advanced-feature-placeholder";

// PromptStudioPageClient (components/prompts/) preserved untouched for future
// real wiring — see verification/qa/MVP_VALIDATION_HISTORY.md's Section 15 (Deferred Backend Wiring Matrix).
export default function PromptsPage() {
  return (
    <AppShell title="Prompt Studio">
      <AdvancedFeaturePlaceholder feature="Prompt Studio" />
    </AppShell>
  );
}
