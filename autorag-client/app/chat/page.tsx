import { AppShell } from "@/components/layout/AppShell";
import { AdvancedFeaturePlaceholder } from "@/components/ui/advanced-feature-placeholder";

// ChatPageClient (components/chat/) preserved untouched for future real
// wiring — see verification/qa/MVP_VALIDATION_HISTORY.md's Section 15 (Deferred Backend Wiring Matrix).
export default function ChatPage() {
  return (
    <AppShell title="AI Chat Playground">
      <AdvancedFeaturePlaceholder
        feature="AI Chat Playground"
        relatedScreens={[{ label: "Retrieval", href: "/retrieve" }]}
      />
    </AppShell>
  );
}
