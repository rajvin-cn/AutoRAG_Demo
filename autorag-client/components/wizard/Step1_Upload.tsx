"use client";

import { useRef, useState } from "react";
import { FileText, Loader2, ShieldCheck, UploadCloud, Globe, Database, Zap } from "lucide-react";

import type { WizardState } from "@/lib/wizard";

const ACCEPTED_EXT = [".pdf", ".docx", ".txt"];
const ACCEPTED_MIME =
  "application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";
const MAX_BYTES = 25 * 1024 * 1024;

/* ── Source card definitions ─────────────────────────────────────── */
interface SourceCard {
  id: string;
  label: string;
  desc: string;
  icon: React.ElementType;
  available: boolean;
}

const SOURCES: SourceCard[] = [
  { id: "file", label: "File Upload", desc: "Upload documents from your local machine", icon: UploadCloud, available: true },
  { id: "s3", label: "Amazon S3", desc: "Connect to an Amazon S3 bucket", icon: Database, available: false },
  { id: "gcs", label: "Google Cloud Storage", desc: "Connect to a GCS bucket", icon: Database, available: false },
  { id: "azure", label: "Azure Blob Storage", desc: "Connect to Azure Blob Storage", icon: Database, available: false },
  { id: "url", label: "URL / Web", desc: "Ingest data from websites or web pages", icon: Globe, available: false },
  { id: "db", label: "Database", desc: "Connect to your SQL / NoSQL database", icon: Database, available: false },
  { id: "api", label: "HTTP API", desc: "Ingest data from an HTTP API endpoint", icon: Zap, available: false },
];

interface Step1UploadProps {
  upload: WizardState["upload"];
  onUpload: (file: File) => void;
}

export function Step1_Upload({ upload, onUpload }: Step1UploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedSource, setSelectedSource] = useState<string>("file");

  function validateAndUpload(file: File | undefined) {
    if (!file) return;
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!ACCEPTED_EXT.includes(ext)) {
      setLocalError(`Unsupported type "${ext}". Use PDF, DOCX, or TXT.`);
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
    <div className="space-y-5">
      <div>
        <h2 className="text-h5 font-semibold text-slate-100">Select Knowledge Sources</h2>
        <p className="mt-1 text-body-sm text-slate-400">
          Choose one or more sources from where your data will be ingested.
        </p>
      </div>

      {/* Source grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {SOURCES.map((src) => {
          const Icon = src.icon;
          const isSelected = selectedSource === src.id;
          return (
            <button
              key={src.id}
              type="button"
              onClick={() => src.available && setSelectedSource(src.id)}
              disabled={!src.available}
              className={[
                "relative flex flex-col items-center gap-2.5 rounded-xl border p-4 text-center transition-all",
                isSelected
                  ? "border-accent bg-accent/10 ring-2 ring-accent/30"
                  : src.available
                  ? "border-line bg-bg-main hover:border-accent/40 hover:bg-bg-card-hover cursor-pointer"
                  : "border-line bg-bg-main opacity-45 cursor-not-allowed",
              ].join(" ")}
              title={!src.available ? "Coming soon" : src.label}
            >
              <div
                className={[
                  "flex h-10 w-10 items-center justify-center rounded-xl",
                  isSelected ? "bg-accent/20" : "bg-bg-card",
                ].join(" ")}
              >
                <Icon
                  className={[
                    "h-5 w-5",
                    isSelected ? "text-accent-light" : "text-slate-500",
                  ].join(" ")}
                  aria-hidden="true"
                />
              </div>
              <div>
                <p
                  className={[
                    "text-xs font-semibold leading-tight",
                    isSelected ? "text-slate-100" : "text-slate-300",
                  ].join(" ")}
                >
                  {src.label}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500 leading-tight">{src.desc}</p>
              </div>
              {!src.available && (
                <span className="absolute right-2 top-2 rounded-full bg-bg-card px-1.5 py-0.5 text-[9px] font-medium text-slate-600 ring-1 ring-line">
                  Soon
                </span>
              )}
              {isSelected && (
                <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent">
                  <svg viewBox="0 0 10 10" className="h-2.5 w-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 5l2.5 2.5L8 3" />
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* File upload zone — only shown when File Upload is selected */}
      {selectedSource === "file" && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); validateAndUpload(e.dataTransfer.files[0]); }}
            className={[
              "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
              dragging ? "border-accent bg-accent/10" : "border-line hover:border-accent/50 hover:bg-bg-card-hover/40",
            ].join(" ")}
          >
            {busy ? (
              <Loader2 className="h-7 w-7 animate-spin text-accent-light" aria-hidden="true" />
            ) : (
              <UploadCloud className="h-7 w-7 text-slate-500" aria-hidden="true" />
            )}
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-slate-200">
                {busy ? "Uploading…" : "Drop a file here or click to browse"}
              </p>
              <p className="text-xs text-slate-500">PDF, DOCX, TXT · Max 25 MB</p>
            </div>
            {upload.fileName && !busy && (
              <p className="text-xs text-accent-light">{upload.fileName}</p>
            )}
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_MIME}
              className="hidden"
              onChange={(e) => validateAndUpload(e.target.files?.[0])}
            />
          </button>

          {(localError || upload.status === "error") && (
            <p className="text-caption text-status-error" role="alert">
              {localError ?? `Upload failed: ${upload.error}`}
            </p>
          )}

          {result && (
            <div className="rounded-lg border border-line bg-bg-input p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-status-success">
                <FileText className="h-4 w-4" aria-hidden="true" />
                Ingested &middot; {result.chunk_count} chunks
              </div>
              <dl className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                <div>
                  <dt className="text-slate-500">Document ID</dt>
                  <dd className="font-mono text-sky-300">{result.document_id.slice(0, 12)}&hellip;</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Job</dt>
                  <dd className="font-mono text-sky-300">{result.job_id.slice(0, 12)}&hellip;</dd>
                </div>
              </dl>
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-accent-light" aria-hidden="true" />
                {result.pii_detected.length > 0
                  ? `PII masked: ${result.pii_detected.join(", ")}`
                  : "No PII detected"}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
