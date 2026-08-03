"use client";

/** "Download Deployment Validation Report" -- PDF Phase 3, part 3. */

import { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { FileDown, Loader2 } from "lucide-react";

import type { Deployment, PipelineVersionSummary, PipelineWithRun, ScoreResult } from "@/types";
import { ValidationReportDocument } from "@/lib/pdf/ValidationReportDocument";

interface ExportValidationReportButtonProps {
  pipeline: PipelineWithRun;
  score: ScoreResult;
  currentProductionDeployment: Deployment | null;
  history: Deployment[];
  /** The version matching pipeline.current_version, if loaded -- powers the
   * report's Configuration Snapshot section. Null renders that section
   * absent rather than fabricating config values. */
  versionConfig: PipelineVersionSummary | null;
}

export function ExportValidationReportButton({
  pipeline,
  score,
  currentProductionDeployment,
  history,
  versionConfig,
}: ExportValidationReportButtonProps) {
  const [generating, setGenerating] = useState(false);

  async function handleExport() {
    setGenerating(true);
    try {
      const blob = await pdf(
        <ValidationReportDocument
          pipeline={pipeline}
          score={score}
          currentProductionDeployment={currentProductionDeployment}
          history={history}
          versionConfig={versionConfig}
        />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `AutoRAG-Validation-Report-${pipeline.name.replace(/\s+/g, "_")}-${score.run_id.slice(0, 8)}.pdf`;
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
      {generating ? "Generating…" : "Download Validation Report"}
    </button>
  );
}
