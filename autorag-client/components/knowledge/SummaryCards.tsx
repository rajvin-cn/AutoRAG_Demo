"use client";

/**
 * Knowledge Base Summary Dashboard — Chapter 32.7.
 * All figures are real: document/chunk counts from the Documents endpoints,
 * storage from summed source file_size. Vector storage / avg chunk size are not
 * exposed by any endpoint and are intentionally not shown.
 */

import { Files, Boxes, CheckCircle2, Gauge, HardDrive, Layers } from "lucide-react";

import { Card } from "@/components/ui/card";
import { formatBytes, type KnowledgeStats } from "@/lib/knowledge";

interface SummaryCardsProps {
  stats: KnowledgeStats;
  isLoading: boolean;
}

export function SummaryCards({ stats, isLoading }: SummaryCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="h-24 animate-pulse bg-bg-input" />
        ))}
      </div>
    );
  }

  const cards = [
    { label: "Documents", value: String(stats.totalDocuments), icon: Files, color: "text-blue-400" },
    { label: "Collections", value: String(stats.collections), icon: Layers, color: "text-violet-400" },
    { label: "Total Chunks", value: stats.totalChunks.toLocaleString(), icon: Boxes, color: "text-cyan-400" },
    { label: "Indexed Chunks", value: stats.indexedChunks.toLocaleString(), icon: CheckCircle2, color: "text-green-400" },
    {
      label: "Retrieval Readiness",
      value: `${Math.round(stats.retrievalReadiness * 100)}%`,
      icon: Gauge,
      color: stats.retrievalReadiness >= 0.85 ? "text-green-400" : "text-amber-400",
    },
    { label: "Storage Used", value: formatBytes(stats.storageBytes), icon: HardDrive, color: "text-slate-300" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-400">{card.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-50">{card.value}</p>
              </div>
              <Icon className={`h-5 w-5 ${card.color}`} aria-hidden="true" />
            </div>
          </Card>
        );
      })}
    </div>
  );
}
