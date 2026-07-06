import {
  LayoutDashboard,
  Wand2,
  Gauge,
  Rocket,
  BookOpen,
  Activity,
  HeartPulse,
  ScrollText,
  Settings,
  FlaskConical,
  GitBranch,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href:  string;
  icon:  LucideIcon;
  match: string;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

/* Matches HTML sidebar groups: Mission Control / Knowledge / System */
export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Mission Control",
    items: [
      { label: "Dashboard",    href: "/dashboard",    icon: LayoutDashboard, match: "/dashboard"    },
      { label: "Configurator", href: "/configurator", icon: Wand2,           match: "/configurator" },
      { label: "Evaluation",   href: "/evaluation",   icon: Gauge,           match: "/evaluation"   },
      { label: "Deployment",   href: "/deploy",       icon: Rocket,          match: "/deploy"       },
    ],
  },
  {
    label: "Knowledge",
    items: [
      { label: "Knowledge Base", href: "/knowledge", icon: BookOpen,  match: "/knowledge" },
      { label: "Observability",  href: "/observe",   icon: Activity,  match: "/observe"   },
      { label: "Experiments",    href: "/experiments",icon: FlaskConical, match: "/experiments" },
      { label: "Pipelines",      href: "/pipelines", icon: GitBranch, match: "/pipelines"  },
    ],
  },
  {
    label: "System",
    items: [
      { label: "System Health", href: "/health",          icon: HeartPulse, match: "/health"   },
      { label: "Audit Log",     href: "/audit",           icon: ScrollText, match: "/audit"    },
      { label: "Settings",      href: "/settings/profile",icon: Settings,   match: "/settings" },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);

export function isActive(pathname: string, item: NavItem): boolean {
  return pathname === item.href
    || pathname.startsWith(`${item.match}/`)
    || pathname === item.match;
}
