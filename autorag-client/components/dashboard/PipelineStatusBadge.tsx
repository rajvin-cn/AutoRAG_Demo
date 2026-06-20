import type { PipelineStatus } from "@/types";

interface PipelineStatusBadgeProps {
  status: PipelineStatus;
}

const STATUS_STYLES: Record<PipelineStatus, { label: string; classes: string }> = {
  active: { label: "Active", classes: "text-green-400 bg-green-900/30" },
  draft: { label: "Draft", classes: "text-blue-300 bg-blue-900/30" },
  deprecated: { label: "Deprecated", classes: "text-yellow-400 bg-yellow-900/30" },
  archived: { label: "Archived", classes: "text-slate-400 bg-slate-700/40" },
};

/** Pill showing a pipeline's lifecycle status (draft|active|deprecated|archived). */
export function PipelineStatusBadge({ status }: PipelineStatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.draft;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style.classes}`}
      data-status={status}
    >
      {style.label}
    </span>
  );
}
