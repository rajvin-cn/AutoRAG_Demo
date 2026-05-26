# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create RAGAS Evaluation Skill

## Purpose

Implement the secondary diagnostic layer using the RAGAS framework.

## Core Metrics

1. **Context Precision**: Signal-to-noise ratio in retrieved chunks.
2. **Context Recall**: Presence of the answer in the retrieved context.
3. **Answer Relevancy**: Semantic alignment of answer to query.

## Requirements

- **Async Execution**: Must run as a background LangGraph worker task dispatched via Redis.
- **Persistence**: Store raw RAGAS scores in the `evaluations` table (JSONB).

## Anti-Patterns

- **Using RAGAS as Gate**: Blocking deployment based on RAGAS (only Unified Score is a gate).
- **Small Samples**: Running RAGAS on fewer than 50 questions (unreliable signal).
