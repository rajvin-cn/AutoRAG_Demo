import { AppShell } from "@/components/layout/AppShell";
import { RetrievalPanel } from "@/components/retrieval/RetrievalPanel";

/**
 * /retrieve — Retrieval Explorer (E-10).
 * Server component: Chapter 22 (Frontend Engineering Handbook).
 * Full 4-stage retrieval visibility: rewrite → dense → BM25 → hybrid → rerank → compress.
 */
export default function RetrievePage() {
  return (
    <AppShell title="Retrieval Explorer">
      <RetrievalPanel />
    </AppShell>
  );
}
