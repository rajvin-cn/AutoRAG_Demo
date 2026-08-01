/**
 * Pure derivation of the dashboard KPI row from the enriched pipeline list.
 * Kept React-free for unit testing. "Evaluations Today" is approximated from each
 * pipeline's latest_run.finished_at (the only run data the frozen list exposes).
 */

import { isHitlPending } from "@/lib/score";
import type { PipelineWithRun } from "@/types";
import type { JourneyProgress } from "@/components/dashboard/JourneySteps";

export interface DashboardKpis {
  activeCount: number;
  avgScore: number | null;
  evaluationsToday: number;
  pendingHitl: number;
}

export function computeDashboardKpis(
  pipelines: PipelineWithRun[],
  now: number = Date.now(),
): DashboardKpis {
  const today = new Date(now).toDateString();

  let scoreSum = 0;
  let scoreCount = 0;
  let evaluationsToday = 0;
  let activeCount = 0;
  let pendingHitl = 0;

  for (const p of pipelines) {
    if (p.status === "ready") activeCount += 1;
    if (isHitlPending(p.latest_run)) pendingHitl += 1;

    const run = p.latest_run;
    if (run) {
      // unified_score is null when the run never reached Evaluator -- must
      // never silently contribute 0 to the fleet average (13-Jul-2026 fix).
      if (run.unified_score !== null) {
        scoreSum += run.unified_score;
        scoreCount += 1;
      }
      if (run.finished_at && new Date(run.finished_at).toDateString() === today) {
        evaluationsToday += 1;
      }
    }
  }

  return {
    activeCount,
    avgScore: scoreCount > 0 ? scoreSum / scoreCount : null,
    evaluationsToday,
    pendingHitl,
  };
}

/**
 * "What should I do next?" dashboard summary (EPIC-09, 02-Aug-2026 review).
 * One real sentence synthesized from the same journey/alert data already on
 * the page -- replaces the mechanical "1 pipeline - loading documents..."
 * subtitle. Never invents a status; alertCount comes from NeedsAttention's
 * own real deriveAlerts() output, passed in by the caller.
 */
export function deriveDashboardSummary(
  progress: JourneyProgress,
  documentCount: number | null,
  alertCount: number,
): string {
  if (!progress.hasPipeline) {
    return "Create your first pipeline to get started -- it takes about 2 minutes.";
  }
  if (documentCount === 0) {
    return "Your pipeline is ready. Upload documents next so it has something to retrieve from.";
  }
  if (!progress.hasEvaluation && !progress.hasBlockedEvaluation) {
    return "Documents are indexed. Run an evaluation next to measure retrieval and answer quality.";
  }
  if (alertCount > 0) {
    return `${alertCount} pipeline${alertCount === 1 ? "" : "s"} require${alertCount === 1 ? "s" : ""} attention -- see Needs Attention below for the specific reason and recommended action.`;
  }
  if (!progress.hasDeployment) {
    return "Evaluation looks healthy. Review the Deployment Decision on Approve & Deploy when you're ready to go live.";
  }
  return "All monitored pipelines are healthy and deployed. Create another pipeline or review Observer for production trends.";
}
