"use client";

/**
 * Recommended Workflow diagram (EPIC-03, 02-Aug-2026) -- a static visual of
 * the real, existing navigation path (every link below is a real route this
 * app already has), so a failed run tells the user exactly where to go next
 * instead of leaving them to infer it from the page's own nav.
 */

import Link from "next/link";
import { ArrowDown } from "lucide-react";

interface RecommendedWorkflowProps {
  pipelineId: string;
}

const STEPS = (pipelineId: string) => [
  { label: "Evaluation Failed", href: null },
  { label: "Open Retrieval Explorer", href: "/retrieve" },
  { label: "Review Diagnoser Findings", href: `/diagnose?pipeline_id=${pipelineId}` },
  { label: "Apply Improver Suggestions", href: `/improve?pipeline_id=${pipelineId}` },
  { label: "Create Pipeline Version v2", href: `/pipelines/${pipelineId}/history` },
  { label: "Re-evaluate", href: "/evaluation" },
  { label: "Compare v1 vs v2", href: `/pipelines/${pipelineId}/history` },
  { label: "Deploy", href: "/deploy" },
];

export function RecommendedWorkflow({ pipelineId }: RecommendedWorkflowProps) {
  const steps = STEPS(pipelineId);
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <ol className="flex flex-col items-start gap-1">
        {steps.map((step, i) => (
          <li key={step.label} className="flex w-full flex-col items-start">
            {step.href ? (
              <Link
                href={step.href}
                className="rounded-lg border border-border bg-accent/5 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent/10"
              >
                {step.label}
              </Link>
            ) : (
              <span className="rounded-lg bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-700">
                {step.label}
              </span>
            )}
            {i < steps.length - 1 && (
              <ArrowDown className="my-1 ml-3 h-3.5 w-3.5 text-text-3" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
