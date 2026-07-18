"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import { PipelineStatusBadge } from "@/components/dashboard/PipelineStatusBadge";
import { pipelineDisplayName, relativeTime } from "@/lib/format";
import { formatScore, isHardBlock, scoreColorClasses } from "@/lib/score";
import type { PipelineStatus, PipelineWithRun } from "@/types";

type SortKey = "name" | "status" | "score" | "version" | "lastRun";
type SortDir = "asc" | "desc";

interface PipelineTableProps {
  pipelines: PipelineWithRun[];
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

const STATUS_FILTERS: Array<PipelineStatus | "all"> = [
  "all",
  "pending",
  "running",
  "ready",
  "failed",
  "decommissioned",
];

function scoreValue(p: PipelineWithRun): number {
  return p.latest_run?.unified_score ?? -1;
}

/** Sortable, filterable pipeline list. Handles loading / empty / error explicitly. */
export function PipelineTable({ pipelines, isLoading, error, onRetry }: PipelineTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PipelineStatus | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = pipelines.filter((p) => {
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      const matchesQuery = q === "" || pipelineDisplayName(p).toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    const dir = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortKey) {
        case "name":
          return dir * pipelineDisplayName(a).localeCompare(pipelineDisplayName(b));
        case "status":
          return dir * a.status.localeCompare(b.status);
        case "version":
          return dir * (a.current_version - b.current_version);
        case "lastRun":
          return dir * ((a.latest_run?.finished_at ?? "").localeCompare(b.latest_run?.finished_at ?? ""));
        case "score":
        default:
          return dir * (scoreValue(a) - scoreValue(b));
      }
    });
  }, [pipelines, query, statusFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" || key === "status" ? "asc" : "desc");
    }
  }

  if (error) {
    return (
      <Panel>
        <div className="p-8 text-center" role="alert">
          <p className="text-sm text-status-error">Failed to load pipelines: {error.message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-light"
            >
              Retry
            </button>
          )}
        </div>
      </Panel>
    );
  }

  if (isLoading) {
    return (
      <Panel>
        <div className="space-y-2 p-4" aria-busy="true" aria-label="Loading pipelines">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-md bg-white/[0.03]" />
          ))}
        </div>
      </Panel>
    );
  }

  return (
    <Panel>
      <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter pipelines…"
          aria-label="Filter pipelines by name"
          className="w-full rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none sm:max-w-xs"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as PipelineStatus | "all")}
          aria-label="Filter by status"
          className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === "all" ? "All statuses" : s}
            </option>
          ))}
        </select>
      </div>

      {rows.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-400">
          No pipelines match your filters. Create one in the{" "}
          <span className="text-[#3448C5]">Configurator</span> to get started.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-white/[0.04] text-xs font-bold uppercase tracking-wide text-slate-300">
              <tr className="border-b border-white/10">
                <Th label="Pipeline" active={sortKey === "name"} dir={sortDir} onSort={() => toggleSort("name")} />
                <Th label="Status" active={sortKey === "status"} dir={sortDir} onSort={() => toggleSort("status")} />
                <Th label="Unified Score" active={sortKey === "score"} dir={sortDir} onSort={() => toggleSort("score")} />
                <Th label="Version" active={sortKey === "version"} dir={sortDir} onSort={() => toggleSort("version")} />
                <Th label="Last Run" active={sortKey === "lastRun"} dir={sortDir} onSort={() => toggleSort("lastRun")} />
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-white/10 hover:bg-white/[0.06]">
                  <td className="px-4 py-3">
                    <p className="font-bold text-white">{p.name || `Pipeline ${p.id.slice(0, 8)}`}</p>
                    <p className="text-xs font-medium text-slate-400">v{p.current_version}</p>
                  </td>
                  <td className="px-4 py-3"><PipelineStatusBadge status={p.status} /></td>
                  <td className="px-4 py-3"><ScoreCell pipeline={p} /></td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#3448C5]">{p.current_version}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-400">{relativeTime(p.latest_run?.finished_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

function ScoreCell({ pipeline }: { pipeline: PipelineWithRun }) {
  const run = pipeline.latest_run;
  if (!run) return <span className="text-slate-500">—</span>;

  if (isHardBlock(run.faithfulness_score)) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="rounded px-2 py-0.5 text-sm font-semibold text-rose-400">{formatScore(run.unified_score)}</span>
        <span className="rounded bg-[rgba(244,63,94,0.12)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-400 ring-1 ring-inset ring-rose-500/30">Hard Block</span>
      </span>
    );
  }

  // unified_score is null when the run failed before Evaluator ever ran --
  // no color band is meaningful for a score that doesn't exist.
  if (run.unified_score === null) {
    return <span className="text-slate-500">{formatScore(run.unified_score)}</span>;
  }

  return (
    <span className={`inline-flex rounded px-2 py-0.5 text-sm font-semibold ${scoreColorClasses(run.unified_score)}`}>
      {formatScore(run.unified_score)}
    </span>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="d2-card overflow-hidden">{children}</div>;
}

interface ThProps {
  label: string;
  active: boolean;
  dir: SortDir;
  onSort: () => void;
}

function Th({ label, active, dir, onSort }: ThProps) {
  const Icon = !active ? ChevronsUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th
      className="px-4 py-3 font-medium"
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={onSort}
        className="inline-flex items-center gap-1 hover:text-white"
      >
        {label}
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </th>
  );
}
