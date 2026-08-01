"use client";

/**
 * "Export Evaluation Report" -- primary PDF export entry point (EPIC-07 PDF
 * scope, .claude/docs/roadmap/VERSION_5_ROADMAP.md §26.1). Renders the report
 * client-side with @react-pdf/renderer (`pdf(...).toBlob()`) and triggers a
 * browser download -- no backend endpoint needed since every field the report
 * uses is already present on the ScoreResult already loaded into the page.
 */

import { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { FileDown, Loader2 } from "lucide-react";

import type { ScoreResult } from "@/types";
import { EvaluationReportDocument } from "@/lib/pdf/EvaluationReportDocument";
import { buildAppendixPayload, sha256Hex } from "@/lib/pdf/integrity";

interface ExportReportButtonProps {
  score: ScoreResult;
  question: string | null;
  pipelineName: string;
}

export function ExportReportButton({ score, question, pipelineName }: ExportReportButtonProps) {
  const [generating, setGenerating] = useState(false);

  async function handleExport() {
    setGenerating(true);
    try {
      const integrityHash = await sha256Hex(buildAppendixPayload(score));
      const blob = await pdf(
        <EvaluationReportDocument
          score={score}
          question={question}
          pipelineName={pipelineName}
          integrityHash={integrityHash}
        />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `AutoRAG-Evaluation-Report-${pipelineName.replace(/\s+/g, "_")}-${score.run_id.slice(0, 8)}.pdf`;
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
      {generating ? "Generating…" : "Export Evaluation Report"}
    </button>
  );
}
