import type { PipelineStatus } from "@/types";

interface PipelineStatusBadgeProps {
  status: PipelineStatus;
}

/* Semantic status colors -- these were leftover dark-theme values (e.g.
 * text-amber-400 on bg-amber-900/30) that read as washed-out/disabled on the
 * light Mission Control shell (13-Jul-2026 contrast correction). Real
 * bordered pills, matching the light-theme READY/PENDING/BLOCKED spec. */
const STATUS_STYLES: Record<PipelineStatus, { label: string; classes: string }> = {
  draft: { label: "Draft", classes: "text-[#475467] bg-[#F3F6FA] ring-1 ring-inset ring-[#D0D5DD]" },
  ready: { label: "Ready", classes: "text-[#027A48] bg-[#ECFDF3] ring-1 ring-inset ring-[#ABEFC6]" },
  pending: { label: "Pending", classes: "text-[#B54708] bg-[#FFFAEB] ring-1 ring-inset ring-[#FEDF89]" },
  running: { label: "Running", classes: "text-[#3448C5] bg-[#E8EEFF] ring-1 ring-inset ring-[#C7D2FE]" },
  failed: { label: "Failed", classes: "text-[#B42318] bg-[#FEF3F2] ring-1 ring-inset ring-[#FECDCA]" },
  decommissioned: { label: "Decommissioned", classes: "text-[#667085] bg-[#F3F6FA] ring-1 ring-inset ring-[#E4E7EC]" },
};

/** Pill showing a pipeline's lifecycle status (pending|running|ready|failed|decommissioned). */
export function PipelineStatusBadge({ status }: PipelineStatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style.classes}`}
      data-status={status}
    >
      {style.label}
    </span>
  );
}
