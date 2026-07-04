"use client";

/**
 * Summary Cards — Chapter 31.6 Major Sections
 * Displays total docs and counts by status (uploaded/processing/indexed/failed)
 */

import { Files, Clock, CheckCircle, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Document } from "@/types";

interface SummaryCardsProps {
  documents: Document[];
  isLoading: boolean;
}

export default function SummaryCards({ documents, isLoading }: SummaryCardsProps) {
  // Calculate counts by status
  const total = documents.length;
  const processing = documents.filter((d) =>
    ["validating", "chunking", "embedding"].includes(d.status)
  ).length;
  const indexed = documents.filter((d) => d.status === "indexed").length;
  const failed = documents.filter((d) => d.status === "failed").length;

  const cards = [
    {
      label: "Total Documents",
      value: total,
      icon: Files,
      color: "text-blue-500",
    },
    {
      label: "Processing",
      value: processing,
      icon: Clock,
      color: "text-amber-500",
    },
    {
      label: "Indexed",
      value: indexed,
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      label: "Failed",
      value: failed,
      icon: XCircle,
      color: "text-red-500",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 h-24 animate-pulse bg-muted" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <p className="text-3xl font-bold mt-1">{card.value}</p>
              </div>
              <Icon className={`h-8 w-8 ${card.color}`} />
            </div>
          </Card>
        );
      })}
    </div>
  );
}
