# Agent Interface Specifications

Each file in this directory is the authoritative interface contract for one LangGraph agent.

| File                                                 | Agent              | Phase      | Team             |
| ---------------------------------------------------- | ------------------ | ---------- | ---------------- |
| [01-ingestion.md](01-ingestion.md)                   | Ingestion          | P3-5, P3-6 | Team 5 + Team 7  |
| [02-query-rewriter.md](02-query-rewriter.md)         | Query Rewriter     | P6         | Team 3           |
| [03-builder.md](03-builder.md)                       | Builder            | P4-3       | Team 5           |
| [04-context-compressor.md](04-context-compressor.md) | Context Compressor | P4-5, P6   | Team 8           |
| [05-evaluator.md](05-evaluator.md)                   | Evaluator          | P5         | Team 2           |
| [06-observer.md](06-observer.md)                     | Observer           | P10-4      | Team 10          |
| [07-diagnoser.md](07-diagnoser.md)                   | Diagnoser          | P8-1       | Team 4           |
| [08-improver.md](08-improver.md)                     | Improver           | P8-2       | Team 4 + Team 3  |
| [09-deployer.md](09-deployer.md)                     | Deployer           | P10-2      | Team 1 + Team 10 |

## Spec Structure (per agent)

Each file contains:

- **Responsibility** — what the agent does and what it does NOT do
- **Input Schema** — Pydantic model with all fields and types
- **Output Schema** — Pydantic model with all return fields
- **Failure Modes** — every known failure, classification, and retry policy
- **Retry Policy** — explicit graph edge strategy (no inline loops)
- **Telemetry Emitted** — every webhook, log, and MLflow metric the agent produces
- **Dependencies** — external services and other agents this agent requires

## Rules for Implementation

1. Input and output Pydantic models in these specs are the authoritative contract — implement exactly
2. All retries are explicit LangGraph graph edges — no `try/except` retry loops inside node functions
3. `x_trace_id` is mandatory on every input and output — propagate without modification
4. `organization_id` is mandatory — scopes all Supabase PostgreSQL and Vector table operations
5. No agent reads from or writes to another agent's Supabase Vector table
6. PII must be masked (Custom PII Detection & Masking Functions) before reaching any agent's input

> Full orchestration: [CLAUDE.md §1 9-Agent Loop](../../CLAUDE.md) | LangGraph state: [specs/agents/ + P6 tasks in TASKS.md](../../TASKS.md)
