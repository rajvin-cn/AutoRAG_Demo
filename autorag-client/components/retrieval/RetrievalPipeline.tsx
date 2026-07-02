'use client';

/**
 * RetrievalPipeline — Visual workflow of 8-stage retrieval
 * Chapter 22.9: Retrieval Pipeline Visualization
 * Shows: Query → Rewrite → Embedding → Dense → BM25 → Hybrid → Reranker → Compression → Final
 */

import { CheckCircle2, Clock, AlertCircle, Loader2, ChevronRight } from 'lucide-react';
import type { RetrievalStage } from '@/types';

interface RetrievalPipelineProps {
  stages?: RetrievalStage[];
  isLoading?: boolean;
}

const STAGE_LABELS: Record<string, string> = {
  rewrite: 'Query Rewrite',
  embedding: 'Embedding',
  dense_search: 'Dense Search',
  bm25: 'BM25 Search',
  hybrid_merge: 'Hybrid Merge',
  reranker: 'Reranker',
  compression: 'Context Compression',
  final_context: 'Final Context',
};

export function RetrievalPipeline({ stages, isLoading = false }: RetrievalPipelineProps) {
  if (!stages || stages.length === 0) {
    return (
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-8 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-[#1E293B] rounded-full flex items-center justify-center mx-auto mb-4">
            <ChevronRight className="w-8 h-8 text-[#64748B]" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No Retrieval Results Yet</h3>
          <p className="text-[#94A3B8] text-sm">
            Run a query above to see the retrieval pipeline visualization
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6">
      <h2 className="text-xl font-semibold text-white mb-6">Retrieval Pipeline</h2>

      <div className="space-y-3">
        {stages.map((stage, index) => (
          <div key={stage.stage_name}>
            <StageCard stage={stage} isLoading={isLoading} />
            {index < stages.length - 1 && (
              <div className="flex justify-center py-2">
                <ChevronRight className="w-5 h-5 text-[#64748B] rotate-90" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function StageCard({ stage, isLoading }: { stage: RetrievalStage; isLoading: boolean }) {
  const getStatusIcon = () => {
    if (isLoading && stage.status === 'running') {
      return <Loader2 className="w-5 h-5 text-[#7C3AED] animate-spin" />;
    }

    switch (stage.status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-[#10B981]" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-[#EF4444]" />;
      case 'running':
        return <Loader2 className="w-5 h-5 text-[#7C3AED] animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-[#64748B]" />;
    }
  };

  const getStatusColor = () => {
    switch (stage.status) {
      case 'completed':
        return 'border-[#10B981]';
      case 'failed':
        return 'border-[#EF4444]';
      case 'running':
        return 'border-[#7C3AED]';
      default:
        return 'border-[#1E293B]';
    }
  };

  const getLatencyColor = (latency: number) => {
    if (latency < 100) return 'text-[#10B981]'; // green
    if (latency < 500) return 'text-[#F59E0B]'; // amber
    return 'text-[#EF4444]'; // red
  };

  return (
    <div
      className={`bg-[#0D1629] border-2 ${getStatusColor()} rounded-xl p-4 transition-all motion-safe:hover:border-[#7C3AED]`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          {getStatusIcon()}
          <div className="flex-1">
            <h3 className="font-semibold text-white">
              {STAGE_LABELS[stage.stage_name] || stage.stage_name}
            </h3>
            {stage.output && (
              <p className="text-xs text-[#94A3B8] mt-1 truncate">{stage.output}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Score Badge */}
          {stage.score !== undefined && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[#94A3B8]">Score:</span>
              <span className={`font-mono font-semibold ${getScoreColor(stage.score)}`}>
                {stage.score.toFixed(3)}
              </span>
            </div>
          )}

          {/* Latency Badge */}
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#64748B]" />
            <span className={`text-sm font-mono font-semibold ${getLatencyColor(stage.latency_ms)}`}>
              {stage.latency_ms}ms
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function getScoreColor(score: number): string {
  if (score >= 0.85) return 'text-[#10B981]'; // green
  if (score >= 0.70) return 'text-[#F59E0B]'; // amber
  return 'text-[#EF4444]'; // red
}
