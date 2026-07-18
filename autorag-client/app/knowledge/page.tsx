import { AppShell } from "@/components/layout/AppShell";
import { KnowledgeBasePageClient } from "@/components/knowledge/KnowledgeBasePageClient";

/**
 * /knowledge — Knowledge Base (F-18).
 * Server component: wraps AppShell + defers all interactivity to the client
 * container.
 */
export default function KnowledgePage() {
  return (
    <AppShell title="Knowledge Base" mode="builder">
      <KnowledgeBasePageClient />
    </AppShell>
  );
}
