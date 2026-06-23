import type { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  /** Optional supporting line under the value. */
  hint?: string;
  icon?: LucideIcon;
  /** Optional accent on the value text (e.g. score colour classes). */
  valueClassName?: string;
}

/** Single metric tile for the dashboard KPI row (SOT §7). */
export function KPICard({ title, value, hint, icon: Icon, valueClassName }: KPICardProps) {
  return (
    <div className="animate-fade-in rounded-xl border border-line bg-bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{title}</p>
        {Icon && <Icon className="h-4 w-4 text-slate-500" aria-hidden="true" />}
      </div>
      <p className={`mt-2 text-2xl font-bold ${valueClassName ?? "text-slate-50"}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
