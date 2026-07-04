"use client";

/**
 * Documents Management — Client Container
 * Chapter 31.15 Component Hierarchy
 */

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/services/api-client";
import type { Document, DocumentFilters } from "@/types";

import SummaryCards from "./SummaryCards";
import UploadPanel from "./UploadPanel";
import SearchFilters from "./SearchFilters";
import DocumentsTable from "./DocumentsTable";

export default function DocumentsPageClient() {
  const [filters, setFilters] = useState<DocumentFilters>({});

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
      <DocumentsTable
        documents={documents}
        isLoading={isLoading}
        error={error as Error | null}
        onRefresh={refetch}
      />
    </>
  );
}
