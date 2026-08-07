/**
 * Small pure formatting helpers shared across dashboard components.
 * Kept React-free for cheap unit testing.
 */

import type { Pipeline } from "@/types";

/** Resolve a human-friendly display name for a pipeline: "{name} · v{current_version}". */
export function pipelineDisplayName(
  pipeline: Pick<Pipeline, "id" | "current_version" | "name">,
): string {
  const base = pipeline.name || `Pipeline ${pipeline.id.slice(0, 8)}`;
  return `${base} · v${pipeline.current_version}`;
}

// The only user this local-dev environment ever seeds (backend's own seed
// row: id 00000000-...-000000000001, full_name "Local Dev User") — a real,
// known mapping, not a guess. Any other UUID (a real multi-user deployment)
// falls back to the raw ID since there's no user-lookup endpoint to resolve
// it against.
const KNOWN_USERS: Record<string, string> = {
  "00000000-0000-0000-0000-000000000001": "Local Dev User",
};

/** Resolve a user ID to a display name where actually known — never a guess. */
export function displayUser(userId: string): string {
  return KNOWN_USERS[userId] ?? userId;
}

/** Relative time, e.g. "39 min ago" / "2 hrs ago" / "3 days ago" (Redesign
 * Phase 5, 07-Aug-2026, per direct review: multiple same-day evaluations,
 * deployments, and rollbacks need to be operationally distinguishable, not
 * just dated). This is the one canonical relative-time formatter -- callers
 * needing the exact timestamp too should pair this with
 * `formatExactTimestamp()` or use the shared `<Timestamp>` component
 * (components/ui/timestamp.tsx) instead of hand-rolling `toLocaleString()`. */
export function relativeTime(iso: string | null | undefined, now: number = Date.now()): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const seconds = Math.max(0, Math.round((now - then) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

/** Full, unambiguous timestamp in the viewer's local timezone (browser
 * default `Intl` behavior -- no explicit `timeZone` override), e.g.
 * "Aug 7, 2026, 2:34 PM". The canonical exact-time counterpart to
 * `relativeTime()` -- use this for tooltips, audit/compliance displays, and
 * anywhere a date-only string previously hid the time a same-day event
 * happened at. */
export function formatExactTimestamp(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Human-readable latency: milliseconds under 1s, seconds (1 decimal) at or
 * above 1s -- "38ms" / "1.5s" / "29.8s", never raw unlabeled milliseconds
 * for anything multi-second (people don't think in ms past ~1000). */
export function formatLatency(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}
