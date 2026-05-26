# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Debug RAG Failures Skill

## Purpose

Scaffold the Diagnoser Agent's logic for classifying pipeline failures.

## The 5-Part Taxonomy (PRD v3.0)

1. **Retrieval Miss**: No relevant chunks found in the top-K.
2. **Context Overflow**: Relevant chunks truncated by context window.
3. **Hallucination**: Generated answer contradicts retrieved chunks.
4. **Incompleteness**: Answer is factually correct but missing requested details.
5. **Latency Spike**: p95 > 3 seconds.

## Diagnosis Steps

1. Parse `judge_reasoning` from the Evaluator Agent.
2. Compare query embedding vs retrieved chunk similarity.
3. Calculate token density of relevant vs irrelevant text in context.
4. Cross-reference `audit_log` for provider timeouts.

## Anti-Patterns

- **Generic Errors**: Classifying all quality drops as "Low Quality".
- **Silent Failures**: Missing a latency spike because total score is high.
