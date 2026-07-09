"use client";

import { useState } from "react";
import { Database, Upload, Download, CheckCircle2, Clock, Hash } from "lucide-react";

const CARD: React.CSSProperties = {
  background: "linear-gradient(135deg, #0D1628 0%, #0A1020 100%)",
  border: "1px solid rgba(99,120,255,0.12)",
  borderRadius: 12,
  padding: 20,
};

const DATASETS = [
  {
    id: "golden-v1.2",
    name: "Golden Dataset",
    type: "golden",
    version: "v1.2",
    path: "data/datasets/golden/golden-v1.2.jsonl",
    size: "42 KB",
    rows: 250,
    lastUpdated: "2026-07-05",
    linkedRuns: 14,
    color: "#F59E0B",
    description: "Curated Q&A pairs with ground-truth answers for evaluation. Used by Evaluator Agent.",
    versions: [
      { v: "v1.2", date: "2026-07-05", rows: 250, note: "Added 50 adversarial-adjacent questions" },
      { v: "v1.1", date: "2026-06-20", rows: 200, note: "Expanded finance domain coverage" },
      { v: "v1.0", date: "2026-05-15", rows: 150, note: "Initial curated set" },
    ],
  },
  {
    id: "adversarial-v1.0",
    name: "Adversarial Benchmark",
    type: "adversarial",
    version: "v1.0",
    path: "security/guardrails/test-datasets/adversarial-qa.json",
    size: "8 KB",
    rows: 10,
    lastUpdated: "2026-06-28",
    linkedRuns: 42,
    color: "#EF4444",
    description: "10-question unanswerable benchmark. adversarial_pass_rate must = 1.0 for deployment.",
    versions: [
      { v: "v1.0", date: "2026-06-28", rows: 10, note: "10 canonical adversarial questions" },
    ],
  },
  {
    id: "eval-v2.1",
    name: "Evaluation Dataset",
    type: "evaluation",
    version: "v2.1",
    path: "data/datasets/evaluation/eval-v2.1.jsonl",
    size: "128 KB",
    rows: 800,
    lastUpdated: "2026-07-08",
    linkedRuns: 8,
    color: "#10B981",
    description: "Version-tagged test sets for continuous evaluation. Separate from training data.",
    versions: [
      { v: "v2.1", date: "2026-07-08", rows: 800, note: "Added multi-doc retrieval scenarios" },
      { v: "v2.0", date: "2026-07-01", rows: 650, note: "RAGAS-compatible format" },
      { v: "v1.0", date: "2026-05-15", rows: 400, note: "Initial evaluation set" },
    ],
  },
  {
    id: "production-v1.0",
    name: "Production Queries",
    type: "production",
    version: "v1.0",
    path: "data/datasets/production/sampled-2026-07.jsonl",
    size: "22 KB",
    rows: 120,
    lastUpdated: "2026-07-09",
    linkedRuns: 0,
    color: "#60A5FA",
    description: "PII-masked sample of real production queries for drift monitoring. Read-only.",
    versions: [
      { v: "v1.0", date: "2026-07-09", rows: 120, note: "Monthly PII-masked sample (Jul 2026)" },
    ],
  },
];

const TYPE_LABELS = { golden: "Golden", adversarial: "Adversarial", evaluation: "Evaluation", production: "Production" };

export function DatasetsPageClient() {
  const [selected, setSelected] = useState<string>("golden-v1.2");
  const [showVersions, setShowVersions] = useState(false);

  const ds = DATASETS.find(d => d.id === selected)!;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <header>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#F1F5F9", marginBottom: 4 }}>Dataset Manager</h1>
        <p style={{ fontSize: 13, color: "#8899C4" }}>
          Versioned Q&A datasets for evaluation, adversarial testing, and MLflow experiment tracking
        </p>
      </header>

      {/* Summary KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
        {[
          { label: "Total Datasets",  value: String(DATASETS.length),                                             color: "#60A5FA" },
          { label: "Total Rows",      value: DATASETS.reduce((s, d) => s + d.rows, 0).toLocaleString(),           color: "#10B981" },
          { label: "Eval Runs Linked",value: String(DATASETS.reduce((s, d) => s + d.linkedRuns, 0)),              color: "#A78BFA" },
          { label: "Adversarial Set", value: "10 Q",                                                             color: "#EF4444" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ ...CARD, padding: 14 }}>
            <div style={{ fontSize: 10, color: "#4A6080", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20 }}>
        {/* Dataset list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {DATASETS.map(d => {
            const active = d.id === selected;
            return (
              <button
                key={d.id}
                onClick={() => { setSelected(d.id); setShowVersions(false); }}
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "12px 14px",
                  borderRadius: 8, border: `1px solid ${active ? d.color + "50" : "rgba(99,120,255,0.10)"}`,
                  background: active ? `${d.color}10` : "linear-gradient(135deg, #0D1628 0%, #0A1020 100%)",
                  cursor: "pointer", textAlign: "left",
                }}
              >
                <Database style={{ width: 16, height: 16, color: d.color, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: active ? "#E7ECFA" : "#8899C4" }}>{d.name}</div>
                  <div style={{ fontSize: 10, color: "#4A6080" }}>
                    {d.version} · {d.rows} rows · {d.lastUpdated}
                  </div>
                </div>
              </button>
            );
          })}

          <button style={{
            display: "flex", alignItems: "center", gap: 8, padding: "10px 14px",
            borderRadius: 8, border: "1px dashed rgba(99,120,255,0.20)",
            background: "transparent", color: "#60A5FA", cursor: "pointer", fontSize: 12, marginTop: 4,
          }}>
            <Upload style={{ width: 13, height: 13 }} /> Upload new dataset
          </button>
        </div>

        {/* Dataset detail */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Header card */}
          <div style={{ ...CARD, display: "flex", alignItems: "flex-start", gap: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 10, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: `${ds.color}18`, border: `1px solid ${ds.color}40`,
            }}>
              <Database style={{ width: 20, height: 20, color: ds.color }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: "#E7ECFA" }}>{ds.name}</span>
                <span style={{
                  fontSize: 10, color: ds.color, background: `${ds.color}15`,
                  padding: "1px 7px", borderRadius: 999, border: `1px solid ${ds.color}30`,
                }}>{TYPE_LABELS[ds.type as keyof typeof TYPE_LABELS]}</span>
              </div>
              <p style={{ fontSize: 12, color: "#8899C4", margin: 0 }}>{ds.description}</p>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <button
                onClick={() => setShowVersions(v => !v)}
                style={{
                  padding: "6px 12px", borderRadius: 6, border: "1px solid rgba(99,120,255,0.20)",
                  background: "rgba(99,120,255,0.06)", color: "#8899C4", cursor: "pointer", fontSize: 11,
                }}>History</button>
              <button style={{
                padding: "6px 12px", borderRadius: 6, border: `1px solid ${ds.color}40`,
                background: `${ds.color}12`, color: ds.color, cursor: "pointer", fontSize: 11,
                display: "flex", alignItems: "center", gap: 5,
              }}>
                <Download style={{ width: 11, height: 11 }} /> Download
              </button>
            </div>
          </div>

          {/* Metadata */}
          <div style={CARD}>
            <h3 style={{ fontSize: 11, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
              Metadata
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { label: "Version",        value: ds.version, icon: Hash },
                { label: "Rows",           value: ds.rows.toLocaleString(), icon: Hash },
                { label: "File Size",      value: ds.size, icon: Database },
                { label: "Last Updated",   value: ds.lastUpdated, icon: Clock },
                { label: "Eval Runs",      value: String(ds.linkedRuns), icon: CheckCircle2 },
                { label: "Path",           value: ds.path, icon: Database },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} style={{
                  padding: "10px 12px", borderRadius: 8,
                  background: "rgba(99,120,255,0.04)", border: "1px solid rgba(99,120,255,0.08)",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                    <Icon style={{ width: 10, height: 10, color: "#4A6080" }} />
                    <span style={{ fontSize: 10, color: "#4A6080", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#C0CEEA", fontFamily: label === "Path" ? "monospace" : undefined, wordBreak: "break-all" }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Version history */}
          {showVersions && (
            <div style={CARD}>
              <h3 style={{ fontSize: 11, fontWeight: 700, color: "#C4853A", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                Version History
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {ds.versions.map(v => (
                  <div key={v.v} style={{
                    display: "flex", alignItems: "center", gap: 12, padding: "8px 12px",
                    borderRadius: 7, border: "1px solid rgba(99,120,255,0.08)",
                    background: v.v === ds.version ? `${ds.color}08` : "transparent",
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: v.v === ds.version ? ds.color : "#8899C4", width: 48 }}>{v.v}</span>
                    <span style={{ fontSize: 11, color: "#4A6080", width: 84 }}>{v.date}</span>
                    <span style={{ fontSize: 11, color: "#8899C4" }}>{v.rows} rows</span>
                    <span style={{ fontSize: 11, color: "#C0CEEA", flex: 1 }}>{v.note}</span>
                    {v.v === ds.version && (
                      <span style={{ fontSize: 10, color: ds.color, background: `${ds.color}15`, padding: "1px 6px", borderRadius: 4 }}>active</span>
                    )}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 11, color: "#4A6080", marginTop: 10 }}>
                Per Rule 55: never silently modify a dataset used in production. Version changes require a migration script.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
