"use client";

/**
 * Service Status Table — per-dependency breakdown from GET /api/v1/health
 * (use-deep-health). Frontend/Backend rows come from the same probe that
 * already drives PlatformOverview (isOnline); the remaining rows come
 * straight from the backend's real checks/optional_checks dict — no status
 * here is inferred or assumed, matching CLAUDE.md Forbidden Pattern #2.
 * Supabase has no dedicated row: `checks.database` already IS the Supabase
 * Postgres connection (see api.py::api_health), so it's labeled accordingly.
 */

import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import type { DeepHealth } from "@/types";

interface ServiceStatusTableProps {
  deepHealth: DeepHealth | null;
  isLoading: boolean;
  frontendOnline: boolean;
}

interface ServiceRow {
  label: string;
  status: "ok" | "unreachable" | "unknown";
  detail: string;
}

function buildRows(deepHealth: DeepHealth | null, frontendOnline: boolean): ServiceRow[] {
  const rows: ServiceRow[] = [
    { label: "Frontend", status: "ok", detail: "This browser session" },
    {
      label: "Backend (FastAPI)",
      status: frontendOnline ? "ok" : "unreachable",
      detail: "GET /health",
    },
  ];

  if (!deepHealth) {
    rows.push(
      { label: "Database (Supabase)", status: "unknown", detail: "GET /api/v1/health unreachable" },
      { label: "Redis", status: "unknown", detail: "GET /api/v1/health unreachable" },
      { label: "Prometheus", status: "unknown", detail: "GET /api/v1/health unreachable" },
      { label: "Grafana", status: "unknown", detail: "GET /api/v1/health unreachable" },
      { label: "MLflow", status: "unknown", detail: "GET /api/v1/health unreachable" },
    );
    return rows;
  }

  rows.push({
    label: "Database (Supabase)",
    status: deepHealth.checks.database ?? "unknown",
    detail: "SELECT 1 probe",
  });
  rows.push({
    label: "Redis",
    status: deepHealth.checks.redis ?? "unknown",
    detail: "PING probe",
  });
  rows.push({
    label: "Prometheus",
    status: deepHealth.optional_checks.prometheus ?? "unknown",
    detail: "GET /-/healthy (optional)",
  });
  rows.push({
    label: "Grafana",
    status: deepHealth.optional_checks.grafana ?? "unknown",
    detail: "GET /api/health (optional)",
  });
  rows.push({
    label: "MLflow",
    status: deepHealth.optional_checks.mlflow ?? "unknown",
    detail: "GET /health (optional)",
  });

  return rows;
}

export function ServiceStatusTable({ deepHealth, isLoading, frontendOnline }: ServiceStatusTableProps) {
  const rows = buildRows(deepHealth, frontendOnline);

  return (
    <Card className="p-5">
      <h3 className="mb-4 text-sm font-semibold text-foreground">Service Status</h3>
      <div className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-2.5">
            <div>
              <p className="text-sm text-foreground">{row.label}</p>
              <p className="text-xs text-text-3">{row.detail}</p>
            </div>
            {isLoading ? (
              <StatusPill status="idle" label="Checking…" />
            ) : row.status === "ok" ? (
              <StatusPill status="success" label="Online" />
            ) : row.status === "unreachable" ? (
              <StatusPill status="error" label="Unreachable" />
            ) : (
              <StatusPill status="idle" label="Unknown" />
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-text-3">
        Prometheus, Grafana, and MLflow are optional local-development services — their absence
        never means the API itself is unhealthy. Only Database and Redis are treated as critical.
      </p>
    </Card>
  );
}
