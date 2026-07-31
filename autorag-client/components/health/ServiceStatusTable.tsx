"use client";

/**
 * Service Status Table — per-dependency breakdown from GET /api/v1/health
 * (use-deep-health). Frontend/Backend rows come from the same probe that
 * already drives PlatformOverview (isOnline); the remaining rows come
 * straight from the backend's real checks/optional_checks dict — no status
 * here is inferred or assumed, matching CLAUDE.md Forbidden Pattern #2.
 * Supabase has no dedicated row: `checks.database` already IS the Supabase
 * Postgres connection (see api.py::api_health), so it's labeled accordingly.
 *
 * Version column (31-Jul-2026 gap closure): only Frontend (this build's own
 * package.json version) and Backend (GET /health's real `version` field)
 * have a version available today. GET /api/v1/health's optional_checks only
 * ever returns "ok"/"unreachable" for Database/Redis/Prometheus/Grafana/
 * MLflow -- no per-dependency version string exists anywhere in the
 * backend response. Rather than invent one, those rows show "—" for
 * version; a real fix would mean each optional probe also querying that
 * service's own version endpoint (Prometheus /api/v1/status/buildinfo,
 * Grafana /api/health's `version` field, MLflow has none standard) --
 * out of scope for this pass, not silently faked.
 */

import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { relativeTime } from "@/lib/format";
import type { DeepHealth } from "@/types";

/** This build's own version -- keep in sync with autorag-client/package.json. */
const FRONTEND_VERSION = "3.0.0";

interface ServiceStatusTableProps {
  deepHealth: DeepHealth | null;
  isLoading: boolean;
  frontendOnline: boolean;
  backendVersion: string | null;
  lastCheckedAt: number | null;
}

interface ServiceRow {
  label: string;
  status: "ok" | "unreachable" | "unknown";
  detail: string;
  port: string;
  version: string | null;
  /** Required for the platform to operate vs. observability/local-dev only
   * (rendered as a badge) -- see the explanatory paragraph below the table. */
  critical: boolean;
}

function buildRows(
  deepHealth: DeepHealth | null,
  frontendOnline: boolean,
  backendVersion: string | null,
): ServiceRow[] {
  const rows: ServiceRow[] = [
    { label: "Frontend", status: "ok", detail: "This browser session", port: ":3000", version: FRONTEND_VERSION, critical: true },
    {
      label: "Backend (FastAPI)",
      status: frontendOnline ? "ok" : "unreachable",
      detail: "GET /health",
      port: ":8000",
      version: frontendOnline ? backendVersion : null,
      critical: true,
    },
  ];

  if (!deepHealth) {
    rows.push(
      { label: "Database (Supabase)", status: "unknown", detail: "GET /api/v1/health unreachable", port: "cloud", version: null, critical: true },
      { label: "Redis", status: "unknown", detail: "GET /api/v1/health unreachable", port: ":6379", version: null, critical: true },
      { label: "Prometheus", status: "unknown", detail: "GET /api/v1/health unreachable", port: ":9090", version: null, critical: false },
      { label: "Grafana", status: "unknown", detail: "GET /api/v1/health unreachable", port: ":3001", version: null, critical: false },
      { label: "MLflow", status: "unknown", detail: "GET /api/v1/health unreachable", port: ":5000", version: null, critical: false },
    );
    return rows;
  }

  rows.push({
    label: "Database (Supabase)",
    status: deepHealth.checks.database ?? "unknown",
    detail: "SELECT 1 probe",
    port: "cloud",
    version: null,
    critical: true,
  });
  rows.push({
    label: "Redis",
    status: deepHealth.checks.redis ?? "unknown",
    detail: "PING probe",
    port: ":6379",
    version: null,
    critical: true,
  });
  rows.push({
    label: "Prometheus",
    status: deepHealth.optional_checks.prometheus ?? "unknown",
    detail: "GET /-/healthy (optional)",
    port: ":9090",
    version: null,
    critical: false,
  });
  rows.push({
    label: "Grafana",
    status: deepHealth.optional_checks.grafana ?? "unknown",
    detail: "GET /api/health (optional)",
    port: ":3001",
    version: null,
    critical: false,
  });
  rows.push({
    label: "MLflow",
    status: deepHealth.optional_checks.mlflow ?? "unknown",
    detail: "GET /health (optional)",
    port: ":5000",
    version: null,
    critical: false,
  });

  return rows;
}

export function ServiceStatusTable({
  deepHealth,
  isLoading,
  frontendOnline,
  backendVersion,
  lastCheckedAt,
}: ServiceStatusTableProps) {
  const rows = buildRows(deepHealth, frontendOnline, backendVersion);
  const heartbeat = lastCheckedAt ? relativeTime(new Date(lastCheckedAt).toISOString()) : "—";

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Service Status</h3>
        <span className="text-xs text-text-3">Last heartbeat: {heartbeat}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-text-3">
            <tr className="border-b border-border">
              <th className="py-2 pr-4 font-medium">Service</th>
              <th className="py-2 pr-4 font-medium" title="Required for the platform to operate vs. used for observability or local development only.">
                Critical / Optional ⓘ
              </th>
              <th className="py-2 pr-4 font-medium">Port</th>
              <th className="py-2 pr-4 font-medium">Version</th>
              <th className="py-2 pr-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="py-2.5 pr-4">
                  <p className="text-sm text-foreground">{row.label}</p>
                  <p className="text-xs text-text-3">{row.detail}</p>
                </td>
                <td className="py-2.5 pr-4">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      row.critical
                        ? "border-rose-400/30 bg-rose-500/10 text-rose-600"
                        : "border-border bg-accent/5 text-text-3"
                    }`}
                    title={
                      row.critical
                        ? "Required for the platform to operate correctly."
                        : "Used for observability and local development. Its absence does not affect core platform functionality."
                    }
                  >
                    {row.critical ? "Critical" : "Optional"}
                  </span>
                </td>
                <td className="py-2.5 pr-4 font-mono text-xs text-text-3">{row.port}</td>
                <td className="py-2.5 pr-4 font-mono text-xs text-text-3">{row.version ?? "Not available"}</td>
                <td className="py-2.5 pr-4">
                  {isLoading ? (
                    <StatusPill status="idle" label="Checking…" />
                  ) : row.status === "ok" ? (
                    <StatusPill status="success" label="Online" />
                  ) : row.status === "unreachable" ? (
                    <StatusPill status="error" label="Unreachable" />
                  ) : (
                    <StatusPill status="idle" label="Unknown" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-text-3">
        Prometheus, Grafana, and MLflow are optional local-development services — their absence
        never means the API itself is unhealthy. Only Database and Redis are treated as critical.
        Version is only available for Frontend/Backend today — the other services&apos; health
        probes don&apos;t return a version string.
      </p>
    </Card>
  );
}
