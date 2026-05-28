/**
 * Hook — poll /health endpoint to show backend connectivity status.
 * TODO (Team 9): implement — polls every 30s; surfaces in topbar status dot
 */

"use client";

export function useHealth(): { healthy: boolean; version: string | null } {
  // TODO: fetch GET /health every 30s; return { healthy, version }
  throw new Error("Not implemented");
}
