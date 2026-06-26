/**
 * Sidebar navigation model (SOT §15 routes). Pages other than /dashboard are
 * owned by other stories (E-5, E-10..E-14); links may 404 until those land.
 */

import {
  LayoutDashboard,
  Wand2,
  Search,
  Gauge,
  Rocket,
  ScrollText,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Route prefix used to compute the active state. */
  match: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, match: "/dashboard" },
  { label: "Configurator", href: "/configurator", icon: Wand2, match: "/configurator" },
  { label: "Retrieval", href: "/retrieve", icon: Search, match: "/retrieve" },      // E-10 placeholder
  { label: "Evaluation", href: "/evaluate", icon: Gauge, match: "/evaluate" },
  { label: "Deployment", href: "/deploy", icon: Rocket, match: "/deploy" },         // E-11 placeholder
  { label: "Audit Logs", href: "/audit-log", icon: ScrollText, match: "/audit-log" },
  { label: "Settings", href: "/settings/profile", icon: Settings, match: "/settings" }, // E-12 placeholder
];

export function isActive(pathname: string, item: NavItem): boolean {
  return pathname === item.href || pathname.startsWith(`${item.match}/`) || pathname === item.match;
}
