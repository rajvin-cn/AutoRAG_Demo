# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create RAG Evaluator Skill

## Purpose

Build the Evaluator Agent node responsible for the 3-layer quality gate.

## Requirements

- **Parallelization**: Must run all 3 evaluation layers (Unified, RAGAS, Adversarial) in parallel using `asyncio.gather`.
- **Reasoning**: Mandatory `judge_reasoning` field for every score to feed the Diagnoser.
- **Reproducibility**: Use fixed temperature (0) and specific model versions.

## Required Components

1. **Layer 1**: Unified Score (`0.25R + 0.35Q + 0.25F - 0.10L - 0.05C`).
2. **Layer 2**: RAGAS component metrics (Context Precision, Recall).
3. **Layer 3**: Adversarial Q&A (10 unanswerable questions).

## Anti-Patterns

- **Bypassing Hallucination**: Allowing a deploy when Adversarial Pass is False.
- **Serial Execution**: Running evaluation layers sequentially (violates 8-minute SLO).
- **Hardcoded Haiku**: Using low-fidelity models for the primary Quality/Faithfulness judge.
