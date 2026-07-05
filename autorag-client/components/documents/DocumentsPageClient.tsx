"use client";

/**
 * Documents Management — Client Container (Phase 2 Enhanced)
 * Chapter 31.15 Component Hierarchy
 *
 * Phase 2 Enhancements:
 * - BulkOperations panel with multi-select actions
 * - ProcessingStatus component for live pipeline tracking
 * - Checkbox selection state management
 */

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/services/api-client";
import type { Document, DocumentFilters } from "@/types";

import SummaryCards from "./SummaryCards";
import UploadPanel from "./UploadPanel";
import SearchFilters from "./SearchFilters";
import DocumentsTable from "./DocumentsTable";
import BulkOperations from "./BulkOperations";

export default function DocumentsPageClient() {
  const [filters, setFilters] = useState<DocumentFilters>({});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const {
    data: documents = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["documents", filters],
    queryFn: () => apiClient.listDocuments(filters),
  });

  return (
    <>
      <SummaryCards documents={documents} isLoading={isLoading} />
      <UploadPanel onUploadComplete={refetch} />
      <SearchFilters
        filters={filters}
        onFiltersChange={setFilters}
        totalResults={documents.length}
      />

      {/* Phase 2: Bulk Operations Panel */}
      <BulkOperations
        selectedIds={selectedIds}
        onClearSelection={() => setSelectedIds([])}
      />

      <DocumentsTable
        documents={documents}
        isLoading={isLoading}
        error={error as Error | null}
        onRefresh={refetch}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
      />
    </>
  );
}
