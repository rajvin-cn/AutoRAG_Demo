'use client';

/**
 * MetricsDashboard — Retrieval performance metrics
 * Chapter 22.11: Retrieval Metrics
 * Displays: Total latency, per-stage timing breakdown, token count
 * Rule 86: Cost and latency monitoring compliance
 */

import { Clock, Zap, FileText, AlertTriangle } from 'lucide-react';
import type { RetrievalMetrics } from '@/types';

interface MetricsDashboardProps {
  metrics?: RetrievalMetrics;
}

export function MetricsDashboard({ metrics }: MetricsDashboardProps) {
  if (!metrics) {
    return (
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Performance Metrics</h2>
        <div className="bg-[#0D1629] border border-[#1E293B] rounded-lg p-8 text-center">
          <Clock className="w-12 h-12 text-[#64748B] mx-auto mb-3" />
          <p className="text-[#94A3B8] text-sm">
            Run a retrieval query to see performance metrics
          </p>
        </div>
      </div>
    );
  }

  const getTotalLatencyStatus = () => {
    const latency = metrics.total_latency_ms;
    if (latency < 1000) {
      return { color: 'text-[#10B981]', label: 'Excellent', icon: '✓' };
    }
    if (latency < 3000) {
      return { color: 'text-[#F59E0B]', label: 'Good', icon: '!' };
    }
    return { color: 'text-[#EF4444]', label: 'Slow', icon: '⚠' };
  };

  const status = getTotalLatencyStatus();

  return (
    <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <Zap className="w-5 h-5 text-[#7C3AED]" />
        Performance Metrics
      </h2>

      {/* Total Latency - Primary Metric */}
      <div className="bg-gradient-to-br from-[#0D1629] to-[#1E293B] border-2 border-[#7C3AED] rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[#94A3B8]">Total Latency</span>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${status.color} bg-opacity-10`}>
            {status.icon} {status.label}
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className={`text-4xl font-bold font-mono ${status.color}`}>
            {metrics.total_latency_ms}
          </span>
          <span className="text-lg text-[#64748B]">ms</span>
        </div>
        {metrics.total_latency_ms >= 3000 && (
          <div className="mt-3 flex items-start gap-2 text-xs text-[#EF4444]">
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
            <p>
              Latency exceeds SLA threshold (3000ms). Review retrieval configuration or enable caching.
            </p>
          </div>
        )}
      </div>

      {/* Stage Breakdown Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <MetricCard
          label="Rewrite"
          value={metrics.rewrite_time_ms}
          unit="ms"
          percentage={(metrics.rewrite_time_ms / metrics.total_latency_ms) * 100}
        />
        <MetricCard
          label="Embedding"
          value={metrics.embedding_time_ms}
          unit="ms"
          percentage={(metrics.embedding_time_ms / metrics.total_latency_ms) * 100}
        />
        <MetricCard
          label="Search"
          value={metrics.search_time_ms}
          unit="ms"
          percentage={(metrics.search_time_ms / metrics.total_latency_ms) * 100}
        />
        <MetricCard
          label="Rerank"
          value={metrics.rerank_time_ms}
          unit="ms"
          percentage={(metrics.rerank_time_ms / metrics.total_latency_ms) * 100}
        />
        <MetricCard
          label="Compression"
          value={metrics.compression_time_ms}
          unit="ms"
          percentage={(metrics.compression_time_ms / metrics.total_latency_ms) * 100}
        />
        <MetricCard
          label="Retrieval"
          value={metrics.retrieval_time_ms}
          unit="ms"
          percentage={(metrics.retrieval_time_ms / metrics.total_latency_ms) * 100}
        />
      </div>

      {/* Token Count */}
      <div className="bg-[#0D1629] border border-[#1E293B] rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#64748B]" />
            <span className="text-sm text-[#94A3B8]">Retrieved Tokens</span>
          </div>
          <span className="text-lg font-bold font-mono text-white">
            {metrics.retrieved_tokens.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  label: string;
  value: number;
  unit: string;
  percentage: number;
}

function MetricCard({ label, value, unit, percentage }: MetricCardProps) {
  const getLatencyColor = (ms: number) => {
    if (ms < 100) return 'text-[#10B981]';
    if (ms < 500) return 'text-[#F59E0B]';
    return 'text-[#EF4444]';
  };

  return (
    <div className="bg-[#0D1629] border border-[#1E293B] rounded-lg p-3 transition-all motion-safe:hover:border-[#7C3AED]">
      <p className="text-xs text-[#64748B] mb-1">{label}</p>
      <div className="flex items-baseline gap-1 mb-1">
        <span className={`text-lg font-bold font-mono ${getLatencyColor(value)}`}>
          {value}
        </span>
        <span className="text-xs text-[#64748B]">{unit}</span>
      </div>
      <div className="flex items-center gap-2">
        {/* Progress Bar */}
        <div className="flex-1 h-1.5 bg-[#1E293B] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#7C3AED] rounded-full transition-all duration-500"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <span className="text-xs text-[#64748B] font-mono">
          {percentage.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}
