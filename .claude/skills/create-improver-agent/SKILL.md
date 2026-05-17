# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create Improver Agent Skill

## Purpose

Build the agent that generates optimized pipeline variants based on diagnosis.

## Requirements

- **Variant Limit**: Generate exactly 3 variants per loop iteration.
- **Parameter Focus**: Adjust `chunk_size`, `top_k`, and `temperature` first.
- **Cost Guardrail**: Variant cost must not exceed the current pipeline's cost by `> 20%`.

## Anti-Patterns

- **Random Mutation**: Changing parameters without reading the `remediation_hint` from the Diagnoser.
- **Prompt Bloat**: Making prompt templates excessively long to fix a retrieval issue.
