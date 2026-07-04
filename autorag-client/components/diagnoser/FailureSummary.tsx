import { FAILURE_CODE_INFO, isFailureCode } from "@/types";
import type { ScoreResult } from "@/types";

interface FailureSummaryProps {
  score: ScoreResult | null;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

/**
 * Single-run failure breakdown, derived from `score.failure_taxonomy`.
 * Replaces Handbook Ch 28's "RootCauseChart distribution across many runs" —
 * no endpoint returns run history, so this only reflects the latest run.
 */
export function FailureSummary({ score, isLoading, error, onRetry }: FailureSummaryProps) {
  if (error) {
    return (
      <Panel>
        <div className="p-8 text-center" role="alert">
          <p className="text-sm text-status-error">Unable to analyze failure: {error.message}</p>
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
        <div className="flex gap-2 p-4" aria-busy="true" aria-label="Analyzing failure">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-8 w-32 animate-pulse rounded-full bg-bg-card-hover" />
          ))}
        </div>
      </Panel>
    );
  }

  if (!score) {
    return (
      <Panel>
        <div className="p-10 text-center text-sm text-slate-400">
          Select a pipeline with a completed evaluation run to see its diagnosis.
        </div>
      </Panel>
    );
  }

  const codes = score.failure_taxonomy;

  if (codes.length === 0) {
    return (
      <Panel>
        <div className="p-10 text-center text-sm text-status-success">
          No failures detected — pipeline is healthy.
        </div>
      </Panel>
    );
  }

  return (
    <Panel>
      <div className="flex flex-wrap gap-2 p-4">
        {codes.map((code) => {
          const info = isFailureCode(code) ? FAILURE_CODE_INFO[code] : null;
          return (
            <span
              key={code}
              title={info?.description ?? "Unrecognized failure code"}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-900/30 px-3 py-1.5 text-sm font-medium text-red-400"
            >
              <span className="font-mono text-xs opacity-80">{code}</span>
              {info?.label ?? "Unknown"}
            </span>
          );
        })}
      </div>
    </Panel>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="overflow-hidden rounded-xl border border-line bg-bg-card">{children}</div>;
}
