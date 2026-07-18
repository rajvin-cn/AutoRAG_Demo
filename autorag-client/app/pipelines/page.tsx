"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, RefreshCw, AlertCircle, Loader2, Upload, Settings2, Gauge, Rocket } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { usePipelines } from "@/hooks/use-pipelines";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    ready: { bg: "bg-emerald-50", text: "text-emerald-700", label: "Ready" },
    running: { bg: "bg-blue-50", text: "text-blue-700", label: "Running" },
    pending: { bg: "bg-amber-50", text: "text-amber-700", label: "Pending" },
    failed: { bg: "bg-rose-50", text: "text-rose-700", label: "Failed" },
    decommissioned: { bg: "bg-[rgba(255,255,255,0.06)]", text: "text-slate-400", label: "Archived" },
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
  if (score === null) return <span className="text-[#98A2B3] text-sm">—</span>;
  const color = score >= 0.85 ? "text-emerald-700" : score >= 0.70 ? "text-amber-700" : "text-rose-700";
  return <span className={`text-sm font-mono font-semibold ${color}`}>{score.toFixed(3)}</span>;
}

const STEPS = [
  { icon: Upload,    label: "Upload documents",       desc: "PDF, DOCX, TXT — any format" },
  { icon: Settings2, label: "Configure retrieval",    desc: "Chunking strategy + embedding" },
  { icon: Gauge,     label: "Run evaluation",         desc: "Unified Score gate ≥ 0.85" },
  { icon: Rocket,    label: "Deploy to production",   desc: "Blue-green with auto-rollback" },
];

export default function PipelinesPage() {
  const router = useRouter();
  const { pipelines, isLoading, error, refetch } = usePipelines();

  const active   = pipelines.filter((p) => p.status === "ready").length;
  const failed   = pipelines.filter((p) => p.status === "failed").length;
  const archived = pipelines.filter((p) => p.status === "decommissioned").length;

  return (
    <AppShell title="Pipelines">
      <div className="space-y-6">

        {/* Page header with mini-stats */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Pipelines</h1>
            <p className="mt-1 text-sm text-slate-400">
              Build, monitor and deploy enterprise RAG pipelines.
            </p>
            {!isLoading && (
              <div className="mt-3 flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-status-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
                  {active} Active
                </span>
                <span className="flex items-center gap-1.5 text-status-error">
                  <span className="h-1.5 w-1.5 rounded-full bg-status-error" />
                  {failed} Failed
                </span>
                <span className="flex items-center gap-1.5 text-[#98A2B3]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#98A2B3]" />
                  {archived} Archived
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={refetch}
              disabled={isLoading}
              className="flex items-center gap-2 px-3 py-2 text-sm text-slate-400 bg-white hover:bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.1)] rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              href="/configurator"
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-light rounded-lg transition-all shadow-lg shadow-accent/20 hover:shadow-accent/40"
            >
              <Plus className="w-4 h-4" />
              New Pipeline
            </Link>
          </div>
        </div>

        {/* Error state — soft inline warning, not a scary red banner */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-800">Could not load pipelines</p>
              <p className="text-slate-400 mt-0.5">Your session may have expired. &nbsp;
                <Link href="/login" className="text-accent underline underline-offset-2">Sign in again</Link>
              </p>
            </div>
          </div>
        )}

        {/* Loading state */}
        {isLoading && pipelines.length === 0 && (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-7 h-7 text-accent-light animate-spin" />
          </div>
        )}

        {/* Empty state — onboarding card */}
        {!isLoading && !error && pipelines.length === 0 && (
          <div className="rounded-2xl border border-[rgba(255,255,255,0.1)] bg-white overflow-hidden">
            {/* Card top accent */}
            <div className="h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />

            <div className="px-8 py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 ring-1 ring-accent/30 mb-5">
                <Rocket className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-lg font-bold text-white">No pipelines yet</h3>
              <p className="mt-2 text-sm text-slate-400 max-w-sm mx-auto">
                Create your first RAG pipeline and start evaluating retrieval quality with the 9-agent autonomous loop.
              </p>

              {/* Steps */}
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 text-left">
                {STEPS.map((step, i) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.label} className="rounded-xl border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.04)] p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-[#98A2B3] tabular">{String(i + 1).padStart(2, "0")}</span>
                        <Icon className="w-3.5 h-3.5 text-accent" />
                      </div>
                      <p className="text-xs font-semibold text-white">{step.label}</p>
                      <p className="text-[11px] text-slate-400">{step.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-center gap-3">
                <Link
                  href="/configurator"
                  className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-light rounded-lg transition-all shadow-lg shadow-accent/25 hover:shadow-accent/40"
                >
                  <Plus className="w-4 h-4" />
                  Create Pipeline
                </Link>
                <Link
                  href="/documents"
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-400 bg-white border border-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.04)] rounded-lg transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Upload Documents
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Pipeline table */}
        {pipelines.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-[rgba(255,255,255,0.1)]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.04)]">
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[#98A2B3]">Pipeline</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[#98A2B3]">Status</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[#98A2B3]">Unified Score</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[#98A2B3]">Version</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[#98A2B3]">Chunk Strategy</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[#98A2B3]">Created</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(255,255,255,0.1)]">
                {pipelines.map((p) => (
                  <tr
                    key={p.id}
                    className="bg-white hover:bg-[rgba(255,255,255,0.04)] transition-colors cursor-pointer"
                    onClick={() => router.push(`/pipelines/${p.id}/history`)}
                  >
                    <td className="px-4 py-3.5">
                      <span className="font-medium text-white">{p.name}</span>
                      <span className="block text-xs text-[#98A2B3] font-mono mt-0.5">
                        {p.id.slice(0, 8)}&hellip;
                      </span>
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3.5"><ScoreBadge score={p.latest_run?.unified_score ?? null} /></td>
                    <td className="px-4 py-3.5 text-slate-400 font-mono text-xs">v{p.current_version}</td>
                    <td className="px-4 py-3.5 text-slate-400 capitalize">{p.chunk_strategy ?? "—"}</td>
                    <td className="px-4 py-3.5 text-[#98A2B3] text-xs">
                      {p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/pipelines/${p.id}/history`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs text-accent hover:text-accent-light font-medium"
                      >
                        History &rarr;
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
