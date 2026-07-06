"use client";

/**
 * Knowledge Engineering Workspace — /knowledge
 * Dark-surface design matching reference: force-directed Knowledge Graph,
 * UMAP embedding scatter, donut storage chart, tabbed Metadata Inspector,
 * Chunk Explorer, and KPI strip with sparklines.
 */

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Upload, Plus, RefreshCw, Filter, Search, Layers,
  FileText, Database, Grid3X3, CheckCircle, Zap,
  BarChart2, ChevronDown, Info, Maximize2,
  MoreHorizontal, ArrowRight,
} from "lucide-react";

/* ── Design tokens (dark workspace) ─────────────────────── */
const D = {
  page:      "#080C18",
  card:      "#0F1629",
  card2:     "#111827",
  hover:     "#131D35",
  border:    "rgba(255,255,255,0.07)",
  border2:   "rgba(255,255,255,0.12)",
  t1:        "#F1F5F9",
  t2:        "#94A3B8",
  t3:        "#475569",
  purple:    "#7C3AED",
  blue:      "#2563EB",
  cyan:      "#06B6D4",
  green:     "#10B981",
  amber:     "#F59E0B",
  red:       "#EF4444",
};

const card: React.CSSProperties = {
  background: D.card,
  border: `1px solid ${D.border}`,
  borderRadius: 16,
};

/* Typography tokens matching Enterprise AI Command Center spec */
const TY = {
  display: { fontFamily: "var(--font-space-grotesk,'Space Grotesk',sans-serif)", fontSize: 40, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.15, color: "#F8FAFC" },
  h2:      { fontFamily: "var(--font-space-grotesk,'Space Grotesk',sans-serif)", fontSize: 22, fontWeight: 600, lineHeight: 1.25, color: "#E2E8F0" },
  cardTitle:{ fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 16, fontWeight: 600, lineHeight: 1.5, color: "#CBD5E1" },
  kpiNum:  { fontFamily: "var(--font-jetbrains-mono,'JetBrains Mono',monospace)", fontSize: 36, fontWeight: 700, lineHeight: 1, color: "#FFFFFF", fontVariantNumeric: "tabular-nums" as const },
  kpiLbl:  { fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 14, fontWeight: 500, color: "#94A3B8" },
  kpiSub:  { fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 13, fontWeight: 500 },
  body:    { fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 16, fontWeight: 400, lineHeight: 1.6, color: "#94A3B8" },
  small:   { fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 14, fontWeight: 500, color: "#94A3B8" },
  caption: { fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 13, fontWeight: 400, color: "#94A3B8" },
  upLabel: { fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" as const, color: "#64748B" },
  btn:     { fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 15, fontWeight: 600 },
  nav:     { fontFamily: "var(--font-inter,'Inter',sans-serif)", fontSize: 15, fontWeight: 500, color: "#CBD5E1" },
  mono:    { fontFamily: "var(--font-jetbrains-mono,'JetBrains Mono',monospace)", fontVariantNumeric: "tabular-nums" as const },
};

const label: React.CSSProperties = {
  fontSize: 13, fontWeight: 600, letterSpacing: "0.06em",
  textTransform: "uppercase", color: D.t3,
};

/* ── Mock data ───────────────────────────────────────────── */
const COLLECTIONS = [
  { id: "c1", name: "Product Documentation", icon: "📘", docs: 642,  chunks: 1250000, health: 98.6, color: D.blue,   updated: "5m ago" },
  { id: "c2", name: "Engineering Handbook",  icon: "⚙️",  docs: 312,  chunks: 680000,  health: 97.9, color: D.purple, updated: "2h ago" },
  { id: "c3", name: "Support Knowledge",     icon: "🎧", docs: 294,  chunks: 480000,  health: 94.8, color: D.amber,  updated: "1d ago" },
];

const CHUNKS = [
  { id: "c-001", score: 0.92, tokens: 512, text: "Rate limiting is a mechanism used to control the number..." },
  { id: "c-002", score: 0.88, tokens: 498, text: "The API implements a token bucket algorithm..." },
  { id: "c-003", score: 0.85, tokens: 476, text: "When a rate limit is exceeded, the API returns..." },
];

const META_TABS = ["Overview", "Metadata", "Embedding", "Chunks", "Relationships", "History"];

/* ── Mini Sparkline ──────────────────────────────────────── */
function Sparkline({ color, up = true }: { color: string; up?: boolean }) {
  const pts = up
    ? [[0,18],[8,14],[16,16],[24,10],[32,12],[40,6],[48,9],[56,4],[64,7],[72,2]]
    : [[0,2],[8,6],[16,4],[24,10],[32,8],[40,14],[48,10],[56,16],[64,12],[72,18]];

  const path = `M ${pts.map(([x, y]) => `${x},${y}`).join(" L ")}`;
  const fill = `M ${pts[0][0]},20 L ${pts.map(([x, y]) => `${x},${y}`).join(" L ")} L ${pts[pts.length - 1][0]},20 Z`;

  return (
    <svg width="72" height="20" viewBox="0 0 72 20" fill="none">
      <path d={fill} fill={color} fillOpacity="0.15" />
      <path d={path} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ── KPI Card ────────────────────────────────────────────── */
function KPICard({ icon: Icon, label: lbl, value, sub, subColor = D.green, iconBg, sparkColor, sparkUp = true }: {
  icon: React.ElementType; label: string; value: string; sub: string;
  subColor?: string; iconBg: string; sparkColor: string; sparkUp?: boolean;
}) {
  return (
    <div style={{ ...card, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ ...TY.kpiLbl, marginBottom: 8 }}>{lbl}</div>
          <div style={{ ...TY.kpiNum }}>{value}</div>
          <div style={{ ...TY.kpiSub, color: subColor, marginTop: 6 }}>{sub}</div>
        </div>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon style={{ width: 17, height: 17, color: D.t1 }} />
        </div>
      </div>
      <Sparkline color={sparkColor} up={sparkUp} />
    </div>
  );
}

/* ── Knowledge Graph SVG ─────────────────────────────────── */
function KnowledgeGraph() {
  const nodes = [
    { x: 310, y: 80,  r: 38, label: "API Reference",       sub: "(145 docs)", color: "#2563EB" },
    { x: 480, y: 170, r: 30, label: "User Guides",         sub: "(218 docs)", color: "#7C3AED" },
    { x: 180, y: 200, r: 26, label: "SDK Docs",            sub: "(33 docs)",  color: "#06B6D4" },
    { x: 310, y: 280, r: 34, label: "Product\nDocumentation", sub: "",        color: "#3B82F6" },
    { x: 120, y: 310, r: 22, label: "Best Practices",      sub: "(67 docs)",  color: "#10B981" },
    { x: 480, y: 320, r: 28, label: "Release Notes",       sub: "(87 docs)",  color: "#F59E0B" },
    { x: 280, y: 380, r: 24, label: "Tutorials",           sub: "(92 docs)",  color: "#EC4899" },
  ];

  const edges = [
    [0, 1], [0, 2], [0, 3], [1, 3], [1, 5], [2, 3], [2, 4], [3, 6], [4, 6], [5, 6],
  ];

  return (
    <svg width="100%" viewBox="0 0 600 460" style={{ display: "block" }}>
      {/* Background grid */}
      <defs>
        <pattern id="kg-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
        </pattern>
        {nodes.map((n, i) => (
          <radialGradient key={i} id={`ng${i}`} cx="40%" cy="35%">
            <stop offset="0%" stopColor={n.color} stopOpacity="0.9" />
            <stop offset="100%" stopColor={n.color} stopOpacity="0.5" />
          </radialGradient>
        ))}
      </defs>
      <rect width="600" height="460" fill="url(#kg-grid)" />

      {/* Edges */}
      {edges.map(([a, b], i) => {
        const na = nodes[a]; const nb = nodes[b];
        const mx = (na.x + nb.x) / 2; const my = (na.y + nb.y) / 2;
        return (
          <path key={i}
            d={`M ${na.x} ${na.y} Q ${mx} ${my - 20} ${nb.x} ${nb.y}`}
            stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" fill="none" />
        );
      })}

      {/* Nodes */}
      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={n.r + 6} fill={n.color} fillOpacity="0.08" />
          <circle cx={n.x} cy={n.y} r={n.r} fill={`url(#ng${i})`} />
          <circle cx={n.x - n.r * 0.3} cy={n.y - n.r * 0.3} r={n.r * 0.25} fill="rgba(255,255,255,0.20)" />
          {n.label.split("\n").map((line, li) => (
            <text key={li} x={n.x} y={n.y + (n.label.includes("\n") ? (li - 0.5) * 12 : 0) + n.r + 16 + li * 12}
              textAnchor="middle" fontSize="10" fontWeight="600" fill={D.t2}>{line}</text>
          ))}
          {n.sub && (
            <text x={n.x} y={n.y + n.r + (n.label.includes("\n") ? 40 : 28)}
              textAnchor="middle" fontSize="9" fill={D.t3}>{n.sub}</text>
          )}
        </g>
      ))}
    </svg>
  );
}

/* ── UMAP Embedding Scatter ──────────────────────────────── */
function EmbeddingVisualization() {
  const clusters = [
    { cx: 120, cy: 100, color: "#2563EB",  count: 180, label: "API Reference",        pct: "35.2%" },
    { cx: 260, cy: 150, color: "#7C3AED",  count: 144, label: "User Guides",          pct: "28.1%" },
    { cx: 180, cy: 240, color: "#06B6D4",  count: 80,  label: "Tutorials",            pct: "15.6%" },
    { cx: 330, cy: 260, color: "#F59E0B",  count: 58,  label: "Best Practices",       pct: "11.4%" },
    { cx: 90,  cy: 290, color: "#10B981",  count: 32,  label: "SDK Docs",             pct: "6.2%"  },
    { cx: 280, cy: 80,  color: "#EC4899",  count: 18,  label: "Other",                pct: "3.5%"  },
  ];

  const dots: { x: number; y: number; c: string }[] = [];
  clusters.forEach(cl => {
    for (let i = 0; i < Math.min(cl.count, 40); i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 45 + Math.random() * 15;
      dots.push({ x: cl.cx + Math.cos(angle) * r, y: cl.cy + Math.sin(angle) * r, c: cl.color });
    }
  });

  return (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      <svg width="370" height="340" viewBox="0 0 370 340" style={{ flexShrink: 0 }}>
        <rect width="370" height="340" fill={D.page} rx="8" />
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={3.5} fill={d.c} fillOpacity="0.8" />
        ))}
        {clusters.map((cl, i) => (
          <text key={i} x={cl.cx} y={cl.cy - 55} textAnchor="middle" fontSize="9" fontWeight="600" fill={cl.color} fillOpacity="0.85">{cl.label}</text>
        ))}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 4 }}>
        {clusters.map((cl, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: cl.color, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: D.t2, fontWeight: 500, whiteSpace: "nowrap" }}>{cl.label}</div>
            </div>
            <div style={{ fontSize: 11, color: D.t2, fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{cl.pct}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Storage Donut ───────────────────────────────────────── */
function StorageDonut() {
  const segments = [
    { pct: 36.6, color: "#2563EB",  label: "Documents",       size: "28.7 GB" },
    { pct: 30.7, color: "#7C3AED",  label: "Chunks (Text)",   size: "24.1 GB" },
    { pct: 24.1, color: "#10B981",  label: "Embeddings",      size: "18.9 GB" },
    { pct: 8.6,  color: "#F59E0B",  label: "Index Overhead",  size: "6.7 GB"  },
  ];

  const r = 64; const cx = 80; const cy = 80;
  let angle = -Math.PI / 2;

  const arcs = segments.map(s => {
    const a = (s.pct / 100) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle); const y1 = cy + r * Math.sin(angle);
    angle += a;
    const x2 = cx + r * Math.cos(angle); const y2 = cy + r * Math.sin(angle);
    const large = a > Math.PI ? 1 : 0;
    return { d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`, ...s };
  });

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
      <div style={{ position: "relative", flexShrink: 0 }}>
        <svg width="160" height="160" viewBox="0 0 160 160">
          <defs>
            <radialGradient id="donut-bg" cx="50%" cy="50%">
              <stop offset="0%" stopColor={D.card2} />
              <stop offset="100%" stopColor={D.page} />
            </radialGradient>
          </defs>
          {arcs.map((a, i) => (
            <path key={i} d={a.d} fill={a.color} fillOpacity="0.90" stroke={D.card} strokeWidth="2" />
          ))}
          <circle cx={cx} cy={cy} r={r - 22} fill="url(#donut-bg)" />
          <text x={cx} y={cy - 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={D.t1}>78.4</text>
          <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill={D.t3}>GB Total</text>
        </svg>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
        {segments.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
            <div style={{ flex: 1, fontSize: 11, color: D.t2 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: D.t1, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{s.size}</div>
            <div style={{ fontSize: 10, color: D.t3, width: 36, textAlign: "right" }}>({s.pct}%)</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Growth Line Chart ───────────────────────────────────── */
function GrowthChart() {
  const pts = [0, 12, 22, 18, 35, 30, 48, 42, 58, 52, 68, 78, 72, 88, 82, 95, 90, 100];
  const w = 260; const h = 100;
  const maxV = 100;

  const svgPts = pts.map((v, i) => `${(i / (pts.length - 1)) * w},${h - (v / maxV) * h}`);
  const path = `M ${svgPts.join(" L ")}`;
  const fill = `M 0,${h} L ${svgPts.join(" L ")} L ${w},${h} Z`;

  const labels = ["Apr 10", "Apr 20", "Apr 30", "May 10", "May 20", "May 30", "Jun 9"];

  return (
    <div>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
        <defs>
          <linearGradient id="growth-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={D.purple} stopOpacity="0.3" />
            <stop offset="100%" stopColor={D.purple} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Y gridlines */}
        {[0, 25, 50, 75, 100].map(v => (
          <g key={v}>
            <line x1={0} y1={h - (v / maxV) * h} x2={w} y2={h - (v / maxV) * h}
              stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <text x={-4} y={h - (v / maxV) * h + 4} textAnchor="end" fontSize="8" fill={D.t3}>{v}</text>
          </g>
        ))}
        <path d={fill} fill="url(#growth-fill)" />
        <path d={path} stroke={D.purple} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* Last point dot */}
        <circle cx={w} cy={h - (pts[pts.length - 1] / maxV) * h} r={4} fill={D.purple} />
        <circle cx={w} cy={h - (pts[pts.length - 1] / maxV) * h} r={7} fill={D.purple} fillOpacity="0.25" />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
        {labels.map(l => (
          <div key={l} style={{ fontSize: 9, color: D.t3 }}>{l}</div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════ */
export function KnowledgeBasePageClient() {
  const [selectedCollection, setSelectedCollection] = useState<number>(0);
  const [selectedChunk, setSelectedChunk]           = useState<number | null>(null);
  const [metaTab, setMetaTab]                       = useState("Overview");
  const [query, setQuery]                           = useState("");

  return (
    /* Dark page wrapper — overrides AppShell light background */
    <div style={{
      position: "relative", marginTop: -40, marginLeft: -40, marginRight: -40, marginBottom: -64,
      padding: "32px 40px 64px",
      background: D.page,
      minHeight: "100%",
    }}>

      {/* ── PAGE HEADER ──────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: D.t3 }}>AutoRAG</span>
            <span style={{ fontSize: 12, color: D.t3 }}>/</span>
            <span style={{ fontSize: 12, color: D.t2, fontWeight: 600 }}>Knowledge</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <h1 style={{ ...TY.display, margin: 0 }}>
              Knowledge Base
            </h1>
            <Info style={{ width: 14, height: 14, color: D.t3 }} />
          </div>
          <p style={{ ...TY.body, fontSize: 18, margin: 0 }}>
            Manage enterprise knowledge collections, embeddings, semantic search and vector indexes.
          </p>
          {/* Status pills */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
            {[
              { icon: "●", color: D.green, text: "Last sync: 5 min ago" },
              { icon: null, text: "3 Collections" },
              { icon: null, text: "2.4M Chunks" },
              { icon: null, text: "768 Dimensions" },
            ].map((pill, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 99, background: "rgba(255,255,255,0.05)", border: `1px solid ${D.border}`, fontSize: 11, color: D.t2, fontWeight: 500 }}>
                {pill.icon && <span style={{ color: pill.color, fontSize: 8, lineHeight: 1 }}>{pill.icon}</span>}
                {pill.text}
              </div>
            ))}
            <button type="button" style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 99, border: "none", background: "transparent", fontSize: 11, color: D.blue, fontWeight: 600, cursor: "pointer" }}>
              View Index Health <ArrowRight style={{ width: 10, height: 10 }} />
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 8, flexShrink: 0, alignItems: "center", paddingTop: 8 }}>
          <button type="button" style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, border: `1px solid ${D.border2}`, background: "rgba(255,255,255,0.05)", color: D.t2, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
            <Upload style={{ width: 13, height: 13 }} /> Upload Documents
          </button>
          <button type="button" style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, border: `1px solid ${D.border2}`, background: "rgba(255,255,255,0.05)", color: D.t2, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
            <Database style={{ width: 13, height: 13 }} /> Create Collection
          </button>
          <button type="button" style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", borderRadius: 9, border: "none", background: D.purple, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", boxShadow: `0 0 20px -4px ${D.purple}` }}>
            <Plus style={{ width: 14, height: 14 }} /> New Collection
          </button>
        </div>
      </div>

      {/* ── KPI STRIP ────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14, marginBottom: 20 }}>
        <KPICard icon={FileText}    label="Documents"          value="1,248"  sub="+32 this week"       iconBg="rgba(37,99,235,0.20)"   sparkColor={D.blue}   />
        <KPICard icon={Layers}      label="Collections"        value="3"      sub="+1 this week"        iconBg="rgba(124,58,237,0.20)"  sparkColor={D.purple} />
        <KPICard icon={Grid3X3}     label="Total Chunks"       value="2.41M"  sub="+188K this week"     iconBg="rgba(6,182,212,0.20)"   sparkColor={D.cyan}   />
        <KPICard icon={CheckCircle} label="Indexed Chunks"     value="2.38M"  sub="98.8% indexed"       iconBg="rgba(16,185,129,0.20)"  sparkColor={D.green}  />
        <KPICard icon={Zap}         label="Retrieval Readiness"value="96.2%"  sub="Excellent"           iconBg="rgba(245,158,11,0.20)"  sparkColor={D.amber}  />
        <KPICard icon={Database}    label="Storage Used"       value="78.4 GB"sub="of 500 GB  15.7%"   iconBg="rgba(124,58,237,0.15)"  sparkColor={D.purple} sparkUp={false} />
      </div>

      {/* ── SEMANTIC SEARCH BAR ──────────────────────────── */}
      <div style={{ ...card, padding: "14px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 12 }}>
        {/* Pipeline dropdown */}
        <button type="button" style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8, border: `1px solid ${D.border2}`, background: "rgba(255,255,255,0.04)", color: D.t2, fontSize: 13, cursor: "pointer", flexShrink: 0 }}>
          All Pipelines <ChevronDown style={{ width: 12, height: 12 }} />
        </button>
        {/* Search input */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", borderRadius: 8, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.03)" }}>
          <Search style={{ width: 14, height: 14, color: D.t3, flexShrink: 0 }} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search the knowledge base (semantic)..."
            style={{ flex: 1, border: "none", background: "transparent", fontSize: 13, color: D.t1, outline: "none" }}
          />
        </div>
        <button type="button" style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8, border: `1px solid ${D.border2}`, background: "rgba(255,255,255,0.04)", color: D.t2, fontSize: 13, cursor: "pointer", flexShrink: 0 }}>
          <Filter style={{ width: 12, height: 12 }} /> Filters
        </button>
        <button type="button" style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 12px", borderRadius: 8, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.04)", color: D.t2, fontSize: 13, cursor: "pointer", flexShrink: 0 }}>
          Semantic <ChevronDown style={{ width: 12, height: 12 }} />
        </button>
        <button type="button" style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 18px", borderRadius: 8, border: "none", background: D.purple, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", flexShrink: 0 }}>
          <Search style={{ width: 13, height: 13 }} /> Search
        </button>
      </div>

      {/* ── MAIN GRID: Collections | Knowledge Graph | Metadata Inspector ─── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1.2fr", gap: 16, marginBottom: 16 }}>

        {/* Collections */}
        <div style={{ ...card, padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ ...TY.h2 }}>
              Collections <span style={{ fontSize: 12, color: D.t3, fontWeight: 400 }}>({COLLECTIONS.length})</span>
            </div>
            <button type="button" style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: D.t2, padding: "4px 10px", borderRadius: 7, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.04)", cursor: "pointer" }}>
              <Plus style={{ width: 11, height: 11 }} /> New Collection
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {COLLECTIONS.map((col, i) => (
              <button
                key={col.id} type="button"
                onClick={() => setSelectedCollection(i)}
                style={{
                  width: "100%", textAlign: "left",
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 12px", borderRadius: 10, border: "none", cursor: "pointer",
                  background: selectedCollection === i ? `${col.color}12` : "rgba(255,255,255,0.02)",
                  outline: selectedCollection === i ? `1px solid ${col.color}28` : "1px solid transparent",
                  transition: "all 140ms",
                }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 8, background: `${col.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  {col.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    <span style={{ ...TY.cardTitle, color: D.t1 }}>{col.name}</span>
                    <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: "rgba(16,185,129,0.15)", color: D.green }}>Active</span>
                  </div>
                  <div style={{ fontSize: 11, color: D.t3 }}>
                    {col.docs} docs · {(col.chunks / 1000).toFixed(0)}K chunks · Updated {col.updated}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                    <div style={{ flex: 1, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                      <div style={{ width: `${col.health}%`, height: "100%", background: col.color, borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: col.color, fontVariantNumeric: "tabular-nums" }}>{col.health}%</span>
                  </div>
                </div>
                <MoreHorizontal style={{ width: 14, height: 14, color: D.t3, flexShrink: 0 }} />
              </button>
            ))}
          </div>

          <button type="button" style={{ width: "100%", marginTop: 12, padding: "8px", borderRadius: 8, border: `1px solid ${D.border}`, background: "transparent", color: D.t2, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            View all collections <ArrowRight style={{ width: 11, height: 11 }} />
          </button>
        </div>

        {/* Knowledge Graph */}
        <div style={{ ...card, padding: "20px", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ ...TY.h2 }}>Knowledge Graph</span>
              <Info style={{ width: 13, height: 13, color: D.t3 }} />
            </div>
            <button type="button" style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: D.t3, padding: "3px 8px", borderRadius: 6, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.03)", cursor: "pointer" }}>
              <RefreshCw style={{ width: 11, height: 11 }} /> Force Layout
            </button>
          </div>
          <KnowledgeGraph />
        </div>

        {/* Metadata Inspector */}
        <div style={{ ...card, padding: "20px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
            <span style={{ ...TY.h2 }}>Metadata Inspector</span>
            <Info style={{ width: 13, height: 13, color: D.t3 }} />
          </div>
          <div style={{ fontSize: 11, color: D.t3, marginBottom: 12 }}>Select a document to inspect its metadata and chunks.</div>

          {/* Document selector */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 8, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.03)", marginBottom: 12 }}>
            <FileText style={{ width: 13, height: 13, color: D.blue, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: D.t1, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>api-rate-limiting-guide.pdf</span>
            <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 7px", borderRadius: 99, border: `1px solid ${D.border}`, color: D.t3 }}>PDF</span>
            <ChevronDown style={{ width: 12, height: 12, color: D.t3, flexShrink: 0 }} />
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${D.border}`, marginBottom: 14, overflowX: "auto" }}>
            {META_TABS.map(tab => (
              <button
                key={tab} type="button"
                onClick={() => setMetaTab(tab)}
                style={{
                  padding: "6px 12px", border: "none", background: "transparent", cursor: "pointer",
                  fontSize: 11, fontWeight: metaTab === tab ? 700 : 400,
                  color: metaTab === tab ? D.blue : D.t3,
                  borderBottom: `2px solid ${metaTab === tab ? D.blue : "transparent"}`,
                  marginBottom: -1, transition: "all 140ms", whiteSpace: "nowrap",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, display: "flex", gap: 14 }}>
            {/* Metadata list */}
            <div style={{ flex: 1 }}>
              {[
                ["Collection", "Product Documentation"],
                ["Pipeline", "AutoRAG Enterprise"],
                ["File Type", "application/pdf"],
                ["Size", "2.45 MB"],
                ["Uploaded", "May 09, 2025 10:24 AM"],
                ["Last Indexed", "May 09, 2025 10:26 AM"],
                ["Chunks", "42"],
                ["Status", "Indexed"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${D.border}` }}>
                  <span style={{ fontSize: 11, color: D.t3 }}>{k}</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: k === "Status" ? D.green : D.t2, fontVariantNumeric: "tabular-nums" }}>
                    {k === "Status" && <span style={{ marginRight: 4, fontSize: 8 }}>●</span>}{v}
                  </span>
                </div>
              ))}
            </div>

            {/* Mini document preview */}
            <div style={{ width: 130, borderRadius: 10, border: `1px solid ${D.border2}`, background: "#fff", padding: 8, flexShrink: 0, position: "relative" }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: "#111827", marginBottom: 6 }}>API Rate Limiting Guide</div>
              {["Overview", "", "", "", "", "", "", "", "", "", "", "", "Rate Limit Tiers"].map((line, i) => (
                <div key={i} style={{ height: i === 0 ? 2 : 1.5, borderRadius: 1, background: i === 0 ? "#374151" : "#E2E8F0", marginBottom: 2.5, width: i === 0 ? "70%" : `${40 + Math.sin(i * 1.3) * 30}%` }} />
              ))}
              <div style={{ position: "absolute", bottom: 6, right: 6, display: "flex", gap: 4 }}>
                <Maximize2 style={{ width: 10, height: 10, color: "#94A3B8" }} />
              </div>
              <div style={{ fontSize: 8, color: "#94A3B8", marginTop: 4 }}>1 / 42</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── BOTTOM GRID: Chunk Explorer | Embedding Viz | Storage Analytics ─ */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1.2fr", gap: 16 }}>

        {/* Chunk Explorer */}
        <div style={{ ...card, padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ ...TY.h2 }}>Chunk Explorer</span>
              <Info style={{ width: 13, height: 13, color: D.t3 }} />
            </div>
            <button type="button" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: D.t2, padding: "4px 10px", borderRadius: 7, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.04)", cursor: "pointer" }}>
              <Filter style={{ width: 11, height: 11 }} /> Filter <ChevronDown style={{ width: 10, height: 10 }} />
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {CHUNKS.map((chunk, i) => {
              const scoreColor = chunk.score >= 0.90 ? D.green : chunk.score >= 0.86 ? D.blue : D.amber;
              return (
                <button
                  key={chunk.id} type="button"
                  onClick={() => setSelectedChunk(i === selectedChunk ? null : i)}
                  style={{
                    width: "100%", textAlign: "left",
                    padding: "12px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                    background: selectedChunk === i ? "rgba(37,99,235,0.08)" : "rgba(255,255,255,0.02)",
                    outline: `1px solid ${selectedChunk === i ? "rgba(37,99,235,0.20)" : D.border}`,
                    transition: "all 140ms",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                    <div style={{ fontSize: 11, color: D.t3 }}>Chunk {i + 1} · Score: {chunk.score} · {chunk.tokens} tokens</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: scoreColor, fontVariantNumeric: "tabular-nums" }}>{chunk.score.toFixed(2)}</div>
                  </div>
                  <div style={{ fontSize: 12, color: D.t2, lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const }}>
                    {chunk.text}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Embedding Visualization */}
        <div style={{ ...card, padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ ...TY.h2 }}>Embedding Visualization</span>
              <Info style={{ width: 13, height: 13, color: D.t3 }} />
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {["UMAP", "768D"].map(btn => (
                <button key={btn} type="button" style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: D.t2, padding: "3px 8px", borderRadius: 6, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.04)", cursor: "pointer" }}>
                  {btn} <ChevronDown style={{ width: 10, height: 10 }} />
                </button>
              ))}
              <button type="button" style={{ padding: "3px 8px", borderRadius: 6, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.04)", cursor: "pointer" }}>
                <Maximize2 style={{ width: 11, height: 11, color: D.t3 }} />
              </button>
            </div>
          </div>
          <EmbeddingVisualization />
        </div>

        {/* Storage Analytics */}
        <div style={{ ...card, padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ ...TY.h2 }}>Storage Analytics</span>
              <Info style={{ width: 13, height: 13, color: D.t3 }} />
            </div>
            <button type="button" style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: D.t2, padding: "3px 10px", borderRadius: 7, border: `1px solid ${D.border}`, background: "rgba(255,255,255,0.04)", cursor: "pointer" }}>
              30 Days <ChevronDown style={{ width: 10, height: 10 }} />
            </button>
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ ...label, marginBottom: 10 }}>Storage Breakdown</div>
            <StorageDonut />
          </div>

          <div>
            <div style={{ ...label, marginBottom: 10 }}>Growth Over Time</div>
            <GrowthChart />
          </div>
        </div>
      </div>

    </div>
  );
}
