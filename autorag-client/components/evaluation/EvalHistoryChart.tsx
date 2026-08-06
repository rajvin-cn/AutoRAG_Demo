"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { DEPLOY_GATE, FAITHFULNESS_HARD_BLOCK, HITL_LOWER } from "@/lib/score";

export interface EvalHistoryEntry {
  label: string;
  unified_score: number;
  faithfulness: number;
  run_id: string;
  status: string;
  /** Real deployment-band label (scoreBand/isHardBlock), not a fabricated
   * "what changed" annotation -- see EvaluationDashboard.tsx's history
   * mapping for why this chart doesn't show pipeline-version deltas. */
  deploymentStatus: string;
}

interface EvalHistoryChartProps {
  history: EvalHistoryEntry[];
}

const TOOLTIP_STYLE = {
  backgroundColor: "hsl(var(--card))",
  borderColor: "rgba(15,23,42,0.1)",
  borderRadius: "6px",
  fontSize: "12px",
  color: "var(--text-1)",
};

/** Real per-point detail (date, run ID, deployment status) instead of just
 * the two line values -- directly answers "what happened at this point"
 * without inventing config-change annotations the backend doesn't track
 * yet (see EvalHistoryEntry's docstring). */
function HistoryTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: EvalHistoryEntry }>;
}) {
  if (!active || !payload?.length) return null;
  const entry = payload[0].payload;
  return (
    <div
      className="rounded-md border border-border bg-card px-3 py-2 text-xs shadow-md"
      style={{ color: "var(--text-1)" }}
    >
      <p className="font-semibold">{entry.label}</p>
      <p className="text-text-3">Run {entry.run_id.slice(0, 8)}</p>
      <p className="mt-1">
        Unified Score: <span className="font-medium">{entry.unified_score.toFixed(2)}</span>
      </p>
      <p>
        Faithfulness: <span className="font-medium">{entry.faithfulness.toFixed(2)}</span>
      </p>
      <p className="mt-1 font-medium">{entry.deploymentStatus}</p>
    </div>
  );
}

export function EvalHistoryChart({ history }: EvalHistoryChartProps) {
  if (history.length === 0) {
    // Guiding, not just stating the gap (direct product review: "enterprise
    // dashboards should guide") -- links straight to the action that would
    // populate this chart.
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-3 rounded-lg border border-border bg-accent/5">
        <p className="text-sm text-text-3">Run your first evaluation to see the score trend here.</p>
        <Link
          href="/evaluation"
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-600"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          Run Evaluation
        </Link>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={history} margin={{ top: 4, right: 16, left: -8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.1)" />
        <XAxis
          dataKey="label"
          stroke="var(--text-3)"
          tick={{ fontSize: 11, fill: "var(--text-3)" }}
        />
        <YAxis
          domain={[0, 1]}
          stroke="var(--text-3)"
          tick={{ fontSize: 11, fill: "var(--text-3)" }}
          tickFormatter={(v: number) => v.toFixed(1)}
        />
        <Tooltip contentStyle={TOOLTIP_STYLE} content={<HistoryTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: "11px", color: "var(--text-3)" }}
        />

        {/* Shaded gate bands, real thresholds from lib/score.ts (evaluator-
            standards.md Rule 2/3/5) -- direct product review: "shade regions
            ... much easier to understand" than bare lines alone. */}
        <ReferenceArea y1={0} y2={HITL_LOWER} fill="#ef4444" fillOpacity={0.06} />
        <ReferenceArea y1={HITL_LOWER} y2={DEPLOY_GATE} fill="#f59e0b" fillOpacity={0.06} />
        <ReferenceArea y1={DEPLOY_GATE} y2={1} fill="#10b981" fillOpacity={0.06} />

        {/* Deployment gate line */}
        <ReferenceLine
          y={DEPLOY_GATE}
          stroke="#10b981"
          strokeDasharray="4 2"
          label={{ value: "Deploy ≥ 0.85", position: "insideTopRight", fontSize: 10, fill: "#10b981" }}
        />
        {/* Faithfulness hard-block line -- FAITHFULNESS_HARD_BLOCK is 0.70
            per ADR-011 (raised from 0.50 on 30-Jul-2026); this chart was
            still plotting the pre-ADR-011 value until this fix. */}
        <ReferenceLine
          y={FAITHFULNESS_HARD_BLOCK}
          stroke="#ef4444"
          strokeDasharray="4 2"
          label={{ value: "Block < 0.70", position: "insideBottomRight", fontSize: 10, fill: "#ef4444" }}
        />

        <Line
          type="monotone"
          dataKey="unified_score"
          name="Unified Score"
          stroke="#F59E0B"
          strokeWidth={2}
          dot={{ r: 3, fill: "#F59E0B" }}
          activeDot={{ r: 5 }}
        />
        <Line
          type="monotone"
          dataKey="faithfulness"
          name="Faithfulness"
          stroke="#06b6d4"
          strokeWidth={1.5}
          dot={{ r: 2, fill: "#06b6d4" }}
          strokeDasharray="4 2"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
