# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

*File created by Mahesh Kumar, Project Lead.*

## 🚀 v4.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Status**: v4.0 SOT Aligned | **Updated**: 05-Jul-2026 (IST)

---

# Debug LangGraph Skill

## Purpose

Troubleshoot issues in the 9-agent state machine and persistence layer.

## Troubleshooting Steps

1. **State Inspection**: Use `graph.get_state(config)` to verify the payload at the failing node — requires an active in-memory checkpointer for the current process; there is no persistent one to query after the process exits (see next point).
2. **Checkpoint Check**: `PostgresSaver` checkpointing is not yet wired (corrected 03-Aug-2026) — no `checkpoints` table exists in the live database (MEMORY.md L-015/L-020). Use `execution_trace` on the relevant `evaluation_runs` row for post-hoc debugging instead.
3. **Edge Validation**: Confirm the conditional edge logic is receiving the expected `Unified Score` or `failure_type`.
4. **PII Leakage**: Check logs for unmasked PII that should have been stripped at the node boundary.

## Tools

- **LangGraph SDK**: `get_state`, `get_state_history` (in-process/in-memory only today, not backed by a persistent checkpoint store).
- **PostgreSQL**: no `checkpoints` table to query — inspect `evaluation_runs.execution_trace` (JSONB) instead.

## Rule 86 — Debugging Cost & Latency

> When diagnosing unexpected cost or latency, inspect `execution_trace` entries in the checkpoint:
> ```python
> state = graph.get_state(config)
> for entry in state.values["execution_trace"]:
>     print(entry.get("cost_usd"), entry.get("latency_ms"), entry.get("provider"))
> ```
> Cost should only appear in entries where `"node": "llm_service_call"`. If cost appears in agent node entries directly, that node is violating Rule 86 (cost must only be computed in `LLMService`). Check `CostGuardrail` breach events in `audit_log` with `event_type = "cost_limit_exceeded"`.
