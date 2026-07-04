"use client";

/**
 * Preview Panel — Chapter 31.10
 * Document preview with zoom, search, highlight
 * TODO: Implement PDF.js integration for PDF preview
 */

import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/services/api-client";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface PreviewPanelProps {
  documentId: string;
  open: boolean;
  onClose: () => void;
}

export default function PreviewPanel({
  documentId,
  open,
  onClose,
}: PreviewPanelProps) {
  const { data: document, isLoading } = useQuery({
    queryKey: ["document", documentId],
    queryFn: () => apiClient.getDocument(documentId),
    enabled: open,
  });

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-2xl" data-testid="preview-panel">
        <SheetHeader>
          <SheetTitle>Document Preview</SheetTitle>
          <SheetClose asChild>
            <Button variant="ghost" size="sm">
              <X className="h-4 w-4" />
            </Button>
          </SheetClose>
        </SheetHeader>

        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <div className="h-8 w-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="text-sm text-muted-foreground">
              <p>Document: {document?.file_name}</p>
              <p>Size: {((document?.file_size || 0) / 1024).toFixed(1)} KB</p>
              <p>Status: {document?.status}</p>
            </div>
            <div className="border rounded-lg p-8 text-center text-muted-foreground">
              Preview functionality will be implemented with PDF.js
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
