import { PipelineStageCard } from "@/components/retrieval/PipelineStageCard";
import type { RetrievalStage } from "@/types";

interface PipelineStageVisualProps {
  stages: RetrievalStage[];
}

export function PipelineStageVisual({ stages }: PipelineStageVisualProps) {
  return (
    <div className="rounded-xl border border-line bg-bg-card p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Retrieval Pipeline
      </h3>
      <div>
        {stages.map((stage, i) => (
          <PipelineStageCard
            key={stage.stage_name}
            stage={stage}
            isLast={i === stages.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
