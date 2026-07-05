"use client";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { MetricsChartPoint } from "@/lib/experiments";
import { DEPLOY_GATE } from "@/lib/experiments";

interface Props {
  data: MetricsChartPoint[];
}

const CHART_STYLE = {
  background: "transparent",
  fontSize: 11,
  color: "#a3a3a3",
};

export function MetricsDashboard({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border border-neutral-800 text-neutral-500 text-sm">
        No scored experiments to chart yet.
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Score Trend */}
      <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-400">
          Unified Score Trend
        </p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={data} style={CHART_STYLE}>
            <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
            <XAxis dataKey="label" tick={{ fill: "#737373", fontSize: 11 }} />
            <YAxis domain={[0, 1]} tick={{ fill: "#737373", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "#171717", border: "1px solid #404040", borderRadius: 6, fontSize: 12 }}
              labelStyle={{ color: "#d4d4d4" }}
            />
            <ReferenceLine y={DEPLOY_GATE} stroke="#22c55e" strokeDasharray="4 4" label={{ value: "Gate", fill: "#22c55e", fontSize: 10 }} />
            <Line type="monotone" dataKey="unified_score" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Latency Trend */}
      <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-400">
          Latency p95 (ms)
        </p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} style={CHART_STYLE}>
            <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
            <XAxis dataKey="label" tick={{ fill: "#737373", fontSize: 11 }} />
            <YAxis tick={{ fill: "#737373", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "#171717", border: "1px solid #404040", borderRadius: 6, fontSize: 12 }}
              labelStyle={{ color: "#d4d4d4" }}
            />
            <ReferenceLine y={3000} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "3s SLA", fill: "#ef4444", fontSize: 10 }} />
            <Bar dataKey="latency_ms" fill="#3b82f6" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Cost Trend */}
      <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-400">
          Cost / Query (USD)
        </p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={data} style={CHART_STYLE}>
            <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
            <XAxis dataKey="label" tick={{ fill: "#737373", fontSize: 11 }} />
            <YAxis tickFormatter={(v: number) => `$${v.toFixed(3)}`} tick={{ fill: "#737373", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "#171717", border: "1px solid #404040", borderRadius: 6, fontSize: 12 }}
              formatter={(v: number) => [`$${v.toFixed(4)}`, "Cost"]}
            />
            <Line type="monotone" dataKey="cost_usd" stroke="#a855f7" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Experiment Frequency (count by version) */}
      <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-400">
          Experiment Count by Version
        </p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} style={CHART_STYLE}>
            <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
            <XAxis dataKey="label" tick={{ fill: "#737373", fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fill: "#737373", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "#171717", border: "1px solid #404040", borderRadius: 6, fontSize: 12 }}
            />
            <Bar dataKey={() => 1} name="Runs" fill="#f97316" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
