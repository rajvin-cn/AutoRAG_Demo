"use client";

/**
 * "Export Comparison Report" -- PDF Phase 3 (VERSION_5_ROADMAP.md §26.1),
 * built once against the shared lib/pdf/ framework. Compares the current
 * pipeline version against the immediately preceding one (the simplest,
 * honest default -- no arbitrary version-picker UI yet).
 */

import { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { FileDown, Loader2 } from "lucide-react";

import type { PipelineVersionSummary } from "@/types";
import { ComparisonReportDocument } from "@/lib/pdf/ComparisonReportDocument";

interface ExportComparisonReportButtonProps {
  pipelineName: string;
  versionA: PipelineVersionSummary;
  versionB: PipelineVersionSummary;
}

export function ExportComparisonReportButton({ pipelineName, versionA, versionB }: ExportComparisonReportButtonProps) {
  const [generating, setGenerating] = useState(false);

  async function handleExport() {
    setGenerating(true);
    try {
      const blob = await pdf(
        <ComparisonReportDocument pipelineName={pipelineName} versionA={versionA} versionB={versionB} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `AutoRAG-Comparison-Report-${pipelineName.replace(/\s+/g, "_")}-v${versionA.version_number}-vs-v${versionB.version_number}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleExport()}
      disabled={generating}
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-text-2 hover:bg-accent/5 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {generating ? (
        <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
      ) : (
        <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {generating ? "Generating…" : `Export Comparison Report (v${versionA.version_number} vs v${versionB.version_number})`}
    </button>
  );
}
