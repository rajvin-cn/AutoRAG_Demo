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
  GitBranch,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  match: string;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, match: "/dashboard" },
      { label: "Pipelines", href: "/pipelines", icon: GitBranch, match: "/pipelines" },
    ],
  },
  {
    label: "Pipeline",
    items: [
      { label: "Configurator", href: "/configurator", icon: Wand2, match: "/configurator" },
      { label: "Documents", href: "/documents", icon: Files, match: "/documents" },
      { label: "Knowledge Base", href: "/knowledge", icon: Library, match: "/knowledge" },
      { label: "Retrieval", href: "/retrieve", icon: Search, match: "/retrieve" },
    ],
  },
  {
    label: "Evaluation",
    items: [
      { label: "Evaluation", href: "/evaluate", icon: Gauge, match: "/evaluate" },
      { label: "Experiments", href: "/experiments", icon: FlaskConical, match: "/experiments" },
      { label: "Deployment", href: "/deploy", icon: Rocket, match: "/deploy" },
    ],
  },
  {
    label: "Platform",
    items: [
      { label: "Observer", href: "/observe", icon: Radar, match: "/observe" },
      { label: "Diagnoser", href: "/diagnose", icon: Stethoscope, match: "/diagnose" },
      { label: "Improver", href: "/improve", icon: Sparkles, match: "/improve" },
      { label: "System Health", href: "/health", icon: Activity, match: "/health" },
      { label: "Audit Logs", href: "/audit", icon: ScrollText, match: "/audit" },
      { label: "Settings", href: "/settings/profile", icon: Settings, match: "/settings" },
    ],
  },
];

// Flat list kept for backward-compat imports
export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);

export function isActive(pathname: string, item: NavItem): boolean {
  return pathname === item.href || pathname.startsWith(`${item.match}/`) || pathname === item.match;
}
