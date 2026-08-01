"use client";

/**
 * Version Timeline — Chapter 34.7. Horizontal evolution strip of a
 * pipeline's real versions (GET /pipelines/{id}/versions), newest first.
 * Display-only: version, created date, and the version's own real
 * unified_score. Per-version lifecycle status dropped in the P0-3 fix
 * (02-Aug-2026) -- only the current pipeline has one; see VersionTable.tsx.
 */

import { Card } from "@/components/ui/card";
import { relativeTime } from "@/lib/format";
import { formatScore, scoreColorClasses } from "@/lib/score";
import type { PipelineVersionSummary } from "@/types";

interface VersionTimelineProps {
  versions: PipelineVersionSummary[];
  currentVersionNumber: number | null;
}

export function VersionTimeline({ versions, currentVersionNumber }: VersionTimelineProps) {
  if (versions.length === 0) return null;

  return (
    <Card className="p-5">
      <h3 className="mb-4 text-sm font-semibold text-foreground">Version Timeline</h3>
      <ol className="flex gap-3 overflow-x-auto pb-2">
        {versions.map((version) => {
          const isCurrent = version.version_number === currentVersionNumber;
          const score = version.unified_score;
          return (
            <li key={version.version_number} className="shrink-0">
              <div
                className={`w-40 rounded-lg border p-3 ${
                  isCurrent ? "border-accent bg-accent/10" : "border-border bg-accent/5"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-foreground">v{version.version_number}</span>
                  {score !== null && (
                    <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${scoreColorClasses(score)}`}>
                      {formatScore(score)}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-text-3">
                  {version.created_at ? relativeTime(version.created_at) : "—"}
                </p>
                {isCurrent && (
                  <p className="mt-1 text-caption uppercase tracking-wide text-accent">Current</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
