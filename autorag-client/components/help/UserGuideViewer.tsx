"use client";

/**
 * User Guide tab (EPIC-09 Help & Documentation, 02-Aug-2026) -- renders the
 * real `project_docs/7_UserGuide/AutoRAG_User_Guide_v1_0.md` in-app instead
 * of it only existing as an external file, per the user's explicit request
 * to move the User Guide into Help. Content is read server-side
 * (app/help/page.tsx) and passed in as a prop -- this component only renders
 * it, it never fetches or fabricates guide content itself.
 */

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download } from "lucide-react";

interface UserGuideViewerProps {
  content: string | null;
}

export function UserGuideViewer({ content }: UserGuideViewerProps) {
  if (!content) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-text-3">
        The User Guide document could not be loaded from the repository.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <div>
          <p className="text-sm font-semibold text-foreground">AutoRAG Architect — Enterprise User Guide</p>
          <p className="mt-0.5 text-xs text-text-3">v1.0 &middot; browse below, or download the source Markdown</p>
        </div>
        <a
          href="/api/help/user-guide"
          download="AutoRAG_User_Guide_v1_0.md"
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-text-2 hover:bg-accent/5"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download Markdown
        </a>
      </div>
      <div className="user-guide-prose max-h-[75vh] overflow-y-auto px-6 py-6">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
