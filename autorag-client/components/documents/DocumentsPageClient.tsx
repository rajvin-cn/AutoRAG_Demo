"use client";

/**
 * Documents Management — Client Container (Phase 4 Enhanced)
 * Chapter 31.15 Component Hierarchy
 *
 * Phase 2 Enhancements:
 * - BulkOperations panel with multi-select actions
 * - ProcessingStatus component for live pipeline tracking
 * - Checkbox selection state management
 *
 * Phase 4 Enhancements:
 * - Server-side pagination with page controls
 * - Column sorting (name, date, size, status)
 * - Debounced search input
 * - Advanced filters (date range, file type, status multi-select)
 */

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/services/api-client";
import type { DocumentFilters } from "@/types";

import SummaryCards from "./SummaryCards";
import UploadPanel from "./UploadPanel";
import SearchFilters from "./SearchFilters";
import DocumentsTable from "./DocumentsTable";
import BulkOperations from "./BulkOperations";
import Pagination from "./Pagination";

/** Default number of documents per page */
const DEFAULT_PAGE_SIZE = 20;

/**
 * Documents Management page client component
 *
 * Orchestrates all document management features with full pagination,
 * sorting, filtering, and bulk operations support.
 *
 * @returns Documents management page JSX
 */
export default function DocumentsPageClient() {
  // Pipeline ID for document ingestion. Sourced from env (NEXT_PUBLIC_DEFAULT_PIPELINE_ID)
  // or left empty; the backend will use the org default if not provided.
  // TODO(known gap): no UI yet to change the active pipeline post-mount --
  // Documents and Evaluation pages don't share a selection. See
  // testing/results/full_api_contract_audit_11jul2026.md follow-up.
  const [activePipelineId, _setActivePipelineId] = useState<string>(
    process.env.NEXT_PUBLIC_DEFAULT_PIPELINE_ID ?? ""
  );
  const [filters, setFilters] = useState<DocumentFilters>({
    page: 1,
    page_size: DEFAULT_PAGE_SIZE,
    sort_by: "uploaded_at",
    sort_order: "desc",
  });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["documents", filters],
    queryFn: () => apiClient.listDocuments(filters),
  });

  const documents = data?.documents ?? [];
  const totalCount = data?.total ?? 0;
  const totalPages = Math.ceil(totalCount / (filters.page_size ?? DEFAULT_PAGE_SIZE));

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({ ...prev, page: newPage }));
    setSelectedIds([]); // Clear selection on page change
  };

  const handleSortChange = (sortBy: DocumentFilters["sort_by"]) => {
    setFilters(prev => ({
      ...prev,
      sort_by: sortBy,
      sort_order: prev.sort_by === sortBy && prev.sort_order === "asc" ? "desc" : "asc",
      page: 1, // Reset to first page on sort change
    }));
  };

  return (
    <>
      <SummaryCards documents={documents} isLoading={isLoading} />
      <UploadPanel onUploadComplete={refetch} projectId={activePipelineId} />
      <SearchFilters
        filters={filters}
        onFiltersChange={(newFilters) => {
          setFilters({ ...newFilters, page: 1 }); // Reset to first page on filter change
          setSelectedIds([]); // Clear selection on filter change
        }}
        totalResults={totalCount}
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
        // Phase 4: Sorting props
        sortBy={filters.sort_by}
        sortOrder={filters.sort_order}
        onSortChange={handleSortChange}
      />

      {/* Phase 4: Pagination Controls */}
      {totalPages > 1 && (
        <Pagination
          currentPage={filters.page ?? 1}
          totalPages={totalPages}
          totalItems={totalCount}
          pageSize={filters.page_size ?? DEFAULT_PAGE_SIZE}
          onPageChange={handlePageChange}
        />
      )}
    </>
  );
}
