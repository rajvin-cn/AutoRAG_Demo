"use client";

/**
 * API Health — Chapter 33.12. Live monitor for the one genuinely instrumented
 * endpoint (GET /health): status, client-measured latency, last failure, and a
 * rolling status strip built from the probe history (lib/health HealthSample).
 */

import { RefreshCw } from "lucide-react";

import { Card } from "@/components/ui/card";
import { relativeTime } from "@/lib/format";
import { formatLatency, type HealthSample } from "@/lib/health";

interface ApiHealthPanelProps {
  isOnline: boolean;
  latencyMs: number | null;
  lastCheckedAt: number | null;
  failStreak: number;
  totalChecks: number;
  history: HealthSample[];
  onRefresh: () => void;
}

export function ApiHealthPanel({
  isOnline,
  latencyMs,
  lastCheckedAt,
  failStreak,
  totalChecks,
  history,
  onRefresh,
}: ApiHealthPanelProps) {
  return (
    <Card className="p-5">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">API Health</h3>
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Refresh health check"
          className="inline-flex items-center gap-1.5 rounded-md bg-accent/5 px-2.5 py-1 text-xs font-medium text-text-2 transition-colors motion-safe:transition-colors hover:bg-gray-200"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </button>
      </div>
      <p className="mb-4 text-xs text-text-3">
        Live status of the backend health endpoint used for platform monitoring.
      </p>

      <div className="flex items-center justify-between rounded-xl border border-border bg-accent/5 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            {isOnline && (
              <span className="motion-safe:absolute motion-safe:inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-rose-500"}`} />
          </span>
          <span className="font-mono text-sm text-foreground">GET /health</span>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            isOnline ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-600" : "border-rose-400/30 bg-rose-500/10 text-rose-600"
          }`}
        >
          {isOnline ? "Operational" : "Unavailable"}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Response Time" value={formatLatency(latencyMs)} valueClassName="text-violet-600" helper="Live" />
        <Metric
          label="Last Checked"
          value={lastCheckedAt ? relativeTime(new Date(lastCheckedAt).toISOString()) : "Not available"}
          valueClassName="text-sky-600"
        />
        <Metric
          label="Fail Streak"
          tooltip="Number of consecutive failed health checks."
          value={String(failStreak)}
          valueClassName={failStreak > 0 ? "text-rose-600" : "text-emerald-600"}
          helper={failStreak > 0 ? undefined : "No failures"}
        />
        <Metric
          label="Probes"
          tooltip="Total number of health checks run so far, in a rolling window."
          value={String(totalChecks)}
          valueClassName="text-emerald-600"
          helper={totalChecks > 0 ? "All healthy" : undefined}
        />
      </dl>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between">
          <p
            className="text-[11px] font-semibold uppercase tracking-wide text-text-3"
            title="A health check request used to verify that a service is operational."
          >
            Recent Checks ({history.length}) ⓘ
          </p>
          {history.length > 0 && (
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
              {Math.round((history.filter((s) => s.ok).length / history.length) * 100)}% Success
            </span>
          )}
        </div>
        <div className="flex h-8 items-end gap-0.5" role="img" aria-label="Recent health check history">
          {history.length === 0 ? (
            <span className="text-xs text-text-3">Awaiting first probe…</span>
          ) : (
            history.map((sample, i) => (
              <span
                key={sample.at}
                title={`${sample.ok ? "OK" : "Failed"} · ${formatLatency(sample.latencyMs)}`}
                className={`w-1.5 flex-1 rounded-sm ${sample.ok ? "bg-emerald-500/70" : "bg-rose-500/80"} ${
                  i === history.length - 1 && sample.ok ? "motion-safe:animate-pulse" : ""
                }`}
                style={{ height: sample.ok ? barHeight(sample.latencyMs) : "100%" }}
              />
            ))
          )}
        </div>
      </div>
    </Card>
  );
}

/** Taller bar = slower response (visual latency cue); failed probes are full-height red. */
function barHeight(latencyMs: number | null): string {
  if (latencyMs === null) return "40%";
  const pct = Math.min(100, Math.max(25, (latencyMs / 1500) * 100));
  return `${pct}%`;
}

function Metric({
  label,
  value,
  valueClassName,
  helper,
  tooltip,
}: {
  label: string;
  value: string;
  valueClassName?: string;
  helper?: string;
  tooltip?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-accent/5 px-3 py-2.5">
      <dt className="text-[11px] font-medium text-text-3" title={tooltip}>
        {label}
        {tooltip && " ⓘ"}
      </dt>
      <dd className={`mt-0.5 font-mono text-xl font-bold ${valueClassName ?? "text-foreground"}`}>{value}</dd>
      {helper && <p className="mt-0.5 text-[10px] text-text-3">{helper}</p>}
    </div>
  );
}
