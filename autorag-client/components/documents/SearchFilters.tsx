"use client";

/**
 * Search & Filters — Chapter 31.13
 * Search by name/tags/category; filter by type/status/date/size
 */

import { Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DocumentFilters, DocumentStatus, FileType } from "@/types";

interface SearchFiltersProps {
  filters: DocumentFilters;
  onFiltersChange: (filters: DocumentFilters) => void;
  totalResults: number;
}

export default function SearchFilters({
  filters,
  onFiltersChange,
  totalResults,
}: SearchFiltersProps) {
  const handleSearchChange = (search: string) => {
    onFiltersChange({ ...filters, search: search || undefined });
  };

  const handleStatusChange = (status: string) => {
    onFiltersChange({
      ...filters,
      status: (status as DocumentStatus) || undefined,
    });
  };

  const handleTypeChange = (type: string) => {
    onFiltersChange({ ...filters, mime_type: (type as FileType) || undefined });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = filters.search || filters.status || filters.mime_type;

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
      {/* Search Input */}
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search documents..."
          value={filters.search || ""}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-9"
          data-testid="search-input"
          aria-label="Search documents"
        />
      </div>

      {/* Status Filter */}
      <Select
        value={filters.status || "all"}
        onValueChange={handleStatusChange}
      >
        <SelectTrigger className="w-full sm:w-40" data-testid="status-filter">
          <Filter className="h-4 w-4 mr-2" />
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="uploaded">Uploaded</SelectItem>
          <SelectItem value="processing">Processing</SelectItem>
          <SelectItem value="indexed">Indexed</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
          <SelectItem value="archived">Archived</SelectItem>
        </SelectContent>
      </Select>

      {/* File Type Filter */}
      <Select
        value={filters.mime_type || "all"}
        onValueChange={handleTypeChange}
      >
        <SelectTrigger className="w-full sm:w-40">
          <SelectValue placeholder="All Types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="application/pdf">PDF</SelectItem>
          <SelectItem value="application/vnd.openxmlformats-officedocument.wordprocessingml.document">
            DOCX
          </SelectItem>
          <SelectItem value="text/plain">TXT</SelectItem>
          <SelectItem value="text/markdown">Markdown</SelectItem>
          <SelectItem value="text/html">HTML</SelectItem>
          <SelectItem value="text/csv">CSV</SelectItem>
        </SelectContent>
      </Select>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="w-full sm:w-auto"
        >
          <X className="h-4 w-4 mr-2" />
          Clear
        </Button>
      )}

      {/* Results Count */}
      <div className="text-sm text-muted-foreground whitespace-nowrap">
        {totalResults} {totalResults === 1 ? "document" : "documents"}
      </div>
    </div>
  );
}
