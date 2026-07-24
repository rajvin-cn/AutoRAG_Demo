"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Gauge,
  LayoutDashboard,
  PlayCircle,
  ListChecks,
  Activity,
  Table2,
  AlertTriangle,
  GitCompare,
  Settings2,
} from "lucide-react";

import { apiClient } from "@/services/api-client";
import type {
  BatchRun,
  BatchRunSummary,
  BatchEvaluation,
  EvaluationConfig,
  EvaluationDataset,
  EvaluationDatasetVersion,
  Pipeline,
  PipelineVersionSummary,
} from "@/types";

import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { EvaluationDashboard } from "@/components/evaluation/EvaluationDashboard";
import { EvaluationKpiStrip } from "@/components/evaluation/EvaluationKpiStrip";
import { ResultDetailDrawer } from "@/components/evaluation/golden/ResultDetailDrawer";
import { VersionHistoryTable } from "@/components/optimizer/VersionHistoryTable";

type CenterTab =
  | "overview"
  | "run"
  | "batch"
  | "live"
  | "results"
  | "failed"
  | "compare"
  | "settings";

const TABS: { key: CenterTab; label: string; icon: typeof Gauge }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "run", label: "Run Evaluation", icon: PlayCircle },
  { key: "batch", label: "Batch Runs", icon: ListChecks },
  { key: "live", label: "Live Monitor", icon: Activity },
  { key: "results", label: "Results", icon: Table2 },
  { key: "failed", label: "Failed Questions", icon: AlertTriangle },
  { key: "compare", label: "Compare Runs", icon: GitCompare },
  { key: "settings", label: "Settings", icon: Settings2 },
];

/** Evaluation Center (Phase 2d, 24-Jul-2026) -- extends the existing
 * single-question Evaluation Dashboard with golden-dataset batch evaluation.
 * No new top-level route: this replaces EvaluationDashboard as /evaluation's
 * root client component, and "Run Evaluation" preserves the original
 * single-question dashboard verbatim as one tab among several. */
const TAB_KEYS = TABS.map((t) => t.key);

export function EvaluationCenterClient() {
  // Deep-link support: /evaluate?tab=run redirects here so the "Evaluate"
  // nav item actually opens the single-question flow instead of always
  // landing on Overview (25-Jul-2026 fix, per user report -- "Evaluate"
  // is meaningless if it never opens the Run Evaluation tab).
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [tab, setTab] = useState<CenterTab>(
    initialTab && (TAB_KEYS as string[]).includes(initialTab) ? (initialTab as CenterTab) : "overview",
  );
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [pipelineId, setPipelineId] = useState<string>("");

  useEffect(() => {
    apiClient
      .listPipelines()
      .then((items) => {
        setPipelines(items);
        setPipelineId((prev) => prev || items[0]?.id || "");
      })
      .catch(() => setPipelines([]));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Quality"
        icon={Gauge}
        title="Evaluation Center"
        description="Run single questions or full golden-dataset benchmarks, monitor batch runs live, and review results against the deployment gate."
        actions={
          pipelines.length > 0 ? (
            <select
              value={pipelineId}
              onChange={(e) => setPipelineId(e.target.value)}
              aria-label="Pipeline"
              className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground"
            >
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          ) : undefined
        }
      />

      {pipelineId && <EvaluationKpiStrip pipelineId={pipelineId} />}

      <div className="flex flex-wrap gap-1 border-b border-border text-xs">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 border-b-[3px] px-3 py-2 transition-colors motion-safe:duration-150 ${
              tab === key ? "border-accent font-bold text-foreground" : "border-transparent font-medium text-text-3 hover:text-foreground"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && <OverviewTab pipelineId={pipelineId} />}
      {tab === "run" && <EvaluationDashboard />}
      {tab === "batch" && <BatchRunsTab pipelineId={pipelineId} />}
      {tab === "live" && <LiveMonitorTab pipelineId={pipelineId} />}
      {tab === "results" && <ResultsTab pipelineId={pipelineId} />}
      {tab === "failed" && <FailedQuestionsTab pipelineId={pipelineId} />}
      {tab === "compare" && <CompareRunsTab pipelineId={pipelineId} />}
      {tab === "settings" && <SettingsTab pipelineId={pipelineId} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// Overview
// ─────────────────────────────────────────────────────────────────────────

function OverviewTab({ pipelineId }: { pipelineId: string }) {
  const [runs, setRuns] = useState<BatchRun[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pipelineId) return;
    setLoading(true);
    apiClient
      .listBatchRuns({ pipelineId, status: undefined })
      .then(setRuns)
      .catch(() => setRuns([]))
      .finally(() => setLoading(false));
  }, [pipelineId]);

  const active = runs.filter((r) => r.status === "queued" || r.status === "running");
  const recent = runs.slice(0, 5);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard title="Queue Status" description="Batch runs currently queued or in progress">
        {loading && <div className="h-16 motion-safe:animate-pulse rounded-lg bg-accent/5" aria-hidden="true" />}
        {!loading && active.length === 0 && (
          <p className="text-xs text-text-3">No active batch runs.</p>
        )}
        {active.map((r) => (
          <div key={r.id} className="flex items-center justify-between border-b border-border py-2 text-xs last:border-0">
            <span className="font-mono text-text-2">{r.id.slice(0, 8)}</span>
            <StatusBadge status={r.status} />
          </div>
        ))}
      </SectionCard>

      <SectionCard title="Recent Batch Runs" description="Most recent runs for this pipeline">
        {!loading && recent.length === 0 && (
          <p className="text-xs text-text-3">No batch runs yet — start one from the Batch Runs tab.</p>
        )}
        {recent.map((r) => (
          <div key={r.id} className="flex items-center justify-between border-b border-border py-2 text-xs last:border-0">
            <span className="font-mono text-text-2">{r.id.slice(0, 8)}</span>
            <span className="text-text-3">
              {r.created_at ? new Date(r.created_at).toLocaleString() : ""}
            </span>
            <StatusBadge status={r.status} />
          </div>
        ))}
      </SectionCard>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    queued: "border-slate-400/30 bg-slate-400/10 text-text-2",
    running: "border-amber-400/30 bg-amber-400/10 text-amber-400",
    completed: "border-emerald-400/30 bg-emerald-400/10 text-emerald-400",
    cancelled: "border-slate-400/30 bg-slate-400/10 text-text-3",
    failed: "border-rose-400/30 bg-rose-400/10 text-rose-400",
  };
  return (
    <span className={`rounded-full border px-2 py-0.5 font-semibold ${styles[status] ?? styles.queued}`}>
      {status}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// Batch Runs
// ─────────────────────────────────────────────────────────────────────────

function BatchRunsTab({ pipelineId }: { pipelineId: string }) {
  const [datasets, setDatasets] = useState<EvaluationDataset[]>([]);
  const [datasetId, setDatasetId] = useState("");
  const [versions, setVersions] = useState<EvaluationDatasetVersion[]>([]);
  const [versionId, setVersionId] = useState("");
  const [configs, setConfigs] = useState<EvaluationConfig[]>([]);
  const [configId, setConfigId] = useState("");
  const [runs, setRuns] = useState<BatchRun[]>([]);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient.listDatasets().then(setDatasets).catch(() => setDatasets([]));
  }, []);

  useEffect(() => {
    if (!datasetId) return;
    apiClient.listDatasetVersions(datasetId).then(setVersions).catch(() => setVersions([]));
  }, [datasetId]);

  useEffect(() => {
    if (!pipelineId) return;
    apiClient.listEvaluationConfigs(pipelineId).then(setConfigs).catch(() => setConfigs([]));
  }, [pipelineId]);

  const refreshRuns = useCallback(() => {
    if (!pipelineId) return;
    apiClient.listBatchRuns({ pipelineId }).then(setRuns).catch(() => setRuns([]));
  }, [pipelineId]);

  useEffect(() => {
    refreshRuns();
  }, [refreshRuns]);

  const publishedVersions = versions.filter((v) => v.lifecycle_status === "published");

  const handleStart = async () => {
    if (!pipelineId || !versionId) return;
    setStarting(true);
    setError(null);
    try {
      await apiClient.startBatchRun({
        dataset_version_id: versionId,
        pipeline_id: pipelineId,
        config_id: configId || undefined,
      });
      refreshRuns();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start batch run");
    } finally {
      setStarting(false);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await apiClient.cancelBatchRun(id);
      refreshRuns();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel batch run");
    }
  };

  const handleResume = async (id: string) => {
    try {
      await apiClient.resumeBatchRun(id);
      refreshRuns();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resume batch run");
    }
  };

  return (
    <div className="space-y-4">
      <SectionCard title="Start a Batch Run" description="Run every approved golden question in a published dataset version against the selected pipeline">
        {error && (
          <div role="alert" className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={datasetId}
            onChange={(e) => {
              setDatasetId(e.target.value);
              setVersionId("");
            }}
            aria-label="Dataset"
            className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground"
          >
            <option value="">Select dataset…</option>
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={versionId}
            onChange={(e) => setVersionId(e.target.value)}
            aria-label="Dataset version"
            disabled={!datasetId}
            className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground disabled:opacity-50"
          >
            <option value="">Select published version…</option>
            {publishedVersions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.version_label}
              </option>
            ))}
          </select>
          <select
            value={configId}
            onChange={(e) => setConfigId(e.target.value)}
            aria-label="Evaluation config (optional)"
            className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground"
          >
            <option value="">Default config</option>
            {configs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        {datasetId && publishedVersions.length === 0 && (
          <p className="mt-2 text-xs text-amber-500">
            This dataset has no published version yet — publish one from the Datasets page first.
          </p>
        )}
        <button
          type="button"
          onClick={handleStart}
          disabled={starting || !versionId}
          className="mt-3 flex items-center gap-2 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-4 py-2 text-xs font-semibold text-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {starting ? "Starting…" : "Start Batch Run"}
        </button>
      </SectionCard>

      <SectionCard title="Batch Run Queue" description="All batch runs for this pipeline">
        {runs.length === 0 && <p className="text-xs text-text-3">No batch runs yet.</p>}
        <div className="space-y-2">
          {runs.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs">
              <span className="font-mono text-text-2">{r.id.slice(0, 8)}</span>
              <StatusBadge status={r.status} />
              <span className="text-text-3">
                {r.created_at ? new Date(r.created_at).toLocaleString() : ""}
              </span>
              <div className="flex gap-3">
                {(r.status === "queued" || r.status === "running") && (
                  <button onClick={() => handleCancel(r.id)} className="font-semibold text-rose-400 hover:underline">
                    Cancel
                  </button>
                )}
                {r.status === "failed" && (
                  <button onClick={() => handleResume(r.id)} className="font-semibold text-indigo-300 hover:underline">
                    Resume
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// Live Monitor
// ─────────────────────────────────────────────────────────────────────────

function LiveMonitorTab({ pipelineId }: { pipelineId: string }) {
  const [runs, setRuns] = useState<BatchRun[]>([]);
  const [selectedRunId, setSelectedRunId] = useState("");
  const [results, setResults] = useState<BatchEvaluation[]>([]);

  useEffect(() => {
    if (!pipelineId) return;
    apiClient
      .listBatchRuns({ pipelineId, status: "running" })
      .then((items) => {
        setRuns(items);
        setSelectedRunId((prev) => prev || items[0]?.id || "");
      })
      .catch(() => setRuns([]));
  }, [pipelineId]);

  useEffect(() => {
    if (!selectedRunId) return;
    const poll = () => apiClient.listBatchRunResults(selectedRunId).then(setResults).catch(() => {});
    poll();
    const interval = setInterval(poll, 4000);
    return () => clearInterval(interval);
  }, [selectedRunId]);

  return (
    <SectionCard
      title="Live Monitor"
      description="Poll a running batch run's per-question progress"
      actions={
        <select
          value={selectedRunId}
          onChange={(e) => setSelectedRunId(e.target.value)}
          aria-label="Running batch run"
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground"
        >
          <option value="">Select a running batch run…</option>
          {runs.map((r) => (
            <option key={r.id} value={r.id}>
              {r.id.slice(0, 8)}
            </option>
          ))}
        </select>
      }
    >
      {!selectedRunId && <p className="text-xs text-text-3">No batch run currently running for this pipeline.</p>}
      <div className="space-y-1">
        {results.map((r) => (
          <div key={r.id} className="flex items-center justify-between border-b border-border py-1.5 text-xs last:border-0">
            <span className="font-mono text-text-3">{r.golden_question_id.slice(0, 8)}</span>
            <StatusBadge status={r.status} />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// Results
// ─────────────────────────────────────────────────────────────────────────

function ResultsTab({ pipelineId }: { pipelineId: string }) {
  const [runs, setRuns] = useState<BatchRun[]>([]);
  const [selectedRunId, setSelectedRunId] = useState("");
  const [summary, setSummary] = useState<BatchRunSummary | null>(null);
  const [results, setResults] = useState<BatchEvaluation[]>([]);
  const [drawerId, setDrawerId] = useState<string | null>(null);

  useEffect(() => {
    if (!pipelineId) return;
    apiClient
      .listBatchRuns({ pipelineId, status: "completed" })
      .then((items) => {
        setRuns(items);
        setSelectedRunId((prev) => prev || items[0]?.id || "");
      })
      .catch(() => setRuns([]));
  }, [pipelineId]);

  useEffect(() => {
    if (!selectedRunId) return;
    apiClient.getBatchRun(selectedRunId).then(setSummary).catch(() => setSummary(null));
    apiClient.listBatchRunResults(selectedRunId).then(setResults).catch(() => setResults([]));
  }, [selectedRunId]);

  return (
    <div className="space-y-4">
      <SectionCard
        title="Results"
        description="Completed batch run results — click a row for detail"
        actions={
          <select
            value={selectedRunId}
            onChange={(e) => setSelectedRunId(e.target.value)}
            aria-label="Completed batch run"
            className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground"
          >
            <option value="">Select a completed batch run…</option>
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id.slice(0, 8)} — {r.created_at ? new Date(r.created_at).toLocaleDateString() : ""}
              </option>
            ))}
          </select>
        }
      >
        {summary && (
          <div className="mb-3 flex items-center gap-4 text-xs text-text-3">
            <span>
              Average Unified Score:{" "}
              <strong className="text-foreground">
                {summary.summary.average_unified_score !== null
                  ? summary.summary.average_unified_score.toFixed(3)
                  : "—"}
              </strong>
            </span>
            <span>{summary.summary.low_score_count} below 0.70</span>
          </div>
        )}
        {results.length === 0 && <p className="text-xs text-text-3">No results for this run.</p>}
        <div className="space-y-1">
          {results.map((r) => (
            <button
              key={r.id}
              onClick={() => setDrawerId(r.id)}
              className="flex w-full items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-left text-xs hover:bg-accent/5"
            >
              <span className="font-mono text-text-3">{r.golden_question_id.slice(0, 8)}</span>
              <StatusBadge status={r.status} />
              <span className="font-mono text-foreground">
                {r.unified_score !== null ? r.unified_score.toFixed(3) : "—"}
              </span>
            </button>
          ))}
        </div>
      </SectionCard>

      <ResultDetailDrawer batchEvaluationId={drawerId} onClose={() => setDrawerId(null)} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// Failed Questions
// ─────────────────────────────────────────────────────────────────────────

function FailedQuestionsTab({ pipelineId }: { pipelineId: string }) {
  const [runs, setRuns] = useState<BatchRun[]>([]);
  const [selectedRunId, setSelectedRunId] = useState("");
  const [summary, setSummary] = useState<BatchRunSummary | null>(null);
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pipelineId) return;
    apiClient
      .listBatchRuns({ pipelineId, status: "completed" })
      .then((items) => {
        setRuns(items);
        setSelectedRunId((prev) => prev || items[0]?.id || "");
      })
      .catch(() => setRuns([]));
  }, [pipelineId]);

  useEffect(() => {
    if (!selectedRunId) return;
    apiClient.getBatchRun(selectedRunId).then(setSummary).catch(() => setSummary(null));
  }, [selectedRunId]);

  const handleReview = async (id: string, reviewStatus: "approved" | "rejected") => {
    try {
      await apiClient.reviewBatchResult(id, { review_status: reviewStatus });
      const s = await apiClient.getBatchRun(selectedRunId);
      setSummary(s);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to review result");
    }
  };

  return (
    <SectionCard
      title="Failed Questions"
      description="Worst-scoring questions from a completed batch run, with a human-review workflow"
      actions={
        <select
          value={selectedRunId}
          onChange={(e) => setSelectedRunId(e.target.value)}
          aria-label="Completed batch run"
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground"
        >
          <option value="">Select a completed batch run…</option>
          {runs.map((r) => (
            <option key={r.id} value={r.id}>
              {r.id.slice(0, 8)}
            </option>
          ))}
        </select>
      }
    >
      {error && (
        <div role="alert" className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}
      {summary && summary.worst_scoring.length === 0 && (
        <p className="text-xs text-text-3">No low-scoring questions in this run.</p>
      )}
      <div className="space-y-2">
        {summary?.worst_scoring.map((r) => (
          <div key={r.id} className="rounded-lg border border-rose-400/20 bg-rose-500/5 px-3 py-2 text-xs">
            <div className="flex items-center justify-between">
              <button onClick={() => setDrawerId(r.id)} className="font-mono text-text-2 hover:underline">
                {r.golden_question_id.slice(0, 8)}
              </button>
              <span className="font-mono font-bold text-rose-400">
                {r.unified_score !== null ? r.unified_score.toFixed(3) : "—"}
              </span>
            </div>
            {r.review_status === "unreviewed" && (
              <div className="mt-2 flex gap-3">
                <button onClick={() => handleReview(r.id, "approved")} className="font-semibold text-emerald-500 hover:underline">
                  Approve
                </button>
                <button onClick={() => handleReview(r.id, "rejected")} className="font-semibold text-rose-500 hover:underline">
                  Reject
                </button>
              </div>
            )}
            {r.review_status !== "unreviewed" && (
              <span className="mt-1 inline-block text-text-3">reviewed: {r.review_status}</span>
            )}
          </div>
        ))}
      </div>

      <ResultDetailDrawer batchEvaluationId={drawerId} onClose={() => setDrawerId(null)} />
    </SectionCard>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// Compare Runs — reuses VersionHistoryTable, not duplicated
// ─────────────────────────────────────────────────────────────────────────

function CompareRunsTab({ pipelineId }: { pipelineId: string }) {
  const [versions, setVersions] = useState<PipelineVersionSummary[]>([]);
  const [currentVersion, setCurrentVersion] = useState(1);

  useEffect(() => {
    if (!pipelineId) return;
    apiClient
      .listPipelineVersions(pipelineId)
      .then((res) => setVersions(res.versions))
      .catch(() => setVersions([]));
    apiClient
      .getPipeline(pipelineId)
      .then((detail) => setCurrentVersion(detail.pipeline.current_version ?? 1))
      .catch(() => {});
  }, [pipelineId]);

  return (
    <SectionCard title="Compare Runs" description="Version history for the selected pipeline — same table as the Evolution page">
      <VersionHistoryTable pipelineId={pipelineId} versions={versions} currentVersion={currentVersion} />
    </SectionCard>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// Settings — EvaluationConfig CRUD
// ─────────────────────────────────────────────────────────────────────────

function SettingsTab({ pipelineId }: { pipelineId: string }) {
  const [configs, setConfigs] = useState<EvaluationConfig[]>([]);
  const [name, setName] = useState("");
  const [topK, setTopK] = useState("");
  const [chunkSize, setChunkSize] = useState("");
  const [creating, setCreating] = useState(false);

  const refresh = useCallback(() => {
    apiClient.listEvaluationConfigs(pipelineId || undefined).then(setConfigs).catch(() => setConfigs([]));
  }, [pipelineId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setCreating(true);
    try {
      await apiClient.createEvaluationConfig({
        name: name.trim(),
        pipeline_id: pipelineId || undefined,
        top_k: topK ? Number(topK) : undefined,
        chunk_size: chunkSize ? Number(chunkSize) : undefined,
      });
      setName("");
      setTopK("");
      setChunkSize("");
      refresh();
    } finally {
      setCreating(false);
    }
  };

  return (
    <SectionCard title="Evaluation Configs" description="Persisted, reusable batch-run configuration — a new row is created rather than editing in place, so past runs stay reproducible">
      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Config name"
          className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder-muted-foreground"
        />
        <input
          value={topK}
          onChange={(e) => setTopK(e.target.value)}
          placeholder="top_k"
          type="number"
          className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder-muted-foreground"
        />
        <input
          value={chunkSize}
          onChange={(e) => setChunkSize(e.target.value)}
          placeholder="chunk_size"
          type="number"
          className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder-muted-foreground"
        />
        <button
          type="button"
          onClick={handleCreate}
          disabled={creating || !name.trim()}
          className="rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-300 disabled:opacity-50"
        >
          {creating ? "Saving…" : "Create Config"}
        </button>
      </div>

      {configs.length === 0 && <p className="text-xs text-text-3">No saved configs yet.</p>}
      <div className="space-y-1">
        {configs.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs">
            <span className="text-foreground">{c.name}</span>
            <span className="text-text-3">
              top_k={c.top_k ?? "—"} · chunk_size={c.chunk_size ?? "—"}
            </span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
