"use client";

import { ChevronDown } from "lucide-react";
import { StatusPill, type PillStatus } from "@/components/ui/status-pill";
import { cn } from "@/lib/utils";
import type { Pipeline } from "@/types";

export interface PipelineOption {
  id: string;
  name: string;
}

interface PipelineContextBarProps {
  pipelines: PipelineOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  /** Real, already-fetched detail for the selected pipeline -- omit any field the
   * page hasn't loaded rather than rendering a fabricated placeholder. */
  pipeline?: Pipeline | null;
  documentCount?: number | null;
  className?: string;
}

const STATUS_TO_PILL: Record<string, PillStatus> = {
  active: "success",
  ready: "success",
  building: "running",
  indexing: "running",
  failed: "error",
  draft: "idle",
};

/**
 * Replaces the orphaned bare `<select>` row that previously floated between
 * WorkspaceHero and the tab bar on Evaluation Center (and the same pattern in
 * Diagnoser/Improver/Deployment/Observer/Evolution/Retrieve/Chat) with a single
 * "always know what you're working on" strip: pipeline switcher + Version +
 * Status + Documents + Score, all in one bordered block instead of a floating
 * unstyled row (Redesign Phase 0, 07-Aug-2026).
 */
export function PipelineContextBar({
  pipelines,
  selectedId,
  onSelect,
  pipeline,
  documentCount,
  className,
}: PipelineContextBarProps) {
  if (pipelines.length === 0) return null;

  const pillStatus = pipeline ? (STATUS_TO_PILL[pipeline.status] ?? "idle") : "idle";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-3",
        className,
      )}
    >
      <div className="relative">
        <select
          id="pipeline-context-select"
          aria-label="Selected pipeline"
          value={selectedId}
          onChange={(e) => onSelect(e.target.value)}
          className="appearance-none rounded-lg border border-border bg-background py-1.5 pl-3 pr-8 text-sm font-semibold text-foreground"
        >
          {pipelines.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-3" aria-hidden="true" />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs">
        {pipeline && (
          <>
            <ContextField label="Version" value={`v${pipeline.current_version}`} />
            <span className="flex items-center gap-1.5">
              <span className="text-label">Status</span>
              <StatusPill status={pillStatus} label={pipeline.status} />
            </span>
            {typeof documentCount === "number" && (
              <ContextField label="Documents" value={String(documentCount)} />
            )}
            <ContextField
              label="Score"
              value={typeof pipeline.unified_score === "number" ? pipeline.unified_score.toFixed(2) : "—"}
            />
          </>
        )}
      </div>
    </div>
  );
}

function ContextField({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-label">{label}</span>
      <span className="font-mono text-sm font-bold tabular-nums text-foreground">{value}</span>
    </span>
  );
}
