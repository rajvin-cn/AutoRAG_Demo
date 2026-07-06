"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, RefreshCw, AlertCircle, Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { usePipelines } from "@/hooks/use-pipelines";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    ready: { bg: "bg-green-500/10", text: "text-green-400", label: "Ready" },
    running: { bg: "bg-blue-500/10", text: "text-blue-400", label: "Running" },
    pending: { bg: "bg-amber-500/10", text: "text-amber-400", label: "Pending" },
    failed: { bg: "bg-red-500/10", text: "text-red-400", label: "Failed" },
    decommissioned: { bg: "bg-slate-500/10", text: "text-slate-400", label: "Archived" },
  };
  const s = map[status] ?? map["pending"];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return <span className="text-slate-500 text-sm">—</span>;
  const color = score >= 0.85 ? "text-green-400" : score >= 0.70 ? "text-amber-400" : "text-red-400";
  return <span className={`text-sm font-mono font-semibold ${color}`}>{score.toFixed(3)}</span>;
}

export default function PipelinesPage() {
  const router = useRouter();
  const { pipelines, isLoading, error, refetch } = usePipelines();

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Pipelines</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {isLoading ? "Loading…" : `${pipelines.length} active pipeline${pipelines.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={refetch}
              disabled={isLoading}
              className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              href="/configurator"
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Pipeline
            </Link>
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p className="text-sm text-red-300">{error.message}</p>
          </div>
        )}

        {/* Loading state */}
        {isLoading && pipelines.length === 0 && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && pipelines.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-4">
              <Plus className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="text-base font-semibold text-white mb-2">No pipelines yet</h3>
            <p className="text-sm text-slate-400 mb-6 max-w-xs">
              Create your first RAG pipeline using the 6-step configurator wizard.
            </p>
            <Link
              href="/configurator"
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Pipeline
            </Link>
          </div>
        )}

        {/* Pipeline table */}
        {pipelines.length > 0 && (
          <div className="rounded-xl border border-slate-700/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50 bg-slate-800/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Pipeline
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Unified Score
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Version
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Chunk Strategy
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {pipelines.map((p) => (
                  <tr
                    key={p.id}
                    className="bg-slate-900/50 hover:bg-slate-800/50 transition-colors cursor-pointer"
                    onClick={() => router.push(`/pipelines/${p.id}/history`)}
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium text-white">{p.name}</span>
                      <span className="block text-xs text-slate-500 font-mono mt-0.5">
                        {p.id.slice(0, 8)}…
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3">
                      <ScoreBadge score={p.latest_run?.unified_score ?? null} />
                    </td>
                    <td className="px-4 py-3 text-slate-300 font-mono text-xs">
                      v{p.version ?? "1.0"}
                    </td>
                    <td className="px-4 py-3 text-slate-400 capitalize">
                      {p.chunk_strategy ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/pipelines/${p.id}/history`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                      >
                        View history →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
