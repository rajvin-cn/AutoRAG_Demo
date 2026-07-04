"use client";

/**
 * Documents Table — Chapter 31.9
 * Main data table with columns: name, type, size, uploaded by, date, status, chunks, actions
 */

import { useState } from "react";
import {
  Download,
  Eye,
  RefreshCw,
  Archive,
  Trash2,
  MoreVertical,
  FileText,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/services/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Document, DocumentStatus } from "@/types";

interface DocumentsTableProps {
  documents: Document[];
  isLoading: boolean;
  error: Error | null;
  onRefresh: () => void;
}

export default function DocumentsTable({
  documents,
  isLoading,
  error,
  onRefresh,
}: DocumentsTableProps) {
  const queryClient = useQueryClient();

  const reprocessMutation = useMutation({
    mutationFn: (docId: string) => apiClient.reprocessDocument(docId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (docId: string) => apiClient.deleteDocument(docId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });

  const getStatusBadge = (status: DocumentStatus) => {
    const variants: Record<DocumentStatus, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      uploaded: { variant: "secondary", label: "Uploaded" },
      validating: { variant: "outline", label: "Validating" },
      chunking: { variant: "outline", label: "Chunking" },
      embedding: { variant: "outline", label: "Embedding" },
      indexed: { variant: "default", label: "Indexed" },
      failed: { variant: "destructive", label: "Failed" },
      archived: { variant: "secondary", label: "Archived" },
    };

    const config = variants[status];
    return (
      <Badge variant={config.variant} className={status === "indexed" ? "bg-green-500" : ""}>
        {config.label}
      </Badge>
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getFileTypeIcon = (mimeType: string) => {
    // All files use FileText icon for consistency
    return <FileText className="h-4 w-4 text-muted-foreground" />;
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Failed to load documents: {error.message}</p>
        <Button onClick={onRefresh} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        <div className="h-12 bg-muted rounded-lg animate-pulse" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed rounded-lg">
        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No documents uploaded</h3>
        <p className="text-muted-foreground">
          Get started by uploading your first document above
        </p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table aria-label="Documents table">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Size</TableHead>
            <TableHead>Uploaded</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((doc) => (
            <TableRow key={doc.id}>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  {getFileTypeIcon(doc.mime_type)}
                  <span className="truncate max-w-xs">{doc.file_name}</span>
                </div>
              </TableCell>
              <TableCell>
                {doc.mime_type.includes("pdf")
                  ? "PDF"
                  : doc.mime_type.includes("word")
                  ? "DOCX"
                  : doc.mime_type.includes("text")
                  ? "TXT"
                  : "Other"}
              </TableCell>
              <TableCell>{formatFileSize(doc.file_size)}</TableCell>
              <TableCell>{formatDate(doc.uploaded_at)}</TableCell>
              <TableCell>{getStatusBadge(doc.status)}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem data-testid="preview-button">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </DropdownMenuItem>
                    <DropdownMenuItem data-testid="metadata-button">
                      <FileText className="h-4 w-4 mr-2" />
                      Metadata
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => reprocessMutation.mutate(doc.id)}
                      data-testid="reprocess-button"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reprocess
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Archive className="h-4 w-4 mr-2" />
                      Archive
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => deleteMutation.mutate(doc.id)}
                      className="text-red-500"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
