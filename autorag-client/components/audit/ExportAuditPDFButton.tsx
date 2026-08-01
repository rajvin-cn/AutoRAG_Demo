"use client";

import { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { FileDown, Loader2 } from "lucide-react";

import type { AuditEvent } from "@/types";
import { AuditReportDocument } from "@/lib/pdf/AuditReportDocument";

interface ExportAuditPDFButtonProps {
  items: AuditEvent[];
}

export function ExportAuditPDFButton({ items }: ExportAuditPDFButtonProps) {
  const [generating, setGenerating] = useState(false);

  async function handleExport() {
    setGenerating(true);
    try {
      const blob = await pdf(<AuditReportDocument items={items} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `AutoRAG-Audit-Report-${new Date().toISOString().slice(0, 10)}.pdf`;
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
      disabled={generating || items.length === 0}
      title="Exports the currently loaded page of results"
      className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm font-medium text-text-2 hover:bg-accent/5 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {generating ? <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" /> : <FileDown className="h-3.5 w-3.5" aria-hidden="true" />}
      {generating ? "Generating…" : "Export PDF"}
    </button>
  );
}
