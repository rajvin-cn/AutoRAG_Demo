# ADR-001: LangGraph for Agent Orchestration

**Status**: Accepted | **Date**: 17-May-2026
**Deciders**: Mahesh Kumar, Bhavesh Patel

## Decision

Use LangGraph as the deterministic state machine orchestrator for all 9 agents instead of raw Celery task chains.

## Rationale

- LangGraph provides an explicit, typed DAG with named nodes and conditional edges — making the agent flow auditable and testable rather than implicit
- Built-in `PostgresSaver` checkpointing allows resume-from-failure on any node without restarting the full pipeline
- Streaming support enables real-time progress updates to the Next.js dashboard without custom polling infrastructure
- Retry logic is modeled as explicit graph transitions, preventing the inconsistent states caused by implicit Celery retries

## Consequences

- All agent nodes must be stateless `async def` functions — state lives in `GraphState` (Pydantic model) only
- New agents must be added as graph nodes with explicit edges; no implicit next-step logic inside node code
- Adds LangGraph as a mandatory dependency; Celery is retained only for background task queuing (not orchestration)

## See Also

- [rules/60-agents.md](../rules/60-agents.md) — enforcement details
- [specs/stack.md](../specs/stack.md) — orchestration layer spec
