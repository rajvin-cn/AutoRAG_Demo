"use client";

/** "Export Benchmark Report" -- PDF Phase 3, part 2 (VERSION_5_ROADMAP.md §26.1). */

import { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { FileDown, Loader2 } from "lucide-react";

import type { BatchEvaluation, BatchRun, BatchRunSummary } from "@/types";
import { BenchmarkReportDocument } from "@/lib/pdf/BenchmarkReportDocument";

interface ExportBenchmarkReportButtonProps {
  pipelineName: string;
  batchRun: BatchRun;
  summary: BatchRunSummary;
  results: BatchEvaluation[];
  conclusion: string;
  recommendations: string[];
}

export function ExportBenchmarkReportButton({
  pipelineName,
  batchRun,
  summary,
  results,
  conclusion,
  recommendations,
}: ExportBenchmarkReportButtonProps) {
  const [generating, setGenerating] = useState(false);

  async function handleExport() {
    setGenerating(true);
    try {
      const blob = await pdf(
        <BenchmarkReportDocument
          pipelineName={pipelineName}
          batchRun={batchRun}
          summary={summary}
          results={results}
          conclusion={conclusion}
          recommendations={recommendations}
        />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `AutoRAG-Benchmark-Report-${pipelineName.replace(/\s+/g, "_")}-${batchRun.id.slice(0, 8)}.pdf`;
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
      className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-text-2 hover:bg-accent/5 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="inline-flex items-center gap-1.5">
        {generating ? (
          <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
        ) : (
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {generating ? "Generating…" : "Export Benchmark Report"}
      </span>
    </button>
  );
}
