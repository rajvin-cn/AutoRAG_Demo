# Agent 6: Observer

**Status**: Spec | **Phase**: P10-4 | **Team**: Team 10

---

## Responsibility

Continuously monitor production pipeline health: retrieval quality drift, p95 latency, LLM cost per query, and error rates. When thresholds are breached, emit the appropriate webhook event and trigger the Diagnoser agent.

---

## Input Schema

```python
class ObserverInput(BaseModel):
    pipeline_id: UUID
    organization_id: UUID
    observation_window_minutes: int = 60  # rolling window to analyze
    x_trace_id: str
```

---

## Output Schema

```python
class ObserverOutput(BaseModel):
    pipeline_id: UUID
    organization_id: UUID
    health_status: Literal["healthy", "degraded", "critical"]
    metrics_snapshot: MetricsSnapshot
    alerts_fired: list[str]      # list of threshold names that breached
    trigger_diagnoser: bool
    x_trace_id: str

class MetricsSnapshot(BaseModel):
    unified_score_p50: float
    unified_score_trend: float   # delta vs. previous window (negative = regression)
    latency_p95_ms: float
    error_rate_pct: float
    cost_per_query_usd: float
    recall_at_5: float
    observation_window_minutes: int
    evaluated_at: datetime
```

---

## Thresholds That Trigger Alerts

| Metric                | Threshold                          | Alert                                                       |
| --------------------- | ---------------------------------- | ----------------------------------------------------------- |
| `unified_score_trend` | Drop `> 0.10` vs. previous window  | `agent.health_degraded` webhook                             |
| `latency_p95_ms`      | `> 3000ms`                         | `agent.health_degraded` webhook                             |
| `error_rate_pct`      | `> 1%`                             | `agent.health_degraded` webhook + ECS auto-rollback trigger |
| `cost_per_query_usd`  | Exceeds configured ceiling         | `cost.threshold_exceeded` webhook                           |
| `recall_at_5`         | `< 0.80` (below production target) | `agent.health_degraded` webhook                             |

---

## Failure Modes

| Failure                        | Classification | Retry Policy                                 |
| ------------------------------ | -------------- | -------------------------------------------- |
| CloudWatch metrics unavailable | Transient      | Retry once; log warning if still unavailable |
| MLflow metrics unavailable     | Transient      | Degrade gracefully — use CloudWatch only     |
| Threshold config missing       | Hard block     | Halt Observer; emit `agent.health_degraded`  |

---

## Telemetry Emitted

| Event                             | When                       | Fields                                                      |
| --------------------------------- | -------------------------- | ----------------------------------------------------------- |
| `agent.health_degraded` webhook   | Any threshold breach       | `pipeline_id`, `metric`, `value`, `threshold`, `x_trace_id` |
| `cost.threshold_exceeded` webhook | Cost ceiling breach        | `pipeline_id`, `cost_usd`, `ceiling_usd`, `x_trace_id`      |
| Structured log (INFO)             | Observation cycle complete | `health_status`, `metrics_snapshot`, `x_trace_id`           |
| CloudWatch metric                 | Every cycle                | `unified_score_p50`, `latency_p95`, `error_rate`            |

---

## Dependencies

- AWS CloudWatch (primary metrics source)
- MLflow (score history)
- PostgreSQL `evaluations` table (score trend calculation)
- Webhook dispatcher (for outbound events)
- Diagnoser agent (triggered when `trigger_diagnoser = True`)
