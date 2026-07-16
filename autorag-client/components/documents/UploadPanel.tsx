"use client";

/**
 * Upload Panel — Chapter 31.8 Upload
 * Drag-drop + multi-file upload with validation and progress tracking
 */

import { useState, useCallback } from "react";
import { Upload, X, CheckCircle, XCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/services/api-client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { UploadProgress } from "@/types";

interface UploadPanelProps {
  onUploadComplete: () => void;
  /** Pipeline / project ID to associate uploaded documents with. Required for ingestion. */
  projectId: string;
}

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/markdown",
  "text/html",
  "text/csv",
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export default function UploadPanel({ onUploadComplete, projectId }: UploadPanelProps) {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: (file: File) =>
      apiClient.ingestDocument(file, projectId),
    onSuccess: (data, file) => {
      setUploads((prev) =>
        prev.map((u) =>
          u.file_name === file.name
            ? { ...u, status: "complete", document_id: data.document_id ?? undefined, progress: 100 }
            : u
        )
      );
      onUploadComplete();
    },
    onError: (error: Error, file) => {
      setUploads((prev) =>
        prev.map((u) =>
          u.file_name === file.name
            ? { ...u, status: "failed", error: error.message, progress: 0 }
            : u
        )
      );
    },
  });

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return `Invalid file type: ${file.type}`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB (max 50MB)`;
    }
    return null;
  };

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;

      const fileArray = Array.from(files);

      fileArray.forEach((file) => {
        // projectId is only "" while the pipeline list is still loading or
        // truly empty (see DocumentsPageClient.tsx) -- fail visibly instead
        // of sending an empty ID the backend rejects as an invalid UUID.
        if (!projectId) {
          setUploads((prev) => [
            ...prev,
            {
              file_name: file.name,
              file_size: file.size,
              progress: 0,
              status: "failed",
              error: "No pipeline selected — create a pipeline first, or wait for the list to load.",
            },
          ]);
          return;
        }

        const error = validateFile(file);

        if (error) {
          setUploads((prev) => [
            ...prev,
            {
              file_name: file.name,
              file_size: file.size,
              progress: 0,
              status: "failed",
              error,
            },
          ]);
          return;
        }

        setUploads((prev) => [
          ...prev,
          {
            file_name: file.name,
            file_size: file.size,
            progress: 0,
            status: "uploading",
          },
        ]);

        uploadMutation.mutate(file);
      });
    },
    [uploadMutation, projectId]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragActive(false);
  }, []);

  const removeUpload = (fileName: string) => {
    setUploads((prev) => prev.filter((u) => u.file_name !== fileName));
  };

  return (
    <Card className="p-6">
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? "border-orange-500 bg-orange-500/10"
            : "border-muted-foreground/25 hover:border-muted-foreground/50"
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-lg font-semibold mb-2">Drop files here or click to upload</p>
        <p className="text-sm text-muted-foreground mb-1">
          Supports PDF, DOCX, TXT, MD, HTML, CSV (max 50MB)
        </p>
        <p className="text-xs text-muted-foreground/70 mb-4">
          Scanned or image-only PDFs are automatically processed via Gemini OCR
        </p>
        <input
          type="file"
          multiple
          accept={ACCEPTED_TYPES.join(",")}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          id="file-upload"
        />
        <Button asChild variant="outline" data-testid="upload-button">
          <label htmlFor="file-upload" className="cursor-pointer">
            Select Files
          </label>
        </Button>
      </div>

      {/* Upload Queue */}
      {uploads.length > 0 && (
        <div className="mt-4 space-y-2">
          <h3 className="font-semibold">Upload Queue</h3>
          {uploads.map((upload) => (
            <div
              key={upload.file_name}
              className="flex items-center gap-3 p-3 bg-muted rounded-lg"
            >
              {upload.status === "complete" && (
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              )}
              {upload.status === "failed" && (
                <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              )}
              {upload.status === "uploading" && (
                <div className="h-5 w-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              )}

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{upload.file_name}</p>
                {upload.error && (
                  <p className="text-xs text-red-500">{upload.error}</p>
                )}
                {upload.status === "uploading" && (
                  <div className="w-full bg-muted-foreground/20 rounded-full h-1.5 mt-1">
                    <div
                      className="bg-orange-500 h-1.5 rounded-full transition-all"
                      style={{ width: "50%" }} // Mock progress
                      data-testid="upload-progress"
                    />
                  </div>
                )}
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeUpload(upload.file_name)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
