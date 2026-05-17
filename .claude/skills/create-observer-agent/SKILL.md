# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create Observer Agent Skill

## Purpose

Build the monitoring node that tracks production performance and triggers the improvement loop.

## Requirements

- **Thresholds**: Trigger `Diagnoser` if `Unified Score` drops by `> 0.05` from the baseline.
- **Latency Alert**: Trigger alert if `p95 latency > 3s`.
- **Data Source**: Read from `query_logs` and `pipeline_runs` tables.

## Anti-Patterns

- **Over-Triggering**: Starting an improvement loop for a single low-score query; use moving averages.
- **Ignoring Cost**: Failing to alert on sudden spikes in token usage.
