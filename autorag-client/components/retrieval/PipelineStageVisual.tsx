import { PipelineStageCard } from "@/components/retrieval/PipelineStageCard";
import type { RetrievalStage } from "@/types";

interface PipelineStageVisualProps {
  stages: RetrievalStage[];
}

export function PipelineStageVisual({ stages }: PipelineStageVisualProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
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
