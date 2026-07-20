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
 * Lifecycle-based navigation (14-Jul-2026 IA redesign): Build -> Retrieve ->
 * Quality -> Release -> Platform mirrors AutoRAG's own closed-loop
 * architecture instead of a generic SaaS grouping. Flat, always-expanded
 * sections — no collapsible/localStorage state. Onboarding lives on
 * /dashboard's hero + journey cards, not as a numbered sidebar section.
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
    label: "Build",
    items: [
      { label: "Dashboard",       href: "/dashboard",    icon: LayoutDashboard, match: "/dashboard"    },
      // 20-Jul-2026: "Configurator" -> "Pipeline Studio" (per direct product
      // review) -- same page, same href, just a clearer label for an
      // enterprise audience.
      { label: "Pipeline Studio", href: "/configurator", icon: Wand2,           match: "/configurator" },
      { label: "Documents",       href: "/documents",    icon: FileText,        match: "/documents"    },
    ],
  },
  {
    label: "Retrieve",
    items: [
      { label: "Retrieval Explorer", href: "/retrieve",   icon: Search,       match: "/retrieve"   },
      { label: "Knowledge Base",     href: "/knowledge",  icon: Database,     match: "/knowledge"  },
      { label: "Playground",         href: "/playground", icon: FlaskConical, match: "/playground" },
    ],
  },
  {
    // 20-Jul-2026: "Evaluation" -> "Evaluation Center"; Experiments stays
    // alongside it (a comparison tool over evaluation runs, not part of the
    // fix-it loop below) per the same reordering rationale as before.
    label: "Evaluate",
    items: [
      { label: "Evaluation Center", href: "/evaluation",  icon: Gauge,     match: "/evaluation"  },
      { label: "Experiments",       href: "/experiments", icon: TestTube2, match: "/experiments" },
    ],
  },
  {
    // 20-Jul-2026 (per direct product review, "the biggest change"):
    // Observer/Diagnoser/Improver grouped under one section that tells the
    // real story -- these three plus Pipeline Evolution are the actual
    // closed optimization loop (Observer detects -> Diagnoser explains ->
    // Improver recommends -> apply from Improver -> Pipeline Evolution shows
    // the resulting version history + rollback). No separate "Optimizer"
    // nav entry -- OptimizerService is a backend orchestration layer, not a
    // page (see app/services/optimizer_service.py's module docstring for
    // why); a nav entry with nothing real to show would be a dead link.
    label: "AI Optimization",
    items: [
      { label: "Observer",           href: "/observe",   icon: Activity,    match: "/observe"   },
      { label: "Diagnoser",          href: "/diagnose",  icon: Microscope,  match: "/diagnose"  },
      { label: "Improver",           href: "/improve",   icon: TrendingUp,  match: "/improve"   },
      { label: "Pipeline Evolution", href: "/evolution", icon: LineChart,   match: "/evolution" },
    ],
  },
  {
    label: "Release",
    items: [
      // 20-Jul-2026: "Deployments" -> "Deployment Center" (per direct
      // product review, matches "Evaluation Center" naming).
      { label: "Deployment Center", href: "/deploy",    icon: Rocket,    match: "/deploy"    },
      { label: "Pipeline History",  href: "/pipelines", icon: GitBranch, match: "/pipelines" },
      { label: "Audit Logs",        href: "/audit",     icon: ScrollText,match: "/audit"     },
    ],
  },
  {
    label: "Platform",
    items: [
      { label: "System Health", href: "/health",           icon: HeartPulse, match: "/health"   },
      { label: "Settings",      href: "/settings/profile", icon: Settings,   match: "/settings" },
      { label: "Help & Docs",   href: "/help",              icon: HelpCircle, match: "/help"     },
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
