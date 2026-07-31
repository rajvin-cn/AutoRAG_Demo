"use client";

import { Activity, FileText, ListChecks } from "lucide-react";

import { StatCard } from "@/components/ui/stat-card";
import type { DashboardKpis } from "@/lib/kpi";

interface KpiRowProps {
  kpis: DashboardKpis;
  isLoading: boolean;
  /** Real document count from apiClient.listDocuments() -- null while loading. */
  documentCount: number | null;
}

/**
 * "Operations" vitals — what's running (direct product review: split the
 * flat KPI row into Operations vs Quality so each group scans as one idea).
 * Quality-tier numbers (Unified Score, Faithfulness, Pending Approvals) moved
 * to the dedicated AIQualityPanel + its sibling stat card in DashboardView.
 */
export function KpiRow({ kpis, isLoading, documentCount }: KpiRowProps) {
  const v = (val: string | number | null) => (isLoading || val === null ? "—" : val);
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
      <StatCard label="Active Pipelines"  value={v(kpis.activeCount)}    icon={Activity}   iconColor="#0EA5E9" />
      <StatCard label="Documents"         value={v(documentCount)}       icon={FileText}   iconColor="#8B5CF6" />
      <StatCard label="Evaluations Today" value={v(kpis.evaluationsToday)} icon={ListChecks} iconColor="#F59E0B" />
    </div>
  );
}
