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
  Files,
  Library,
  Stethoscope,
  Sparkles,
  Activity,
  Radar,
  FlaskConical,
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
  { label: "Documents", href: "/documents", icon: Files, match: "/documents" },           // F-17
  { label: "Knowledge", href: "/knowledge", icon: Library, match: "/knowledge" },         // F-18
  { label: "Retrieval", href: "/retrieve", icon: Search, match: "/retrieve" },            // E-10
  { label: "Evaluation", href: "/evaluate", icon: Gauge, match: "/evaluate" },
  { label: "Deployment", href: "/deploy", icon: Rocket, match: "/deploy" },         // E-12
  { label: "Audit Logs", href: "/audit", icon: ScrollText, match: "/audit" },       // E-13
  { label: "Observer", href: "/observe", icon: Radar, match: "/observe" },          // F-21
  { label: "Diagnoser", href: "/diagnose", icon: Stethoscope, match: "/diagnose" }, // F-14
  { label: "Improver", href: "/improve", icon: Sparkles, match: "/improve" },       // F-15
  { label: "System Health", href: "/health", icon: Activity, match: "/health" },    // F-19
  { label: "Experiments", href: "/experiments", icon: FlaskConical, match: "/experiments" }, // F-16
  { label: "Settings", href: "/settings/profile", icon: Settings, match: "/settings" }, // E-14 placeholder
];

export function isActive(pathname: string, item: NavItem): boolean {
  return pathname === item.href || pathname.startsWith(`${item.match}/`) || pathname === item.match;
}
