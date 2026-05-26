# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create Unified Score Skill

## Purpose

Implement the mathematical logic for the AutoRAG production gate.

## Formula (v3.0)

`Score = 0.25 × Retrieval + 0.35 × Quality + 0.25 × Faithfulness − 0.10 × Latency − 0.05 × Cost`

## Thresholds

- **Production Ready**: `Score ≥ 0.85`.
- **Needs Improvement**: `0.70 ≤ Score < 0.85`.
- **Blocked**: `Score < 0.70` OR `Faithfulness < 0.50`.

## Anti-Patterns

- **Weight Drift**: Modifying formula weights without an ADR.
- **Missing Penalties**: Forgetting to subtract Latency/Cost components.
- **Rounding Errors**: Incorrect precision handling for the final 0.00-1.00 float.
