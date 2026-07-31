import { AppShell } from "@/components/layout/AppShell";
import { WorkspaceHero } from "@/components/layout/WorkspaceHero";
import { HelpPageClient } from "@/components/help/HelpPageClient";

/**
 * /help — a static documentation page, not an operational workspace. It has
 * no live pipeline/evaluation/deployment data of its own, so the right panel
 * shows fixed platform facts ("About This Platform") rather than forcing an
 * invented live metric onto a page that genuinely doesn't have one.
 */
export default function HelpPage() {
  return (
    <AppShell hideHeaderBar>
      <div className="space-y-6">
        <WorkspaceHero
          category="System"
          title="Help & Documentation"
          description="AutoRAG Architect v4.0 — Enterprise Autonomous RAG Platform. Learn how to build, evaluate, improve, and deploy RAG pipelines."
          snapshotTitle="About This Platform"
          metrics={[
            { label: "Version", value: "v4.0" },
            { label: "Autonomous Agents", value: 9 },
            { label: "LLM Providers", value: 3 },
          ]}
        />
        <HelpPageClient />
      </div>
    </AppShell>
  );
}
