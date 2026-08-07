import { relativeTime, formatExactTimestamp } from "@/lib/format";

interface TimestampProps {
  iso: string | null | undefined;
  /** "relative" (default): relative text ("39 min ago") with the exact date
   * and time available as a native tooltip -- the right default for tables
   * and cards where scanning matters more than precision.
   * "precise": always renders the full exact date + time as the visible
   * text (still with a tooltip, for consistency). Use this on audit,
   * compliance, and deployment-history surfaces where distinguishing same-day
   * events (two evaluations, a rollback right after a deploy) matters more
   * than at-a-glance recency. */
  mode?: "relative" | "precise";
  className?: string;
}

/**
 * Single canonical timestamp renderer (Redesign Phase 5, 07-Aug-2026) --
 * replaces ad hoc `new Date(iso).toLocaleDateString()` / `.toLocaleString()`
 * calls scattered across tables, audit logs, evaluations, deployments,
 * documents, and experiments with one component so every surface in the app
 * agrees on both the relative wording (`relativeTime()`, lib/format.ts) and
 * the exact format (`formatExactTimestamp()`), in the viewer's local
 * timezone.
 */
export function Timestamp({ iso, mode = "relative", className }: TimestampProps) {
  const exact = formatExactTimestamp(iso);
  if (mode === "precise") {
    return (
      <span className={className} title={exact}>
        {exact}
      </span>
    );
  }
  return (
    <span className={className} title={exact}>
      {relativeTime(iso)}
    </span>
  );
}
