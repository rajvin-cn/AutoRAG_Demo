import { readFile } from "node:fs/promises";
import path from "node:path";

import { AppShell } from "@/components/layout/AppShell";
import { WorkspaceHero } from "@/components/layout/WorkspaceHero";
import { HelpPageClient } from "@/components/help/HelpPageClient";

/**
 * /help — a static documentation page, not an operational workspace. It has
 * no live pipeline/evaluation/deployment data of its own, so the right panel
 * shows fixed platform facts ("About This Platform") rather than forcing an
 * invented live metric onto a page that genuinely doesn't have one.
 *
 * User Guide content (02-Aug-2026): read server-side from the real
 * project_docs/7_UserGuide/AutoRAG_User_Guide_v1_0.md and passed down --
 * moves the guide into the in-app Help experience per explicit user request,
 * rather than it only existing as an external file.
 */
export default async function HelpPage() {
  let userGuideContent: string | null = null;
  try {
    const filePath = path.join(process.cwd(), "..", "project_docs", "7_UserGuide", "AutoRAG_User_Guide_v1_0.md");
    userGuideContent = await readFile(filePath, "utf-8");
  } catch {
    userGuideContent = null;
  }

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
        <HelpPageClient userGuideContent={userGuideContent} />
      </div>
    </AppShell>
  );
}
