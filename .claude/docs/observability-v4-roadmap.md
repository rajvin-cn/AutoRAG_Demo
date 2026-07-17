# AutoRAG Observability v4 Roadmap

**Status**: Planned | **Rated**: 9.5/10 current state | **Date**: 09-Jul-2026
**Authored by**: Project Leads (review session)

> Current stack (v3.0) covers metrics, structured logs, X-Trace-ID tracing, MLflow, alerting, SLOs, and Grafana dashboards.
> v4 targets the remaining gaps to reach best-in-class AI observability.

---

## Current Stack Rating

| Area               | v3.0 Rating |
| ------------------ | ----------: |
| Metrics            |       10/10 |
| Logging            |       10/10 |
| Tracing            |        9/10 |
| MLflow             |       10/10 |
| Alerting           |       10/10 |
| SLOs               |       10/10 |
| Dashboards         |       10/10 |
| Profiling          |        6/10 |
| Business Metrics   |        8/10 |
| AI Drift Detection |        8/10 |
| **Overall**        |   **9.5/10** |

---

## v4 Gaps — Prioritized

### Gap 1: Continuous Profiling (HIGH IMPACT)

**Current**: No CPU/memory profiler. Latency captured only via Prometheus histograms.

**Target**: Pyroscope (Grafana-native) or py-spy for continuous profiling.

**What it surfaces**:
- CPU hotspots in LangGraph nodes
- Memory growth across agent executions
- Expensive functions per pipeline run
- Slow node identification (Compressor? Reranker?)

**Implementation notes**:
- `pyroscope-io` Python SDK — attach to FastAPI + LangGraph worker processes
- Tag by `agent_name` and `x_trace_id` to correlate with existing metrics
- Grafana Pyroscope datasource (already in the stack)
- No schema changes needed

**Files to touch**:
- `autorag-server/app/main.py` — add Pyroscope init
- `autorag-server/pyproject.toml` — add `pyroscope-io`
- `observability/grafana/dashboards/` — add profiling panel

---

### Gap 2: Business Metrics (MEDIUM IMPACT)

**Current**: Infrastructure + AI quality metrics only. No per-tenant or per-pipeline business counters.

**Target**: Add Prometheus counters for product-level visibility.

**Metrics to add**:
```
autorag_queries_total{organization_id, pipeline_id}
autorag_active_pipelines{organization_id}
autorag_pipeline_success_rate{pipeline_id}
autorag_cost_per_tenant_usd_total{organization_id}
autorag_cache_savings_usd_total{organization_id}
autorag_hitl_pending_total           # approval queue depth
autorag_user_feedback_ratio{feedback_type}  # thumbs up/down
```

**Implementation notes**:
- Add to `autorag-server/app/metrics.py` (existing pattern)
- Increment in route handlers (not in agent nodes — Rule 10)
- Add `organization_id` label requires scoping (Rule 30 multi-tenant)
- No new packages needed

---

### Gap 3: AI Ops Dashboard (MEDIUM IMPACT)

**Current**: Grafana overview covers infrastructure + AI quality separately.

**Target**: Unified executive KPI dashboard combining SRE + LLMOps + product metrics.

**Panels**:
```
Row 1: Health
  - Platform Health Score (0-100, derived)
  - Current LLM Provider
  - Failover Events (24h)
  - Error Budget Remaining

Row 2: AI Quality
  - Average Unified Score (trend)
  - Average Faithfulness
  - Recall@5
  - Hallucination Rate (adversarial failures)

Row 3: Efficiency
  - Daily Cost (USD)
  - Tokens Today
  - Cache Hit Rate
  - Cost per Query trend

Row 4: Operations
  - Active Pipelines
  - HITL Pending Approvals
  - Active Improvements (retry count)
  - Rollback Count (7d)

Row 5: Failure Intelligence
  - Top Failure Types (F-01..F-05 breakdown)
  - Burn Rate
  - Provider Health (Gemini / KiMi / Gemini-3.5)
```

**Implementation notes**:
- New JSON dashboard file in `observability/grafana/dashboards/autorag-ai-ops.json`
- Reuses existing metric names — no new Prometheus counters needed for most panels
- Health Score = weighted formula: `0.25*availability + 0.25*latency_ok + 0.25*unified_score + 0.15*error_rate_ok + 0.10*cost_ok`

---

### Gap 4: AI Quality Drift Detection (LOWER PRIORITY)

**Current**: Observer watches real-time metrics. No trend/drift tracking across pipeline versions.

**Target**: Detect when embedding quality, retrieval patterns, or hallucination rates drift over time.

**Signals to track**:
- Embedding cosine similarity distribution shift (compare v_n vs v_n-1)
- Retrieval overlap (how much do top-5 results change for same queries)
- Hallucination trend (rolling 7d adversarial pass rate)
- Prompt effectiveness (Unified Score per prompt template version)
- Document freshness (age of top retrieved chunks)

**Implementation notes**:
- Observer Agent (`app/graph/nodes/observer.py`) is the right owner
- Add `drift_signals` dict to GraphState `observer` outputs (requires Architecture Review — frozen contract)
- Alternative: write drift signals to `evaluation_runs` table as JSON metadata (no schema gate)
- Feed signals to Diagnoser via existing `failure_type` classification (F-06 drift would require ADR)

---

### Gap 5: OpenTelemetry (FUTURE — Phase 2+)

**Current**: X-Trace-ID propagation achieves end-to-end correlation. Sufficient for Phase 1.

**Target (post-Phase 1)**: OTel SDK → Grafana Tempo for nested spans + flame graphs.

**What it adds**:
- Nested span hierarchy across ECS tasks
- Dependency maps (API → Redis → Worker → Supabase)
- Cross-service latency breakdown
- Integration with Grafana Explore

**Why defer**: Requires instrumenting all 4 ECS services + Redis + Supabase client.
High migration cost; X-Trace-ID covers 90% of the need. Revisit in Phase 2.

---

## Recommended Implementation Sequence

```
v4.1  Continuous Profiling (Gap 1)      — 1 engineer, ~3 days
v4.2  Business Metrics (Gap 2)          — 1 engineer, ~2 days
v4.3  AI Ops Dashboard (Gap 3)          — 1 engineer, ~2 days
v4.4  AI Drift Detection (Gap 4)        — 2 engineers, ~5 days (needs ADR)
v4.5  OpenTelemetry (Gap 5)             — Phase 2 only
```

---

## Reference

- Current metrics: `autorag-server/app/metrics.py`
- Alert rules: `observability/alerts/autorag-alerts.yml`
- SLO definitions: `observability/slo/slo-definitions.md`
- Existing dashboards: `observability/grafana/dashboards/autorag-overview.json`
- Rule 86 (cost/latency): `.claude/rules/86-cost-latency-monitoring.md`
- Rule 85 (observability): `.claude/rules/85-error-observability.md`
