"use client";

/**
 * Version Inventory — Chapter 34.8. Real per-version fields only, from GET
 * /pipelines/{id}/versions (PipelineVersionSummary). Author and environment
 * columns from the spec are dropped: the frozen schema carries no
 * `created_by`/`environment`. A per-version lifecycle Status column was
 * dropped in the P0-3 fix (02-Aug-2026) -- only the *current* pipeline has a
 * live status; older versions have none to report, and showing one would be
 * fabricated. The two "Compare" checkboxes drive the Configuration
 * Comparison panel (max two selections), keyed by version_number (the only
 * stable per-version identifier this endpoint returns).
 */

import { Card } from "@/components/ui/card";
import { relativeTime } from "@/lib/format";
import { formatScore, scoreColorClasses } from "@/lib/score";
import type { PipelineVersionSummary } from "@/types";

interface VersionTableProps {
  versions: PipelineVersionSummary[];
  currentVersionNumber: number | null;
  compareVersionNumbers: number[];
  onToggleCompare: (versionNumber: number) => void;
  isLoading: boolean;
}

export function VersionTable({
  versions,
  currentVersionNumber,
  compareVersionNumbers,
  onToggleCompare,
  isLoading,
}: VersionTableProps) {
  if (isLoading) {
    return <Card className="h-56 animate-pulse bg-accent/5" />;
  }

  if (versions.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-text-3">
        No versions found for this pipeline&apos;s project.
      </Card>
    );
  }

  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-[560px] text-sm">
        <caption className="sr-only">Pipeline version inventory</caption>
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-text-3">
            <th scope="col" className="px-4 py-3 font-medium">Compare</th>
            <th scope="col" className="px-4 py-3 font-medium">Version</th>
            <th scope="col" className="px-4 py-3 font-medium">Unified Score</th>
            <th scope="col" className="px-4 py-3 font-medium">Created</th>
          </tr>
        </thead>
        <tbody>
          {versions.map((version) => {
            const isCurrent = version.version_number === currentVersionNumber;
            const checked = compareVersionNumbers.includes(version.version_number);
            const disabled = !checked && compareVersionNumbers.length >= 2;
            const score = version.unified_score;
            return (
              <tr
                key={version.version_number}
                className={`border-b border-border/50 last:border-0 ${isCurrent ? "bg-accent/5" : ""}`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggleCompare(version.version_number)}
                    aria-label={`Select version ${version.version_number} to compare`}
                    className="h-4 w-4 accent-accent disabled:opacity-40"
                  />
                </td>
                <th scope="row" className="px-4 py-3 text-left font-mono font-medium text-foreground">
                  v{version.version_number}
                  {isCurrent && <span className="ml-2 text-[10px] uppercase text-accent">current</span>}
                </th>
                <td className="px-4 py-3">
                  {score === null ? (
                    <span className="text-text-3">—</span>
                  ) : (
                    <span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${scoreColorClasses(score)}`}>
                      {formatScore(score)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-text-3">
                  {version.created_at ? relativeTime(version.created_at) : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
