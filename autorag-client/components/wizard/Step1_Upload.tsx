"use client";

import { useRef, useState } from "react";
import { FileText, Loader2, ShieldCheck, UploadCloud } from "lucide-react";

import type { WizardState } from "@/lib/wizard";

const ACCEPTED_EXT = [".pdf", ".docx", ".txt"];
const ACCEPTED_MIME =
  "application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";
const MAX_BYTES = 25 * 1024 * 1024; // 25 MB client-side guard (defense-in-depth, Rule 70)

interface Step1UploadProps {
  upload: WizardState["upload"];
  /** Performs the multipart /ingest call + dispatches the result (parent-owned). */
  onUpload: (file: File) => void;
}

/** Step 1 — drag-and-drop / picker for PDF·DOCX·TXT → POST /ingest (API_SPEC #2). */
export function Step1_Upload({ upload, onUpload }: Step1UploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function validateAndUpload(file: File | undefined) {
    if (!file) return;
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!ACCEPTED_EXT.includes(ext)) {
      setLocalError(`Unsupported file type "${ext}". Use PDF, DOCX, or TXT.`);
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError("File exceeds the 25 MB limit.");
      return;
    }
    setLocalError(null);
    onUpload(file);
  }

  const busy = upload.status === "uploading";
  const result = upload.result;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">Upload a document</h2>
        <p className="mt-1 text-sm text-slate-400">
          PDF, DOCX, or TXT. PII is masked at ingestion before any storage or LLM call.
        </p>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          validateAndUpload(e.dataTransfer.files[0]);
        }}
        className={[
          "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
          dragging ? "border-accent bg-accent/10" : "border-line hover:border-accent/60",
        ].join(" ")}
      >
        {busy ? (
          <Loader2 className="h-8 w-8 animate-spin text-accent-light" aria-hidden="true" />
        ) : (
          <UploadCloud className="h-8 w-8 text-slate-400" aria-hidden="true" />
        )}
        <span className="text-sm font-medium text-slate-200">
          {busy ? "Uploading…" : "Drop a file here or click to browse"}
        </span>
        {upload.fileName && !busy && (
          <span className="text-xs text-slate-500">{upload.fileName}</span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_MIME}
          className="hidden"
          onChange={(e) => validateAndUpload(e.target.files?.[0])}
        />
      </button>

      {localError && (
        <p className="text-sm text-status-error" role="alert">
          {localError}
        </p>
      )}
      {upload.status === "error" && upload.error && (
        <p className="text-sm text-status-error" role="alert">
          Upload failed: {upload.error}
        </p>
      )}

      {result && (
        <div className="rounded-lg border border-line bg-bg-input p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-status-success">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Ingested · {result.chunk_count} chunks
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-400">
            <div>
              <dt className="text-slate-500">Document ID</dt>
              <dd className="font-mono text-sky-300">{result.document_id.slice(0, 12)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Job</dt>
              <dd className="font-mono text-sky-300">{result.job_id.slice(0, 12)}</dd>
            </div>
          </dl>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-light" aria-hidden="true" />
            {result.pii_detected.length > 0
              ? `PII masked: ${result.pii_detected.join(", ")}`
              : "No PII detected"}
          </p>
        </div>
      )}
    </div>
  );
}
