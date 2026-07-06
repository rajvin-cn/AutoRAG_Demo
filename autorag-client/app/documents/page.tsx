/**
 * Documents Management — F-17
 * Chapter 31 — Documents Management (Frontend-Engineering-Handbook-v2.0.md)
 *
 * Upload, organize, validate, and manage knowledge sources for RAG pipelines.
 * Acts as the gateway into the Knowledge Base.
 */

import { Suspense } from "react";
import { Files } from "lucide-react";
import DocumentsPageClient from "@/components/documents/DocumentsPageClient";
import { AppShell } from "@/components/layout/AppShell";

export default function DocumentsPage() {
  return (
    <AppShell title="Documents">
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <Files className="h-8 w-8 text-orange-500" />
        <div>
          <h1 className="text-3xl font-bold">Documents Management</h1>
          <p className="text-muted-foreground">
            Upload and manage knowledge sources for your RAG pipelines
          </p>
        </div>
      </div>

      {/* Client Component with Suspense boundary */}
      <Suspense fallback={<DocumentsLoadingSkeleton />}>
        <DocumentsPageClient />
      </Suspense>
    </div>
    </AppShell>
  );
}

/**
 * Loading skeleton for the documents page.
 * Shown while data is fetching.
 */
function DocumentsLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Summary Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-muted rounded-lg" />
        ))}
      </div>

      {/* Upload Panel Skeleton */}
      <div className="h-40 bg-muted rounded-lg" />

      {/* Search/Filters Skeleton */}
      <div className="flex gap-4">
        <div className="h-10 flex-1 bg-muted rounded-lg" />
        <div className="h-10 w-40 bg-muted rounded-lg" />
      </div>

      {/* Table Skeleton */}
      <div className="space-y-2">
        <div className="h-12 bg-muted rounded-lg" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-16 bg-muted rounded-lg" />
        ))}
      </div>
    </div>
  );
}
