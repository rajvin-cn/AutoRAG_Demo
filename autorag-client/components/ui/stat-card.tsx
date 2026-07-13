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
 * A 2px top-edge accent in the icon's semantic color anchors the card
 * without filling it with saturated color (13-Jul-2026 contrast correction). */
export function StatCard({ label, value, delta, icon: Icon, iconColor = "#3B82F6", className }: StatCardProps) {
  return (
    <div
      className={cn("kpi-tile relative flex flex-col gap-1 overflow-hidden px-5 py-4", className)}
    >
      <span
        className="absolute inset-x-0 top-0 h-[2px]"
        style={{ backgroundColor: iconColor }}
        aria-hidden="true"
      />
      <div className="flex items-center justify-between">
        <span className="eyebrow">{label}</span>
        {Icon && <Icon className="h-4 w-4" style={{ color: iconColor }} aria-hidden="true" />}
      </div>
      <span className="font-mono text-3xl font-bold tabular-nums text-[#101828]">{value}</span>
      {delta && (
        <span className={cn("text-[11px] font-medium", delta.direction === "up" ? "text-emerald-600" : "text-rose-600")}>
          {delta.direction === "up" ? "▲" : "▼"} {delta.value}
        </span>
      )}
    </div>
  );
}
