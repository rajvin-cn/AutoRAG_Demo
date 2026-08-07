import { AppShell } from "@/components/layout/AppShell";
import { AdvancedFeaturePlaceholder } from "@/components/ui/advanced-feature-placeholder";

// ChunkExplorerPageClient (components/chunks/) preserved untouched for future
// real wiring — see verification/qa/MVP_VALIDATION_HISTORY.md's Section 15 (Deferred Backend Wiring Matrix).
export default function ChunksPage() {
  return (
    <AppShell title="Chunk Explorer">
      <AdvancedFeaturePlaceholder
        feature="Chunk Explorer"
        relatedScreens={[
          { label: "Documents", href: "/documents" },
          { label: "Retrieval", href: "/retrieve" },
        ]}
      />
    </AppShell>
  );
}
