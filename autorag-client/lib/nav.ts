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
  FileText,
  Search,
  Stethoscope,
  Sparkles,
  TestTube2,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href:  string;
  icon:  LucideIcon;
  match: string;
  /** Numbered journey step (Get Started section only) */
  step?: number;
}

export interface NavSection {
  label: string;
  items: NavItem[];
  /** Collapsible advanced section — collapsed by default */
  collapsible?: boolean;
}

/**
 * Customer-first, real-data-only navigation.
 *
 * 12-Jul-2026: removed 11 pages with no real backend (Agent Hub, Agent State,
 * Workflow, Chunk Explorer, Embeddings, AI Chat, Cost Analytics, Security,
 * Infrastructure, Datasets, Prompt Studio) from primary nav — each fabricated
 * its entire dataset (hardcoded/Math.random() latency, cost, run counts).
 * Routes and their original components are preserved untouched at their
 * direct URLs (now rendering an honest "Advanced feature" state) for future
 * real wiring — see testing/results/DEFERRED_BACKEND_WIRING.md. Real signals
 * these pages implied (agent cost/latency/tokens, execution state) now surface
 * in Pipeline Progress instead of a separate fabricated screen.
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Home",
    items: [
      { label: "Home", href: "/dashboard", icon: LayoutDashboard, match: "/dashboard" },
    ],
  },
  {
    label: "Get Started",
    items: [
      { label: "Create Pipeline",  href: "/configurator", icon: Wand2,    match: "/configurator", step: 1 },
      { label: "Upload Documents", href: "/documents",    icon: FileText, match: "/documents",    step: 2 },
      { label: "Evaluate",         href: "/evaluation",   icon: Gauge,    match: "/evaluation",   step: 3 },
      { label: "Deploy",           href: "/deploy",       icon: Rocket,   match: "/deploy",       step: 4 },
    ],
  },
  {
    label: "Explore",
    collapsible: true,
    items: [
      { label: "Knowledge Base", href: "/knowledge",  icon: BookOpen,     match: "/knowledge"  },
      { label: "Retrieval",      href: "/retrieve",   icon: Search,       match: "/retrieve"   },
      { label: "Playground",     href: "/playground", icon: FlaskConical, match: "/playground" },
    ],
  },
  {
    label: "Monitor",
    collapsible: true,
    items: [
      { label: "Observer",       href: "/observe",  icon: Activity,   match: "/observe"  },
      { label: "System Health",  href: "/health",   icon: HeartPulse, match: "/health"   },
      { label: "Audit Log",      href: "/audit",    icon: ScrollText, match: "/audit"    },
    ],
  },
  {
    label: "Quality Loop",
    collapsible: true,
    items: [
      { label: "Diagnose",       href: "/diagnose",       icon: Stethoscope, match: "/diagnose"       },
      { label: "Improve",        href: "/improve",        icon: Sparkles,    match: "/improve"        },
      { label: "Experiments",    href: "/experiments",    icon: TestTube2,   match: "/experiments"    },
      { label: "Pipelines",      href: "/pipelines",      icon: GitBranch,   match: "/pipelines"      },
    ],
  },
  {
    label: "Settings & Help",
    items: [
      { label: "Settings",    href: "/settings/profile", icon: Settings,   match: "/settings" },
      { label: "Help & Docs", href: "/help",             icon: HelpCircle, match: "/help"     },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);

/**
 * Exact-segment active matching — `/agents` must NOT light up for `/agent-state`.
 * A route is active when the pathname equals the match or descends from it via "/".
 */
export function isActive(pathname: string, item: NavItem): boolean {
  return pathname === item.href
    || pathname === item.match
    || pathname.startsWith(`${item.match}/`);
}
