"use client";

import { useState } from "react";

/* ── Layout constants (viewBox 500×500) ─────────────────────── */
const VB  = 500;
const CX  = 250;
const CY  = 250;
const R   = 155;   // orbit radius
const NR  = 19;    // node circle radius
const LR  = 200;   // label anchor radius (outside nodes)

interface Agent {
  label: string;
  color: string;
  role:  string;
}

/* Architecture illustration only -- no live status/latency. See caption below. */
const AGENTS: Agent[] = [
  { label: "Ingestion",      color: "#2563EB", role: "Parse and PII mask"  },
  { label: "Query Rewriter", color: "#6366F1", role: "Clarify queries"     },
  { label: "Builder",        color: "#06B6D4", role: "Embed and index"     },
  { label: "Compressor",     color: "#10B981", role: "Trim context"        },
  { label: "Evaluator",      color: "#F59E0B", role: "Unified Score gate"  },
  { label: "Observer",       color: "#38BDF8", role: "Watch production"    },
  { label: "Diagnoser",      color: "#EF4444", role: "Classify failures"   },
  { label: "Improver",       color: "#8B5CF6", role: "Generate variants"   },
  { label: "Deployer",       color: "#10B981", role: "Blue/Green ECS"      },
];

/* LangGraph DAG edges (from workflow.py) */
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6], [6, 7], [7, 0],
];

/* Colorful ring riders — 4 dots that orbit the track */
const RING_RIDERS = ["#2563EB", "#8B5CF6", "#06B6D4", "#F59E0B"];

/* Full-circle path at orbit radius for animateMotion */
const ORBIT_PATH = `M ${CX + R} ${CY} A ${R} ${R} 0 1 1 ${CX - R} ${CY} A ${R} ${R} 0 1 1 ${CX + R} ${CY}`;

function angle(i: number) {
  return (i / AGENTS.length) * 2 * Math.PI - Math.PI / 2;
}

function xy(r: number, i: number) {
  const a = angle(i);
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
}

function edgePath(from: number, to: number) {
  const p1 = xy(R, from);
  const p2 = xy(R, to);
  const mx  = (p1.x + p2.x) / 2;
  const my  = (p1.y + p2.y) / 2;
  const cpx = mx + (CX - mx) * 0.2;
  const cpy = my + (CY - my) * 0.2;
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${cpx.toFixed(1)} ${cpy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
}

function anchor(lx: number): "start" | "middle" | "end" {
  if (lx > CX + 18) return "start";
  if (lx < CX - 18) return "end";
  return "middle";
}

/* ─────────────────────────────────────────────────────────────── */
export function AgentLoop() {
  const [hov, setHov] = useState<number | null>(null);

  return (
    <div style={{ width: "100%", maxWidth: 460, position: "relative" }}>
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        aria-label="AutoRAG 9-Agent Orchestration Loop -- architecture illustration, not live runtime data"
        style={{ display: "block", width: "100%", height: "auto" }}
      >
        <defs>
          <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#4F46E5" stopOpacity="0.95" />
            <stop offset="65%"  stopColor="#1D4ED8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0"    />
          </radialGradient>
          <radialGradient id="fieldGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#1E40AF" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#1E40AF" stopOpacity="0"    />
          </radialGradient>

          {/* Edge paths reused by particles */}
          {EDGES.map(([f, t]) => (
            <path key={`def-${f}-${t}`} id={`ep-${f}-${t}`} d={edgePath(f, t)} fill="none" />
          ))}

          {/* Full orbit circle path for ring riders */}
          <path id="orbit-ring" d={ORBIT_PATH} fill="none" />
        </defs>

        {/* ── Ambient field ──────────────────────────── */}
        <circle cx={CX} cy={CY} r={200} fill="url(#fieldGlow)" />

        {/* ── Orbit track (faint dashed ring) ─────────── */}
        <circle
          cx={CX} cy={CY} r={R}
          fill="none"
          stroke="rgba(99,102,241,0.12)"
          strokeWidth="1"
          strokeDasharray="3 10"
        />

        {/* ── Colorful ring riders travel along orbit ─── */}
        {RING_RIDERS.map((color, ri) => (
          <circle key={`rider-${ri}`} r="3.5" fill={color} opacity="0.88">
            <animateMotion dur="12s" repeatCount="indefinite" begin={`${-(ri * 3)}s`}>
              <mpath href="#orbit-ring" />
            </animateMotion>
          </circle>
        ))}

        {/* ── Inner energy ring A — CW ─────────────── */}
        <circle
          cx={CX} cy={CY} r={70}
          fill="none"
          stroke="rgba(79,70,229,0.40)"
          strokeWidth="1.5"
          strokeDasharray="7 16"
          style={{ animation: "agentRotate 18s linear infinite", transformBox: "fill-box", transformOrigin: "center" }}
        />

        {/* ── Inner energy ring B — CCW ────────────── */}
        <circle
          cx={CX} cy={CY} r={52}
          fill="none"
          stroke="rgba(59,130,246,0.52)"
          strokeWidth="1"
          strokeDasharray="4 9"
          style={{ animation: "agentRotateReverse 24s linear infinite", transformBox: "fill-box", transformOrigin: "center" }}
        />

        {/* ── Connection lines (edge paths) ──────────── */}
        {EDGES.map(([f, t]) => (
          <path
            key={`line-${f}-${t}`}
            d={edgePath(f, t)}
            fill="none"
            stroke={`${AGENTS[f].color}25`}
            strokeWidth="1"
          />
        ))}

        {/* ── Center pulse rings ───────────────────── */}
        {[0, 1].map((i) => (
          <circle key={`pulse-${i}`} cx={CX} cy={CY} r="34" fill="none" stroke="#4F46E5" strokeWidth="1" opacity="0">
            <animate attributeName="r"       values="34;62;34"    dur={`${3.2 + i * 1.5}s`} begin={`${i * 1.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.55;0;0.55" dur={`${3.2 + i * 1.5}s`} begin={`${i * 1.5}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* ── Center core (rendered before particles so particles appear on top) */}
        <circle cx={CX} cy={CY} r={42} fill="url(#coreGrad)" />
        <circle cx={CX} cy={CY} r={34} fill="rgba(6,10,26,0.97)" stroke="rgba(99,102,241,0.55)" strokeWidth="1.2" />
        <circle cx={CX} cy={CY} r={26} fill="rgba(79,70,229,0.15)" />

        {/* Center labels — architecture identity, never a live/fabricated metric */}
        <text x={CX} y={CY - 15} textAnchor="middle" fill="#818CF8" fontSize="7" fontWeight="800" fontFamily="Inter,sans-serif" letterSpacing="2.5">
          AUTORAG
        </text>
        <text x={CX} y={CY + 1} textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="Inter,sans-serif" letterSpacing="0.5">
          CLOSED LOOP
        </text>
        <text x={CX} y={CY + 15} textAnchor="middle" fill="#64748B" fontSize="5" fontFamily="Inter,sans-serif" letterSpacing="1">
          9 AGENTS
        </text>

        {/* ── Data packets travel along edges, rendered ABOVE center ── */}
        {EDGES.flatMap(([f, t], ei) =>
          [0, 1, 2].map((pi) => (
            <circle key={`pt-${ei}-${pi}`} r="2.5" fill={AGENTS[f].color} opacity="0.92">
              <animateMotion
                dur={`${1.9 + ei * 0.2}s`}
                repeatCount="indefinite"
                begin={`${-(pi * 0.65)}s`}
              >
                <mpath href={`#ep-${f}-${t}`} />
              </animateMotion>
            </circle>
          ))
        )}

        {/* ── Agent nodes (fixed positions) + external labels ─────── */}
        {AGENTS.map((ag, i) => {
          const node    = xy(R,  i);
          const labelPt = xy(LR, i);
          const a       = anchor(labelPt.x);
          const isHov   = hov === i;

          /* Second line always 14px below first in screen space — no inversion on top nodes */
          const label2y = labelPt.y + 14;

          return (
            <g
              key={ag.label}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHov(i)}
              onMouseLeave={() => setHov(null)}
            >
              {/* Ambient glow behind node */}
              <circle
                cx={node.x} cy={node.y}
                r={isHov ? NR + 12 : NR + 6}
                fill={ag.color}
                opacity={isHov ? 0.22 : 0.08}
                style={{ filter: "blur(4px)", transition: "all 0.3s ease" }}
              />

              {/* Node circle */}
              <circle
                cx={node.x} cy={node.y}
                r={NR}
                fill={isHov ? `${ag.color}22` : "rgba(8,14,32,0.92)"}
                stroke={isHov ? ag.color : `${ag.color}55`}
                strokeWidth={isHov ? 2 : 1.2}
                style={{ transition: "all 0.25s ease" }}
              />

              {/* Step-order number — sequence, not runtime status */}
              <text
                x={node.x} y={node.y + 3.5}
                textAnchor="middle"
                fill={ag.color}
                fontSize="10"
                fontWeight="700"
                fontFamily="Inter,sans-serif"
              >
                {i + 1}
              </text>

              {/* Full agent name — fully visible, no opacity reduction */}
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor={a}
                fill={isHov ? ag.color : "#E2E8F0"}
                fontSize="11"
                fontWeight={isHov ? "700" : "600"}
                fontFamily="Inter,sans-serif"
                style={{ transition: "fill 0.25s ease" }}
              >
                {ag.label}
              </text>

              {/* Role — 14px below name in screen space (no radial inversion) */}
              <text
                x={labelPt.x}
                y={label2y}
                textAnchor={a}
                fill={isHov ? ag.color : "#64748B"}
                fontSize="8.5"
                fontFamily="Inter,sans-serif"
                style={{ transition: "fill 0.25s ease" }}
              >
                {ag.role}
              </text>
            </g>
          );
        })}

        {/* ── Hover detail card (clamped inside viewBox) ─────────── */}
        {hov !== null && (() => {
          const ag  = AGENTS[hov];
          const { x, y } = xy(R, hov);
          const tipW = 162, tipH = 62;
          const toRight = x > CX;
          const rawX = toRight ? x + NR + 12 : x - NR - tipW - 12;
          const rawY = y - tipH / 2;
          const tx = Math.min(Math.max(rawX, 2), VB - tipW - 2);
          const ty = Math.min(Math.max(rawY, 2), VB - tipH - 2);

          return (
            <g>
              <line
                x1={toRight ? x + NR : x - NR} y1={y}
                x2={toRight ? tx : tx + tipW}   y2={ty + tipH / 2}
                stroke={`${ag.color}35`} strokeWidth="0.8"
              />
              <rect x={tx} y={ty} width={tipW} height={tipH} rx="9"
                fill="rgba(4,8,22,0.95)" stroke={`${ag.color}45`} strokeWidth="1"
              />
              <text x={tx + 12} y={ty + 20} fill={ag.color} fontSize="10" fontWeight="700" fontFamily="Inter,sans-serif">
                {hov + 1}. {ag.label}
              </text>
              <text x={tx + 12} y={ty + 36} fill="#94A3B8" fontSize="7.5" fontFamily="Inter,sans-serif">{ag.role}</text>
              <text x={tx + 12} y={ty + 50} fill="#4B5568" fontSize="6" fontFamily="Inter,sans-serif">Architecture preview</text>
            </g>
          );
        })()}
      </svg>
      <p
        style={{
          position: "absolute",
          bottom: 2,
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: 9,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "#475569",
          whiteSpace: "nowrap",
        }}
      >
        Architecture preview &middot; Illustrative
      </p>
    </div>
  );
}
