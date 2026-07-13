import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: { value: string; direction: "up" | "down" };
  icon?: LucideIcon;
  /** Accent color for icon (defaults to blue) */
  iconColor?: string;
  className?: string;
}

/** KPI tile (SOT §5). Numbers always render in mono with tabular figures.
 * Design 2 (13-Jul-2026, dashboard-only experiment): crisper .d2-kpi-tile
 * elevation, a bold tinted icon well layered with a semantic top-edge
 * accent bar, and heavier numeral weight -- weight carries hierarchy. */
export function StatCard({ label, value, delta, icon: Icon, iconColor = "#3B82F6", className }: StatCardProps) {
  return (
    <div className={cn("d2-kpi-tile flex flex-col gap-2 px-5 py-4", className)}>
      <span className="absolute inset-x-0 top-0 h-[3px]" style={{ backgroundColor: iconColor }} aria-hidden="true" />
      <div className="flex items-center justify-between">
        <span className="d2-eyebrow">{label}</span>
        {Icon && (
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md"
            style={{ backgroundColor: `${iconColor}33` }}
          >
            <Icon className="h-3.5 w-3.5" style={{ color: iconColor }} aria-hidden="true" />
          </span>
        )}
      </div>
      <span className="font-mono text-3xl font-extrabold tabular-nums text-[#101828]">{value}</span>
      {delta && (
        <span className={cn("text-[11px] font-bold", delta.direction === "up" ? "text-emerald-700" : "text-rose-700")}>
          {delta.direction === "up" ? "▲" : "▼"} {delta.value}
        </span>
      )}
    </div>
  );
}
