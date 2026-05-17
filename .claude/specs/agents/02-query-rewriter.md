# Agent 2: Query Rewriter

**Status**: Spec | **Phase**: P6 | **Team**: Team 3

---

## Responsibility

Rewrite vague, ambiguous, or poorly structured user queries into precise, retrieval-optimized queries before they reach the Builder and retrieval pipeline. Improves Recall@5 without changing user intent.

---

## Input Schema

```python
class QueryRewriterInput(BaseModel):
    pipeline_id: UUID
    organization_id: UUID
    original_query: str          # raw user query (PII-masked upstream)
    rewrite_mode: Literal["expand", "decompose", "clarify"] = "expand"
    x_trace_id: str
```

---

## Output Schema

```python
class QueryRewriterOutput(BaseModel):
    pipeline_id: UUID
    organization_id: UUID
    original_query: str
    rewritten_query: str         # optimized query for retrieval
    rewrite_mode: str
    llm_provider_used: str       # "claude" | "gpt-4o" | "ollama"
    duration_ms: float
    x_trace_id: str
```

---

## Failure Modes

| Failure                  | Classification | Retry Policy                                                      |
| ------------------------ | -------------- | ----------------------------------------------------------------- |
| Claude API timeout       | Transient      | Graph edge → GPT-4o fallback                                      |
| GPT-4o timeout           | Transient      | Graph edge → Local Ollama fallback                                |
| Ollama unavailable       | Hard block     | Halt; emit `agent.health_degraded`                                |
| Rewritten query is empty | Validation     | Return `original_query` unchanged; log warning                    |
| PII detected in query    | Hard block     | Presidio mask must run upstream — Rewriter refuses unmasked input |

---

## Retry Policy

LLM failover modeled as explicit graph edges: `claude_node` → `gpt4o_node` → `ollama_node`. No inline fallback inside a single node function.

---

## Telemetry Emitted

| Event                  | When                 | Fields                                                           |
| ---------------------- | -------------------- | ---------------------------------------------------------------- |
| Structured log (INFO)  | Rewrite complete     | `rewrite_mode`, `llm_provider_used`, `duration_ms`, `x_trace_id` |
| Structured log (WARN)  | Fallback activated   | `failed_provider`, `fallback_provider`, `x_trace_id`             |
| Structured log (ERROR) | All providers failed | `error_type`, `x_trace_id`                                       |

---

## Dependencies

- Anthropic Claude API (primary)
- OpenAI GPT-4o (fallback)
- Local Ollama (last resort)
- Presidio masking must be applied to `original_query` before this node receives it
