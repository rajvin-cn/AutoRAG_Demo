"use client";

/**
 * Collections — Chapter 32.8. There is no backend collection concept, so rows are
 * DERIVED from document categories (lib/knowledge deriveCollections). Read-only:
 * create/merge/reindex/delete (§32.16) are omitted — no endpoints exist.
 *
 * 01-Aug-2026: added an expandable row (per direct review) listing the actual
 * documents in a collection -- uses `Collection.documents`, which is populated
 * from the same client-side `details` array already used to compute the
 * aggregate stats, so this needed no new backend call. Selecting a row (via
 * onSelect) still does its existing job of filtering the Documents/Metadata
 * tabs; expanding is a separate, additive affordance for previewing contents
 * without leaving this tab.
 */

import { Fragment, useState } from "react";
import { ChevronRight, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatBytes, STATUS_LABEL, type Collection, type IndexHealthStatus } from "@/lib/knowledge";
import { relativeTime } from "@/lib/format";

interface CollectionsTableProps {
  collections: Collection[];
  selected: string | null;
  onSelect: (name: string | null) => void;
  isLoading: boolean;
}

const STATUS_TEXT: Record<IndexHealthStatus, string> = {
  healthy: "text-green-400",
  warning: "text-amber-400",
  critical: "text-red-500",
};

export function CollectionsTable({ collections, selected, onSelect, isLoading }: CollectionsTableProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (isLoading) {
    return <Card className="h-64 animate-pulse bg-accent/5" />;
  }

  if (collections.length === 0) {
    return (
      <Card className="p-6 text-sm text-text-3">
        No categorized documents yet. Uploaded documents without a category appear under
        &quot;Uncategorized&quot; once you have at least one indexed document.
      </Card>
    );
  }

  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full text-sm">
        <caption className="sr-only">Knowledge collections derived from document categories</caption>
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-text-3">
            <th scope="col" className="w-8 px-2 py-3" />
            <th scope="col" className="px-4 py-3 font-medium">Collection</th>
            <th scope="col" className="px-4 py-3 font-medium">Docs</th>
            <th scope="col" className="px-4 py-3 font-medium">Chunks</th>
            <th scope="col" className="px-4 py-3 font-medium">Indexed</th>
            <th scope="col" className="px-4 py-3 font-medium">Storage</th>
            <th scope="col" className="px-4 py-3 font-medium">Last Updated</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {collections.map((c) => {
            const isSelected = c.name === selected;
            const isExpanded = c.name === expanded;
            return (
              <Fragment key={c.name}>
                <tr
                  onClick={() => onSelect(isSelected ? null : c.name)}
                  className={`cursor-pointer border-b border-border/50 last:border-0 transition-colors motion-safe:transition-colors hover:bg-accent/5 ${
                    isSelected ? "bg-accent/10" : ""
                  }`}
                >
                  <td className="px-2 py-3 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpanded(isExpanded ? null : c.name);
                      }}
                      aria-label={isExpanded ? `Collapse ${c.name}` : `Expand ${c.name} to see its documents`}
                      aria-expanded={isExpanded}
                      className="rounded p-0.5 text-text-3 hover:text-foreground"
                    >
                      <ChevronRight className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                    </button>
                  </td>
                  <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">
                    {c.name}
                  </th>
                  <td className="px-4 py-3 font-mono text-text-2">{c.documentCount}</td>
                  <td className="px-4 py-3 font-mono text-text-2">{c.chunkCount.toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-text-2">{c.indexedChunks.toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-text-2">{formatBytes(c.storageBytes)}</td>
                  <td className="px-4 py-3 text-text-3">{relativeTime(c.lastUpdatedAt)}</td>
                  <td className={`px-4 py-3 text-xs font-medium ${STATUS_TEXT[c.status]}`}>
                    {STATUS_LABEL[c.status]}
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="border-b border-border/50 bg-accent/5 last:border-0">
                    <td colSpan={8} className="px-4 py-3">
                      <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-3">
                        Documents in {c.name}
                      </p>
                      <ul className="space-y-1.5">
                        {c.documents.map((doc) => (
                          <li key={doc.id} className="flex items-center gap-2 text-xs text-text-2">
                            <FileText className="h-3.5 w-3.5 shrink-0 text-text-3" aria-hidden="true" />
                            <span className="truncate">{doc.file_name}</span>
                            <span className="ml-auto shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] capitalize text-text-3">
                              {doc.status}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
