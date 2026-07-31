"use client";

/**
 * Dashboard AI-observability cards: Running Experiments, Observability
 * Status, Recent Evaluations, Recent Deployments. "AI Quality" moved out to
 * its own AIQualityPanel (31-Jul-2026 dashboard review: "feels isolated...
 * make it a proper quality card" -- a single StatCard couldn't fit Unified
 * Score/Faithfulness/Recall/Latency/Gate). "Active Pipelines" and
 * "Documents" live in KpiRow above.
 */

import Link from "next/link";
import { FlaskConical, HeartPulse, History, Rocket } from "lucide-react";

import { StatCard } from "@/components/ui/stat-card";
import { formatScorePercent } from "@/lib/score";
import { relativeTime } from "@/lib/format";
import {
  computeObservabilityStatus,
  countRunningExperiments,
  recentDeployments,
  recentEvaluations,
} from "@/lib/dashboard-observability";
import type { DeepHealth, Deployment, ExperimentApiRecord } from "@/types";

interface AIObservabilityCardsProps {
  experiments: ExperimentApiRecord[];
  experimentsLoading: boolean;
  deployments: Deployment[];
  deploymentsLoading: boolean;
  deepHealth: DeepHealth | null;
  deepHealthLoading: boolean;
}

export function AIObservabilityCards({
  experiments,
  experimentsLoading,
  deployments,
  deploymentsLoading,
  deepHealth,
  deepHealthLoading,
}: AIObservabilityCardsProps) {
  const v = (loading: boolean, val: string | number) => (loading ? "—" : val);

  const runningCount = countRunningExperiments(experiments);
  const obsStatus = computeObservabilityStatus(deepHealth);
  const [latestEval] = recentEvaluations(experiments, 1);
  const [latestDeploy] = recentDeployments(deployments, 1);

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <Link href="/experiments">
        <StatCard
          label="Running Experiments"
          value={v(experimentsLoading, runningCount)}
          hint={`${experiments.length} total, last ${experiments.length > 0 ? "40" : "0"} shown`}
          icon={FlaskConical}
          iconColor="#8B5CF6"
        />
      </Link>
      <Link href="/health">
        <StatCard
          label="Observability Status"
          value={v(deepHealthLoading, obsStatus.totalCount === 0 ? "—" : `${obsStatus.onlineCount}/${obsStatus.totalCount}`)}
          hint={deepHealthLoading ? undefined : obsStatus.allCriticalOnline ? "All critical services online" : "Critical service degraded"}
          icon={HeartPulse}
          iconColor={obsStatus.allCriticalOnline ? "#10B981" : "#DC2626"}
        />
      </Link>
      <Link href="/experiments">
        <StatCard
          label="Recent Evaluations"
          value={v(experimentsLoading, latestEval ? formatScorePercent(latestEval.unified_score) : "—")}
          hint={latestEval?.created_at ? relativeTime(latestEval.created_at) : "No evaluations yet"}
          icon={History}
          iconColor="#F59E0B"
        />
      </Link>
      <Link href="/deploy">
        <StatCard
          label="Recent Deployments"
          value={v(deploymentsLoading, latestDeploy ? latestDeploy.status : "—")}
          hint={latestDeploy?.created_at ? relativeTime(latestDeploy.created_at) : "No deployments yet"}
          icon={Rocket}
          iconColor="#0EA5E9"
        />
      </Link>
    </div>
  );
}
