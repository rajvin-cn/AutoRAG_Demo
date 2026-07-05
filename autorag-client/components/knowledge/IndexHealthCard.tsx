"use client";

/**
 * Index Health — Chapter 32.13. Rolled up from real DocumentDetail embedding_status
 * + indexed/failed chunk counts (lib/knowledge computeIndexHealth).
 */

import { Card } from "@/components/ui/card";
import type { IndexHealth, IndexHealthStatus } from "@/lib/knowledge";

interface IndexHealthCardProps {
  health: IndexHealth;
}

const STATUS_STYLE: Record<IndexHealthStatus, { label: string; dot: string; text: string }> = {
  healthy: { label: "Healthy", dot: "bg-green-400", text: "text-green-400" },
  warning: { label: "Warning", dot: "bg-amber-400", text: "text-amber-400" },
  critical: { label: "Critical", dot: "bg-red-400", text: "text-red-400" },
};

export function IndexHealthCard({ health }: IndexHealthCardProps) {
  const style = STATUS_STYLE[health.status];

  const rows: { label: string; value: number }[] = [
    { label: "Indexed Documents", value: health.indexedDocuments },
    { label: "Pending Documents", value: health.pendingDocuments },
    { label: "Failed Documents", value: health.failedDocuments },
    { label: "Indexed Chunks", value: health.indexedChunks },
    { label: "Failed Chunks", value: health.failedChunks },
  ];

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">Index Health</h3>
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${style.text}`}>
          <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
          {style.label}
        </span>
      </div>
      <dl className="space-y-2.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between">
            <dt className="text-xs text-slate-400">{row.label}</dt>
            <dd className="font-mono text-sm text-slate-100">{row.value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
