"use client";

/**
 * Storage Analytics — Chapter 32.14. Shows real source storage (summed file_size)
 * and the document status distribution. Vector storage, compression ratio, and
 * growth trend are not exposed by any endpoint and are intentionally omitted.
 */

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/ui/card";
import { formatBytes, type StatusSlice } from "@/lib/knowledge";

interface StorageAnalyticsProps {
  storageBytes: number;
  documentCount: number;
  chunkCount: number;
  distribution: StatusSlice[];
}

const TOOLTIP_STYLE = {
  backgroundColor: "hsl(var(--card))",
  borderColor: "rgba(15,23,42,0.1)",
  borderRadius: "6px",
  fontSize: "12px",
  color: "var(--text-1)",
};

const STATUS_COLOR: Record<string, string> = {
  indexed: "#22c55e",
  embedding: "#06b6d4",
  chunking: "#38bdf8",
  validating: "#818cf8",
  uploaded: "#a78bfa",
  failed: "#ef4444",
  archived: "#64748b",
};

export function StorageAnalytics({ storageBytes, documentCount, chunkCount, distribution }: StorageAnalyticsProps) {
  return (
    <Card className="p-5">
      <h3 className="mb-3 text-sm font-semibold text-foreground">Storage Analytics</h3>

      <dl className="mb-4 grid grid-cols-3 gap-3 border-b border-border pb-4">
        <div>
          <dt className="text-[11px] text-text-3">Storage Used</dt>
          <dd className="font-mono text-sm font-semibold text-foreground">{formatBytes(storageBytes)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-text-3">Documents</dt>
          <dd className="font-mono text-sm font-semibold text-foreground">{documentCount.toLocaleString()}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-text-3">Chunks</dt>
          <dd className="font-mono text-sm font-semibold text-foreground">{chunkCount.toLocaleString()}</dd>
        </div>
      </dl>

      {distribution.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-3">No documents to analyze.</p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={distribution} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.1)" vertical={false} />
            <XAxis dataKey="status" stroke="var(--text-3)" tick={{ fontSize: 10, fill: "var(--text-3)" }} />
            <YAxis allowDecimals={false} stroke="var(--text-3)" tick={{ fontSize: 11, fill: "var(--text-3)" }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(15,23,42,0.06)" }} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {distribution.map((slice) => (
                <Cell key={slice.status} fill={STATUS_COLOR[slice.status] ?? "#7c3aed"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
