import {
  LayoutDashboard,
  Wand2,
  Gauge,
  Rocket,
  Database,
  Activity,
  HeartPulse,
  ScrollText,
  Settings,
  FlaskConical,
  GitBranch,
  FileText,
  Search,
  Microscope,
  TrendingUp,
  TestTube2,
  HelpCircle,
  LineChart,
  Zap,
  ListChecks,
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

/**
 * Product-area navigation (24-Jul-2026 IA redesign, Phase 1 of 3 — see
 * MEMORY.md "Navigation Contract" feedback). Groups by product area (Core /
 * Pipeline Studio / Knowledge / Retrieval / Evaluation / Optimization /
 * Deployment / Platform) instead of the prior lifecycle-stage grouping —
 * clearer for an enterprise audience navigating by function. Flat,
 * always-expanded sections at the data level; the sidebar's own render mode
 * (25-Jul-2026) now supports a desktop icon-rail collapse, persisted via
 * localStorage in hooks/use-sidebar-collapsed.ts — that's a rendering
 * concern in components/layout/sidebar.tsx, not a change to this data.
 *
 * **Navigation is a contract with the user**: a page appears here ONLY when
 * it is backed by production-ready APIs and live data. This is Phase 1 —
 * real pages only. Still excluded (fabricated, no real backend — hardcoded/
 * Math.random() data, see testing/results/DEFERRED_BACKEND_WIRING.md):
 * Agent Hub, Agent State, Workflow, Chunk Explorer, Embeddings, AI Chat,
 * Cost Analytics, Security, Infrastructure, Prompt Studio. Each direct URL
 * still renders its existing page for future real wiring — Phase 2 makes
 * each one real and adds it back here; Phase 3 adopts the full grouping
 * (including an Agents and Developer Tools section) once every page in it
 * is real. Do not add a page here ahead of its real backend landing.
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Core",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, match: "/dashboard" },
    ],
  },
  {
    label: "Pipeline Studio",
    items: [
      // 20-Jul-2026: "Configurator" -> "Pipeline Studio" (per direct product
      // review) -- same page, same href, just a clearer label for an
      // enterprise audience.
      { label: "Pipeline Studio",  href: "/configurator", icon: Wand2,     match: "/configurator" },
      { label: "Pipeline History", href: "/pipelines",    icon: GitBranch, match: "/pipelines"    },
    ],
  },
  {
    label: "Knowledge",
    items: [
      { label: "Knowledge Base", href: "/knowledge",  icon: Database, match: "/knowledge"  },
      { label: "Documents",      href: "/documents",  icon: FileText, match: "/documents"   },
    ],
  },
  {
    label: "Retrieval",
    items: [
      { label: "Retrieval Explorer", href: "/retrieve",   icon: Search,       match: "/retrieve"   },
      { label: "Playground",         href: "/playground", icon: FlaskConical, match: "/playground" },
    ],
  },
  {
    // Evaluate (quick single-question) and Evaluation Center (datasets,
    // batch runs, comparisons, monitoring, review) serve different
    // workflows and both stay — see Evaluation Center's own "Run
    // Evaluation" tab, which reuses the same single-question flow inline.
    label: "Evaluation",
    items: [
      { label: "Evaluate",          href: "/evaluate",    icon: Zap,        match: "/evaluate"    },
      { label: "Evaluation Center", href: "/evaluation",  icon: Gauge,      match: "/evaluation"  },
      { label: "Golden Datasets",   href: "/datasets",    icon: ListChecks, match: "/datasets"    },
      { label: "Experiments",       href: "/experiments", icon: TestTube2,  match: "/experiments" },
    ],
  },
  {
    // Observer/Diagnoser/Improver plus Pipeline Evolution are the real
    // closed optimization loop (Observer detects -> Diagnoser explains ->
    // Improver recommends -> apply from Improver -> Pipeline Evolution shows
    // the resulting version history + rollback).
    label: "Optimization",
    items: [
      { label: "Observer",           href: "/observe",   icon: Activity,    match: "/observe"   },
      { label: "Diagnoser",          href: "/diagnose",  icon: Microscope,  match: "/diagnose"  },
      { label: "Improver",           href: "/improve",   icon: TrendingUp,  match: "/improve"   },
      { label: "Pipeline Evolution", href: "/evolution", icon: LineChart,   match: "/evolution" },
    ],
  },
  {
    label: "Deployment",
    items: [
      // 20-Jul-2026: "Deployments" -> "Deployment Center" (per direct
      // product review, matches "Evaluation Center" naming).
      { label: "Deployment Center", href: "/deploy", icon: Rocket,     match: "/deploy" },
      { label: "Audit Logs",        href: "/audit",  icon: ScrollText, match: "/audit"  },
    ],
  },
  {
    label: "Platform",
    items: [
      { label: "System Health", href: "/health",           icon: HeartPulse, match: "/health"   },
      { label: "Settings",      href: "/settings/profile", icon: Settings,   match: "/settings" },
      { label: "Help & Docs",   href: "/help",             icon: HelpCircle, match: "/help"     },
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
