import { AppShell } from "@/components/layout/AppShell";
import { ChunkExplorerPageClient } from "@/components/chunks/ChunkExplorerPageClient";

export default function ChunksPage() {
  return (
    <AppShell title="Chunk Explorer">
      <ChunkExplorerPageClient />
    </AppShell>
  );
}
