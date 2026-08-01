"use client";

import { FileJson } from "lucide-react";

import type { AuditEvent } from "@/types";

interface ExportJSONButtonProps {
  items: AuditEvent[];
}

/** Client-side JSON export of the currently loaded page of audit events --
 * same real-data scope as ExportCSVButton.tsx (no server-side export
 * endpoint exists, so only the fetched page, not the full filtered set). */
export function ExportJSONButton({ items }: ExportJSONButtonProps) {
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `audit-log-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={items.length === 0}
      title="Exports the currently loaded page of results"
      className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm font-medium text-text-2 hover:bg-accent/5 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
      Export JSON
    </button>
  );
}
