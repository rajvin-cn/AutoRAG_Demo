"use client";

/**
 * Metadata Inspector — Chapter 32.11. Real DocumentDetail fields only. Spec fields
 * with no backing data (owner beyond uploaded_by, language, pipeline link) are
 * omitted rather than fabricated.
 */

import { Card } from "@/components/ui/card";
import { relativeTime } from "@/lib/format";
import type { DocumentDetail } from "@/types";

interface MetadataInspectorProps {
  detail: DocumentDetail | null;
}

export function MetadataInspector({ detail }: MetadataInspectorProps) {
  return (
    <Card className="p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-200">Metadata Inspector</h3>

      {!detail ? (
        <p className="text-sm text-slate-400">Select a document to inspect its metadata.</p>
      ) : (
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
            <Field label="Document" value={detail.file_name} />
            <Field label="Uploaded By" value={detail.uploaded_by} />
            <Field label="Uploaded" value={relativeTime(detail.uploaded_at)} />
            <Field label="Type" value={detail.mime_type} />
            <Field label="Status" value={detail.status} />
            <Field label="Chunks" value={`${detail.indexed_chunks}/${detail.chunk_count} indexed`} />
          </dl>

          {(detail.tags?.length || detail.categories?.length) && (
            <div className="flex flex-wrap gap-1.5">
              {detail.categories?.map((c) => (
                <span key={`cat-${c}`} className="rounded-full bg-violet-500/15 px-2 py-0.5 text-xs text-violet-300">
                  {c}
                </span>
              ))}
              {detail.tags?.map((t) => (
                <span key={`tag-${t}`} className="rounded-full bg-white/[0.03] px-2 py-0.5 text-xs text-slate-400">
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 truncate text-sm text-slate-200" title={value}>
        {value}
      </dd>
    </div>
  );
}
