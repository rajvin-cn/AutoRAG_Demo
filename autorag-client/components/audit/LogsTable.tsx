"use client";

import { Fragment, useState } from "react";
import { Check, ChevronDown, ChevronRight, Copy } from "lucide-react";

import { relativeTime } from "@/lib/format";
import type { AuditEvent } from "@/types";

interface LogsTableProps {
  items: AuditEvent[];
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

/** Newest-first audit event table (Chapter 25 — Audit Events Table). */
export function LogsTable({ items, isLoading, error, onRetry }: LogsTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (error) {
    return (
      <Panel>
        <div className="p-8 text-center" role="alert">
          <p className="text-sm text-status-error">Failed to load audit events: {error.message}</p>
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
        <div className="space-y-2 p-4" aria-busy="true" aria-label="Loading audit events">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-md bg-bg-card-hover" />
          ))}
        </div>
      </Panel>
    );
  }

  if (items.length === 0) {
    return (
      <Panel>
        <div className="p-10 text-center text-sm text-slate-400">No matching audit events.</div>
      </Panel>
    );
  }

  return (
    <Panel>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-500">
            <tr className="border-b border-line">
              <th className="w-8 px-4 py-3" />
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">Event Type</th>
              <th className="px-4 py-3 font-medium">Run ID</th>
              <th className="px-4 py-3 font-medium">Trace ID</th>
            </tr>
          </thead>
          <tbody>
            {items.map((event) => {
              const expanded = expandedId === event.id;
              return (
                <Fragment key={event.id}>
                  <tr
                    className="cursor-pointer border-b border-line/60 hover:bg-bg-card-hover"
                    onClick={() => setExpandedId(expanded ? null : event.id)}
                  >
                    <td className="px-4 py-3 text-slate-500">
                      {expanded ? (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-400">
                      {relativeTime(event.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <EventTypeBadge eventType={event.event_type} />
                    </td>
                    <td className="px-4 py-3">
                      <CopyableId value={event.run_id} />
                    </td>
                    <td className="px-4 py-3">
                      <CopyableId value={event.x_trace_id} />
                    </td>
                  </tr>
                  {expanded && (
                    <tr className="border-b border-line/60 bg-bg-input/50">
                      <td colSpan={5} className="px-4 py-3">
                        <pre className="max-h-64 overflow-auto rounded-md bg-bg-card p-3 font-mono text-xs text-slate-300">
                          {JSON.stringify(event.payload, null, 2)}
                        </pre>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

const EVENT_TYPE_STYLES: Record<string, string> = {
  guardrail_blocked: "text-red-400 bg-red-900/30",
  cost_limit_exceeded: "text-red-400 bg-red-900/30",
  rollback_triggered: "text-amber-400 bg-amber-900/30",
  hitl_rejected: "text-amber-400 bg-amber-900/30",
  hitl_approved: "text-green-400 bg-green-900/30",
  deploy_completed: "text-green-400 bg-green-900/30",
};

function EventTypeBadge({ eventType }: { eventType: string }) {
  const classes = EVENT_TYPE_STYLES[eventType] ?? "text-sky-300 bg-sky-900/30";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${classes}`}>
      {eventType}
    </span>
  );
}

/** Monospace, truncated, click-to-copy identifier — used for Run ID / Trace ID. */
function CopyableId({ value }: { value: string | null }) {
  const [copied, setCopied] = useState(false);

  if (!value) return <span className="text-slate-500">—</span>;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    void navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={value}
      className="inline-flex items-center gap-1 font-mono text-xs text-slate-300 hover:text-accent-light"
    >
      {value.slice(0, 8)}
      {copied ? (
        <Check className="h-3 w-3 text-status-success" aria-hidden="true" />
      ) : (
        <Copy className="h-3 w-3 opacity-60" aria-hidden="true" />
      )}
    </button>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="overflow-hidden rounded-xl border border-line bg-bg-card">{children}</div>;
}
