"use client";

import { useState } from "react";

const AGENTS = [
  { label: "Ingestion", short: "IN", color: "#3B82F6" },
  { label: "Query Rewriter", short: "QR", color: "#8B5CF6" },
  { label: "Builder", short: "BU", color: "#06B6D4" },
  { label: "Compressor", short: "CO", color: "#10B981" },
  { label: "Evaluator", short: "EV", color: "#F59E0B" },
  { label: "Observer", short: "OB", color: "#EF4444" },
  { label: "Diagnoser", short: "DG", color: "#EC4899" },
  { label: "Improver", short: "IM", color: "#A78BFA" },
  { label: "Deployer", short: "DP", color: "#34D399" },
];

const CX = 160;
const CY = 160;
const R_ORBIT = 118;
const R_NODE = 20;

/** Animated 9-agent circular ring — SVG orbit with CSS rotation + pulse glows. */
export function AgentLoop() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="agent-ring-wrapper relative flex items-center justify-center">
      {/* Rotating ring container */}
      <div
        className="relative"
        style={{
          width: 320,
          height: 320,
          animation: "agentRotate 30s linear infinite",
        }}
      >
        <svg viewBox="0 0 320 320" width="320" height="320" aria-hidden="true">
          {/* Outer orbit ring */}
          <circle
            cx={CX}
            cy={CY}
            r={R_ORBIT}
            fill="none"
            stroke="rgba(99,102,241,0.2)"
            strokeWidth="1"
            strokeDasharray="6 4"
          />

          {/* Inner orbit ring */}
          <circle
            cx={CX}
            cy={CY}
            r={R_ORBIT - 22}
            fill="none"
            stroke="rgba(59,130,246,0.1)"
            strokeWidth="0.5"
          />

          {/* Center core glow */}
          <circle cx={CX} cy={CY} r={32} fill="rgba(79,70,229,0.15)" />
          <circle cx={CX} cy={CY} r={24} fill="rgba(15,23,42,0.9)" stroke="rgba(99,102,241,0.4)" strokeWidth="1" />
          <circle cx={CX} cy={CY} r={16} fill="rgba(79,70,229,0.3)" />
          <text x={CX} y={CY - 3} textAnchor="middle" fill="#818CF8" fontSize="7" fontWeight="700" fontFamily="Inter,sans-serif">
            AutoRAG
          </text>
          <text x={CX} y={CY + 8} textAnchor="middle" fill="#6366F1" fontSize="5.5" fontFamily="Inter,sans-serif">
            9-Agent Loop
          </text>

          {/* Agent nodes */}
          {AGENTS.map((agent, i) => {
            const angle = (i / AGENTS.length) * 2 * Math.PI - Math.PI / 2;
            const nx = CX + R_ORBIT * Math.cos(angle);
            const ny = CY + R_ORBIT * Math.sin(angle);
            const isHovered = hovered === i;

            return (
              <g
                key={agent.label}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* Glow ring */}
                <circle
                  cx={nx}
                  cy={ny}
                  r={isHovered ? R_NODE + 10 : R_NODE + 5}
                  fill="none"
                  stroke={agent.color}
                  strokeWidth="1"
                  opacity={isHovered ? 0.5 : 0.2}
                  style={{ transition: "all 0.3s ease" }}
                />
                {/* Node bg */}
                <circle
                  cx={nx}
                  cy={ny}
                  r={isHovered ? R_NODE + 4 : R_NODE}
                  fill={isHovered ? agent.color : "rgba(15,23,42,0.9)"}
                  stroke={agent.color}
                  strokeWidth={isHovered ? 2 : 1.2}
                  style={{ transition: "all 0.25s ease", filter: isHovered ? `drop-shadow(0 0 12px ${agent.color})` : "none" }}
                />
                {/* Short label */}
                <text
                  x={nx}
                  y={ny + 4}
                  textAnchor="middle"
                  fill={isHovered ? "#FFFFFF" : agent.color}
                  fontSize="7"
                  fontWeight="700"
                  fontFamily="Inter,sans-serif"
                  style={{ transition: "fill 0.25s ease" }}
                >
                  {agent.short}
                </text>
                {/* Pulse animation circle */}
                <circle
                  cx={nx}
                  cy={ny}
                  r={R_NODE}
                  fill="none"
                  stroke={agent.color}
                  strokeWidth="1.5"
                  opacity="0"
                  style={{
                    animation: `agentPulse 3s ease-out ${(i * 0.33).toFixed(2)}s infinite`,
                  }}
                />
              </g>
            );
          })}

          {/* Clockwise trail arrows */}
          {AGENTS.map((agent, i) => {
            const a1 = (i / AGENTS.length) * 2 * Math.PI - Math.PI / 2;
            const a2 = ((i + 0.5) / AGENTS.length) * 2 * Math.PI - Math.PI / 2;
            const mx = CX + (R_ORBIT) * Math.cos(a2);
            const my = CY + (R_ORBIT) * Math.sin(a2);
            return (
              <circle
                key={`trail-${i}`}
                cx={mx}
                cy={my}
                r="2"
                fill={agent.color}
                opacity="0.4"
              />
            );
          })}
        </svg>
      </div>

      {/* Counter-rotating label layer so text stays readable */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ animation: "agentRotateReverse 30s linear infinite" }}
      >
        {AGENTS.map((agent, i) => {
          const angle = (i / AGENTS.length) * 2 * Math.PI - Math.PI / 2;
          const nx = 160 + R_ORBIT * Math.cos(angle);
          const ny = 160 + R_ORBIT * Math.sin(angle);
          return (
            <div
              key={agent.label}
              className="absolute flex items-center justify-center"
              style={{
                left: nx,
                top: ny,
                transform: "translate(-50%,-50%)",
              }}
            >
              {/* No text here — handled in SVG layer */}
            </div>
          );
        })}
      </div>
    </div>
  );
}
