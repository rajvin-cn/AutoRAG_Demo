"use client";

import { useState } from "react";

const W = 420;
const H = 420;
const CX = 210;
const CY = 210;
const R = 152;

type Status = "running" | "success" | "waiting" | "idle";

interface Agent {
  label: string;
  short: string;
  color: string;
  status: Status;
  latency: string;
  role: string;
}

const AGENTS: Agent[] = [
  { label: "Ingestion",  short: "IN", color: "#2563EB", status: "success", latency: "124ms", role: "Parse + PII mask"  },
  { label: "Rewriter",   short: "QR", color: "#6366F1", status: "running", latency: "48ms",  role: "Clarify queries"   },
  { label: "Builder",    short: "BU", color: "#06B6D4", status: "success", latency: "312ms", role: "Embed + index"     },
  { label: "Compressor", short: "CP", color: "#10B981", status: "waiting", latency: "89ms",  role: "Trim context"      },
  { label: "Evaluator",  short: "EV", color: "#F59E0B", status: "running", latency: "201ms", role: "Unified Score"     },
  { label: "Observer",   short: "OB", color: "#38BDF8", status: "success", latency: "56ms",  role: "Watch production"  },
  { label: "Diagnoser",  short: "DG", color: "#EF4444", status: "idle",    latency: "—",     role: "Classify failures" },
  { label: "Improver",   short: "IM", color: "#8B5CF6", status: "idle",    latency: "—",     role: "Gen variants"      },
  { label: "Deployer",   short: "DP", color: "#10B981", status: "waiting", latency: "—",     role: "Blue/Green ECS"    },
];

/* LangGraph edges — explicit DAG from workflow.py */
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6], [6, 7], [7, 0],
];

const STATUS_COLOR: Record<Status, string> = {
  running: "#F59E0B",
  success: "#10B981",
  waiting: "#6366F1",
  idle:    "#475569",
};

function nodePos(i: number) {
  const a = (i / AGENTS.length) * 2 * Math.PI - Math.PI / 2;
  return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) };
}

function curvePath(from: number, to: number) {
  const p1 = nodePos(from), p2 = nodePos(to);
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  /* control point pulled 18% toward center — gentle arc */
  const cpx = mx + (CX - mx) * 0.18;
  const cpy = my + (CY - my) * 0.18;
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${cpx.toFixed(1)} ${cpy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
}

/* ── component ──────────────────────────────────────────────────── */
export function AgentLoop() {
  const [hov, setHov] = useState<number | null>(null);

  return (
    <div className="relative" style={{ width: W, height: H }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        aria-label="AutoRAG 9-Agent Orchestration Loop"
      >
        <defs>
          {/* center glow gradient */}
          <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#4F46E5" stopOpacity="0.9" />
            <stop offset="60%"  stopColor="#1D4ED8" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0"   />
          </radialGradient>

          {/* ambient field glow */}
          <radialGradient id="fieldGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#1D4ED8" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0"    />
          </radialGradient>

          {/* particle path definitions — one per edge */}
          {EDGES.map(([f, t]) => (
            <path key={`def-${f}-${t}`} id={`ep-${f}-${t}`} d={curvePath(f, t)} fill="none" />
          ))}
        </defs>

        {/* ── ambient field ────────────── */}
        <circle cx={CX} cy={CY} r={195} fill="url(#fieldGlow)" />

        {/* ── outer orbit track (very slow) ── */}
        <circle
          cx={CX} cy={CY} r={R}
          fill="none"
          stroke="rgba(99,102,241,0.10)"
          strokeWidth="1"
          strokeDasharray="3 9"
          style={{ animation: "agentRotate 90s linear infinite", transformBox: "fill-box", transformOrigin: "center" }}
        />

        {/* ── energy ring A — medium CW ── */}
        <circle
          cx={CX} cy={CY} r={54}
          fill="none"
          stroke="rgba(79,70,229,0.42)"
          strokeWidth="1.5"
          strokeDasharray="6 14"
          style={{ animation: "agentRotate 18s linear infinite", transformBox: "fill-box", transformOrigin: "center" }}
        />

        {/* ── energy ring B — inner CCW ── */}
        <circle
          cx={CX} cy={CY} r={38}
          fill="none"
          stroke="rgba(59,130,246,0.55)"
          strokeWidth="1"
          strokeDasharray="3 8"
          style={{ animation: "agentRotateReverse 24s linear infinite", transformBox: "fill-box", transformOrigin: "center" }}
        />

        {/* ── connection lines ─────────── */}
        {EDGES.map(([f, t]) => (
          <path
            key={`line-${f}-${t}`}
            d={curvePath(f, t)}
            fill="none"
            stroke={`${AGENTS[f].color}22`}
            strokeWidth="1"
          />
        ))}

        {/* ── animated particles ────────── */}
        {EDGES.flatMap(([f, t], ei) =>
          [0, 1, 2].map((pi) => (
            <circle key={`ptcl-${ei}-${pi}`} r="2.5" fill={AGENTS[f].color} opacity="0.9">
              <animateMotion
                dur={`${2.0 + ei * 0.22}s`}
                repeatCount="indefinite"
                begin={`${-(pi * 0.7)}s`}
              >
                <mpath href={`#ep-${f}-${t}`} />
              </animateMotion>
            </circle>
          ))
        )}

        {/* ── center pulse rings ────────── */}
        {[0, 1].map((i) => (
          <circle key={`pulse-${i}`} cx={CX} cy={CY} r="28" fill="none" stroke="#4F46E5" strokeWidth="1" opacity="0">
            <animate attributeName="r"       values="28;58;28"   dur={`${3 + i * 1.4}s`} begin={`${i * 1.4}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0;0.5" dur={`${3 + i * 1.4}s`} begin={`${i * 1.4}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* ── center core ───────────────── */}
        <circle cx={CX} cy={CY} r={30} fill="url(#coreGrad)" />
        <circle cx={CX} cy={CY} r={24} fill="rgba(8,14,32,0.96)" stroke="rgba(99,102,241,0.55)" strokeWidth="1" />
        <circle cx={CX} cy={CY} r={17} fill="rgba(79,70,229,0.18)" />

        {/* center text — AUTORAG + score */}
        <text x={CX} y={CY - 9} textAnchor="middle" fill="#818CF8"  fontSize="5.5" fontWeight="800" fontFamily="Inter,sans-serif" letterSpacing="2">AUTORAG</text>
        <text x={CX} y={CY + 2}  textAnchor="middle" fill="#FFFFFF"  fontSize="10"  fontWeight="700" fontFamily="Inter,sans-serif">0.92</text>
        <text x={CX} y={CY + 10} textAnchor="middle" fill="#475569"  fontSize="4"   fontFamily="Inter,sans-serif" letterSpacing="0.8">SCORE</text>

        {/* ── agent node cards (FIXED — not rotating) ── */}
        {AGENTS.map((ag, i) => {
          const { x, y } = nodePos(i);
          const isHov = hov === i;
          const cW = 56, cH = 33;

          return (
            <g
              key={ag.label}
              transform={`translate(${(x - cW / 2).toFixed(1)},${(y - cH / 2).toFixed(1)})`}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHov(i)}
              onMouseLeave={() => setHov(null)}
            >
              {/* outer glow */}
              <rect
                x="-5" y="-5" width={cW + 10} height={cH + 10} rx="12"
                fill={ag.color}
                opacity={isHov ? 0.22 : 0.07}
                style={{ filter: "blur(5px)", transition: "opacity 0.3s ease" }}
              />

              {/* card body */}
              <rect
                x="0" y="0" width={cW} height={cH} rx="7"
                fill={isHov ? `${ag.color}1A` : "rgba(10,16,34,0.90)"}
                stroke={isHov ? ag.color : `${ag.color}48`}
                strokeWidth={isHov ? 1.5 : 0.8}
                style={{ transition: "all 0.25s ease" }}
              />

              {/* status indicator dot */}
              <circle cx="9" cy={cH / 2} r="3" fill={STATUS_COLOR[ag.status]} />

              {/* running pulse */}
              {ag.status === "running" && (
                <circle cx="9" cy={cH / 2} r="3" fill={STATUS_COLOR[ag.status]} opacity="0">
                  <animate attributeName="r"       values="3;9;3"     dur="1.6s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.7;0;0.7" dur="1.6s" repeatCount="indefinite" />
                </circle>
              )}

              {/* short id */}
              <text
                x="18" y={cH / 2 - 2}
                fill={isHov ? "#FFFFFF" : ag.color}
                fontSize="8" fontWeight="700" fontFamily="Inter,sans-serif"
                style={{ transition: "fill 0.25s ease" }}
              >
                {ag.short}
              </text>

              {/* full name */}
              <text x="18" y={cH / 2 + 7} fill="rgba(148,163,184,0.72)" fontSize="4.8" fontFamily="Inter,sans-serif">
                {ag.label}
              </text>
            </g>
          );
        })}

        {/* ── hover tooltip (in-SVG, stays within 420×420) ── */}
        {hov !== null && (() => {
          const ag = AGENTS[hov];
          const { x, y } = nodePos(hov);
          const tipW = 158, tipH = 82;
          const toRight = x > CX;
          const rawX = toRight ? x + 34 : x - tipW - 34;
          const rawY = y - tipH / 2;
          const tx = Math.min(Math.max(rawX, 4), W - tipW - 4);
          const ty = Math.min(Math.max(rawY, 4), H - tipH - 4);

          return (
            <g>
              {/* connector line */}
              <line
                x1={toRight ? x + 28 : x - 28}
                y1={y}
                x2={toRight ? tx : tx + tipW}
                y2={ty + tipH / 2}
                stroke={`${ag.color}30`}
                strokeWidth="0.75"
              />

              {/* card */}
              <rect x={tx} y={ty} width={tipW} height={tipH} rx="8"
                fill="rgba(6,10,26,0.94)"
                stroke={`${ag.color}40`}
                strokeWidth="1"
              />

              {/* header row */}
              <circle cx={tx + 12} cy={ty + 14} r="3.5" fill={STATUS_COLOR[ag.status]} />
              <text x={tx + 22} y={ty + 18} fill={ag.color} fontSize="9" fontWeight="700" fontFamily="Inter,sans-serif">
                {ag.label}
              </text>

              {/* role */}
              <text x={tx + 10} y={ty + 31} fill="rgba(148,163,184,0.65)" fontSize="6.5" fontFamily="Inter,sans-serif">
                {ag.role}
              </text>

              {/* divider */}
              <line x1={tx + 10} y1={ty + 39} x2={tx + tipW - 10} y2={ty + 39} stroke="rgba(255,255,255,0.05)" strokeWidth="0.75" />

              {/* latency */}
              <text x={tx + 10} y={ty + 53} fill="rgba(100,116,139,0.75)" fontSize="5.8" fontFamily="Inter,sans-serif">Latency</text>
              <text x={tx + 10} y={ty + 65} fill="#E2E8F0" fontSize="9.5" fontWeight="600" fontFamily="Inter,sans-serif">{ag.latency}</text>

              {/* status */}
              <text x={tx + 90} y={ty + 53} fill="rgba(100,116,139,0.75)" fontSize="5.8" fontFamily="Inter,sans-serif">Status</text>
              <text x={tx + 90} y={ty + 65} fill={STATUS_COLOR[ag.status]} fontSize="9.5" fontWeight="600" fontFamily="Inter,sans-serif">
                {ag.status.charAt(0).toUpperCase() + ag.status.slice(1)}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
