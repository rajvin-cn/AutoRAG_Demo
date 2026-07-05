"use client";

/**
 * Health summary cards — Chapter 33.5 top row. All values derived from the live
 * /health probe series (lib/health). SLA target is a static reference (99.9%),
 * clearly labelled as a target, not a measured figure.
 */

import { Activity, Gauge, ShieldCheck, TriangleAlert } from "lucide-react";

import { Card } from "@/components/ui/card";
import {
  STATUS_LABEL,
  STATUS_TEXT,
  formatLatency,
  formatUptime,
  type OverallStatus,
} from "@/lib/health";

interface HealthSummaryCardsProps {
  status: OverallStatus;
  uptimeRatio: number;
  latencyMs: number | null;
  alerts: number;
}

/** Documented availability target (reference only — not a measured value). */
const SLA_TARGET = "99.9%";

export function HealthSummaryCards({ status, uptimeRatio, latencyMs, alerts }: HealthSummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Card className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400">Overall Health</p>
            <p className={`mt-1 text-2xl font-bold ${STATUS_TEXT[status]}`}>{STATUS_LABEL[status]}</p>
          </div>
          <ShieldCheck className={`h-5 w-5 ${STATUS_TEXT[status]}`} aria-hidden="true" />
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400">Session Uptime</p>
            <p className="mt-1 text-2xl font-bold text-slate-50">{formatUptime(uptimeRatio)}</p>
            <p className="text-[11px] text-slate-500">SLA target {SLA_TARGET}</p>
          </div>
          <Activity className="h-5 w-5 text-cyan-400" aria-hidden="true" />
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400">API Latency</p>
            <p className="mt-1 text-2xl font-bold text-slate-50">{formatLatency(latencyMs)}</p>
          </div>
          <Gauge className="h-5 w-5 text-violet-400" aria-hidden="true" />
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400">Active Alerts</p>
            <p className={`mt-1 text-2xl font-bold ${alerts > 0 ? "text-red-400" : "text-slate-50"}`}>
              {alerts}
            </p>
          </div>
          <TriangleAlert className={`h-5 w-5 ${alerts > 0 ? "text-red-400" : "text-slate-500"}`} aria-hidden="true" />
        </div>
      </Card>
    </div>
  );
}
