import { AppShell } from "@/components/layout/AppShell";
import { EmbeddingExplorerPageClient } from "@/components/embeddings/EmbeddingExplorerPageClient";

export default function EmbeddingsPage() {
  return (
    <AppShell title="Embedding Explorer">
      <EmbeddingExplorerPageClient />
    </AppShell>
  );
}
