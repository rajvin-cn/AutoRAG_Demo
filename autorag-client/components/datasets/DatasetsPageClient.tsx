"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, Plus, Tag, CheckCircle2, XCircle, History } from "lucide-react";

import { apiClient } from "@/services/api-client";
import type {
  DatasetStatistics,
  EvaluationDataset,
  EvaluationDatasetVersion,
  GoldenQuestion,
  QuestionReviewStatus,
} from "@/types";

import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { ImportExportTab } from "@/components/datasets/ImportExportTab";

type Tab = "questions" | "versions" | "statistics" | "import";

const REVIEW_BADGE: Record<QuestionReviewStatus, string> = {
  draft: "text-text-3 bg-white/5 border-border",
  under_review: "text-amber-600 bg-amber-50 border-amber-200",
  approved: "text-emerald-600 bg-emerald-50 border-emerald-200",
  rejected: "text-rose-600 bg-rose-50 border-rose-200",
  archived: "text-text-3 bg-white/5 border-border",
};

export function DatasetsPageClient() {
  const [datasets, setDatasets] = useState<EvaluationDataset[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await apiClient.listDatasets();
      setDatasets(items);
      setSelectedId((prev) => prev ?? items[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load datasets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleCreate = async () => {
    const name = newName.trim();
    if (!name) return;
    setCreating(true);
    try {
      const { dataset } = await apiClient.createDataset({ name });
      setNewName("");
      await refresh();
      setSelectedId(dataset.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create dataset");
    } finally {
      setCreating(false);
    }
  };

  const selected = datasets.find((d) => d.id === selectedId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Evaluation Center"
        icon={Database}
        title="Evaluation Datasets"
        description="Curated, versioned golden-question benchmarks — run the same questions against every pipeline version for an objective comparison."
      />

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        {/* Dataset list */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="New dataset name…"
              aria-label="New dataset name"
              className="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating || !newName.trim()}
              className="flex items-center gap-1 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add
            </button>
          </div>

          {loading && (
            <div className="space-y-2" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-14 motion-safe:animate-pulse rounded-lg bg-accent/5" />
              ))}
            </div>
          )}

          {!loading && datasets.length === 0 && (
            <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-xs text-text-3">
              No evaluation datasets yet. Create one above to start building a golden-question
              benchmark.
            </p>
          )}

          {datasets.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedId(d.id)}
              className={`flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left ${
                d.id === selectedId
                  ? "border-indigo-400/40 bg-indigo-500/10"
                  : "border-border bg-card hover:bg-accent/5"
              }`}
            >
              <Database className="h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-foreground">{d.name}</div>
                <div className="truncate text-[11px] text-text-3">
                  {d.domain ?? "No domain"} · {d.status}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Dataset detail */}
        {selected ? (
          <DatasetDetail key={selected.id} dataset={selected} />
        ) : (
          !loading && (
            <SectionCard>
              <p className="py-8 text-center text-sm text-text-3">
                Select a dataset on the left, or create one to get started.
              </p>
            </SectionCard>
          )
        )}
      </div>
    </div>
  );
}

function DatasetDetail({ dataset }: { dataset: EvaluationDataset }) {
  const [tab, setTab] = useState<Tab>("questions");
  const [versions, setVersions] = useState<EvaluationDatasetVersion[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<GoldenQuestion[]>([]);
  const [stats, setStats] = useState<DatasetStatistics | null>(null);
  const [loadingVersions, setLoadingVersions] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadVersions = useCallback(async () => {
    setLoadingVersions(true);
    try {
      const items = await apiClient.listDatasetVersions(dataset.id);
      setVersions(items);
      setSelectedVersionId((prev) => prev ?? items[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load versions");
    } finally {
      setLoadingVersions(false);
    }
  }, [dataset.id]);

  useEffect(() => {
    void loadVersions();
  }, [loadVersions]);

  const loadQuestions = useCallback(async () => {
    if (!selectedVersionId) return;
    setLoadingQuestions(true);
    try {
      const items = await apiClient.listGoldenQuestions(selectedVersionId);
      setQuestions(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load questions");
    } finally {
      setLoadingQuestions(false);
    }
  }, [selectedVersionId]);

  useEffect(() => {
    void loadQuestions();
  }, [loadQuestions]);

  useEffect(() => {
    apiClient
      .getDatasetStatistics(dataset.id)
      .then(setStats)
      .catch(() => setStats(null));
  }, [dataset.id, questions.length]);

  const selectedVersion = versions.find((v) => v.id === selectedVersionId) ?? null;
  const isPublished = selectedVersion?.lifecycle_status === "published";

  const handleAddQuestion = async () => {
    const question = newQuestion.trim();
    if (!question || !selectedVersionId) return;
    try {
      await apiClient.createGoldenQuestion({
        dataset_version_id: selectedVersionId,
        question,
        reference_answer: newAnswer.trim() || undefined,
      });
      setNewQuestion("");
      setNewAnswer("");
      await loadQuestions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add question");
    }
  };

  const handleReview = async (questionId: string, reviewStatus: QuestionReviewStatus) => {
    try {
      await apiClient.reviewGoldenQuestion(questionId, reviewStatus);
      await loadQuestions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to review question");
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const v = await apiClient.publishDatasetVersion(dataset.id, { copy_from_latest: true });
      await loadVersions();
      setSelectedVersionId(v.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish new version");
    } finally {
      setPublishing(false);
    }
  };

  const handleSetLifecycle = async (status: "published" | "archived") => {
    if (!selectedVersionId) return;
    try {
      await apiClient.updateDatasetVersionStatus(selectedVersionId, status);
      await loadVersions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update version status");
    }
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title={dataset.name}
        description={dataset.description ?? undefined}
        actions={
          <div className="flex items-center gap-2">
            {selectedVersion && (
              <select
                value={selectedVersionId ?? ""}
                onChange={(e) => setSelectedVersionId(e.target.value)}
                aria-label="Dataset version"
                className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground"
              >
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.version_label} — {v.lifecycle_status}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="flex items-center gap-1 rounded-lg border border-border bg-accent/5 px-3 py-1.5 text-xs font-semibold text-text-2 disabled:opacity-50"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              {publishing ? "Publishing…" : "Publish new version"}
            </button>
          </div>
        }
      >
        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        {selectedVersion && (
          <div className="mb-4 flex items-center gap-3 text-xs text-text-3">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                isPublished
                  ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                  : "border-border bg-white/5 text-text-3"
              }`}
            >
              {selectedVersion.lifecycle_status}
            </span>
            {selectedVersion.lifecycle_status === "draft" && (
              <button
                type="button"
                onClick={() => handleSetLifecycle("published")}
                className="font-semibold text-indigo-300 hover:underline"
              >
                Mark published
              </button>
            )}
            {selectedVersion.lifecycle_status === "published" && (
              <button
                type="button"
                onClick={() => handleSetLifecycle("archived")}
                className="font-semibold text-text-3 hover:underline"
              >
                Archive
              </button>
            )}
            <span className="text-text-3">
              Only <strong>published</strong> versions are selectable for a batch run.
            </span>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-4 flex gap-1 border-b border-border text-xs">
          {(
            [
              ["questions", "Golden Questions"],
              ["versions", "Versions"],
              ["statistics", "Statistics"],
              ["import", "Import / Export"],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`border-b-[3px] px-3 py-2 transition-colors motion-safe:duration-150 ${
                tab === key ? "border-accent font-bold text-foreground" : "border-transparent font-medium text-text-3 hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "questions" && (
          <div className="space-y-3">
            {!isPublished && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                This version is {selectedVersion?.lifecycle_status ?? "unpublished"} — questions can
                still be edited, but a batch run requires the version to be published.
              </div>
            )}

            <div className="flex flex-col gap-2 rounded-lg border border-border bg-accent/5 p-3">
              <input
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="New golden question…"
                className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Reference answer (optional — feeds answer_correctness + recall metrics)"
                  className="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  disabled={!newQuestion.trim()}
                  className="flex items-center gap-1 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add
                </button>
              </div>
            </div>

            {loadingQuestions && (
              <div className="h-24 motion-safe:animate-pulse rounded-lg bg-accent/5" aria-hidden="true" />
            )}

            {!loadingQuestions && questions.length === 0 && (
              <p className="py-6 text-center text-xs text-text-3">
                No golden questions in this version yet.
              </p>
            )}

            <div className="space-y-2">
              {questions.map((q) => (
                <div key={q.id} className="rounded-lg border border-border bg-card px-3 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-foreground">{q.question}</p>
                      {q.reference_answer && (
                        <p className="mt-1 text-xs text-text-3">Expected: {q.reference_answer}</p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${REVIEW_BADGE[q.review_status]}`}
                    >
                      {q.review_status}
                    </span>
                  </div>
                  {q.review_status !== "approved" && q.review_status !== "rejected" && (
                    <div className="mt-2 flex gap-3 text-[11px]">
                      <button
                        onClick={() => handleReview(q.id, "approved")}
                        className="flex items-center gap-1 font-semibold text-emerald-500 hover:underline"
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Approve
                      </button>
                      <button
                        onClick={() => handleReview(q.id, "rejected")}
                        className="flex items-center gap-1 font-semibold text-rose-500 hover:underline"
                      >
                        <XCircle className="h-3 w-3" aria-hidden="true" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "versions" && (
          <div className="space-y-2">
            {loadingVersions && (
              <div className="h-24 motion-safe:animate-pulse rounded-lg bg-accent/5" aria-hidden="true" />
            )}
            {versions.map((v) => (
              <div
                key={v.id}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-xs ${
                  v.id === selectedVersionId
                    ? "border-indigo-400/40 bg-indigo-500/10"
                    : "border-border bg-card"
                }`}
              >
                <span className="w-14 font-mono font-bold text-foreground">{v.version_label}</span>
                <span className="w-24 text-text-3">{v.lifecycle_status}</span>
                <span className="flex-1 text-text-3">{v.notes ?? "—"}</span>
                <span className="text-text-3">
                  {v.created_at ? new Date(v.created_at).toLocaleDateString() : ""}
                </span>
              </div>
            ))}
            <p className="pt-2 text-[11px] text-text-3">
              Per Rule 55: publishing a new version never mutates a past version&apos;s questions —
              each version is an immutable snapshot.
            </p>
          </div>
        )}

        {tab === "statistics" && (
          <div className="space-y-3">
            {!stats && <p className="py-6 text-center text-xs text-text-3">No statistics yet.</p>}
            {stats && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(Object.entries(stats.question_counts) as [string, number][]).map(([status, count]) => (
                    <div key={status} className="rounded-lg border border-border bg-card px-3 py-3">
                      <div className="eyebrow mb-1">{status.replace("_", " ")}</div>
                      <div className="text-xl font-bold text-foreground">{count}</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-border bg-card px-3 py-3 text-xs">
                  <div className="mb-2 flex items-center gap-2 text-text-3">
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" /> Last Batch Run
                  </div>
                  {stats.last_batch_run ? (
                    <p className="text-foreground">
                      Average Unified Score:{" "}
                      {stats.last_batch_run.average_unified_score !== null
                        ? stats.last_batch_run.average_unified_score.toFixed(3)
                        : "—"}{" "}
                      · {stats.last_batch_run.low_score_count} question(s) below 0.70
                    </p>
                  ) : (
                    <p className="text-text-3">No batch run for this dataset yet.</p>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {tab === "import" && selectedVersionId && selectedVersion && (
          <ImportExportTab
            datasetName={dataset.name}
            datasetVersionId={selectedVersionId}
            versionLabel={selectedVersion.version_label}
            questions={questions}
            onImported={loadQuestions}
          />
        )}
      </SectionCard>
    </div>
  );
}
