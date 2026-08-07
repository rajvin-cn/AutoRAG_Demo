# 📊 AutoRAG Architect — Observability

*File created by Mahesh Kumar, Project Lead.*

**Owner**: Team 6 (DevOps / Platform)
**Stack**: Prometheus + Grafana + MLflow + AWS CloudWatch
**Status**: v4.0 | **Updated**: 30-Jul-2026 (observability restructure — see [ADR-007](../.claude/adr/007-observability-stack.md) and [CLAUDE.md's changelog header](../.claude/CLAUDE.md))

## 📋 Table of Contents

1. [Who Should Read This?](#who-should-read-this)
2. [Overview](#1-overview)
3. [Folder Structure](#2-folder-structure)
4. [Local Development](#3-local-development)
5. [Production Setup (Team 6)](#4-production-setup-team-6)
6. [AI Quality Metrics](#5-ai-quality-metrics)
7. [Key Alert Thresholds](#6-key-alert-thresholds-enforced-by-deployer-agent-auto-rollback)
8. [Incident Runbooks](#7-incident-runbooks)
9. [Metric Inventory](#8-metric-inventory)
10. [Architecture](#9-architecture)

---

## Who Should Read This?

- **DevOps / SRE Engineers** — Setting up monitoring, dashboards, and alerts
- **On-Call Engineers** — Understanding alert thresholds and rollback triggers
- **Backend Engineers** — Understanding what metrics are tracked and how to instrument code
- **New Joiners** — Learning how the system is monitored and debugged

---

## 1. Overview

| Layer         | Tool                        | Purpose                                                       |
| ------------- | ---------------------------- | -------------------------------------------------------------- |
| Metrics       | Prometheus                   | Runtime metrics — FastAPI latency, agent cost/latency/tokens, cache hits/misses, provider failures |
| Dashboards    | Grafana                      | Visualization — System Overview + AIOps (RAGAS/Unified Score) dashboards |
| AI Quality    | Prometheus + Grafana         | Unified Score, Faithfulness, Context Precision, Context Recall, Answer Relevancy, Recall@5 — see [§5](#5-ai-quality-metrics) |
| Experiments   | MLflow                       | Per-variant run tracking (score, cost, latency, hyperparameters) — `app/services/mlflow_service.py` |
| Logs          | AWS CloudWatch (ECS native)  | Structured JSON logs from FastAPI + LangGraph workers          |
| Errors        | AWS CloudWatch (ECS native)  | Error rate, LangGraph node exceptions                          |
| Tracing       | X-Trace-ID propagation       | End-to-end request trace through all 9 agent nodes              |
| Alerts        | Prometheus Alertmanager      | Auto-rollback triggers + on-call paging                        |

> MLflow was added as a first-class local service in the 30-Jul-2026 observability restructure. The backend already had a real, production-grade MLflow client (`app/services/mlflow_service.py`, hardened after a prior incident where a missing local server caused a multi-minute hang) — it had simply never had a local server to talk to until `docker-compose.dev.yml`/`docker-compose.yml`'s new `mlflow` service.

---

## 2. Folder Structure

```
observability/
├── README.md                                      ← this file
├── prometheus/
│   ├── prometheus.local.yml                       ← Mode 2 config (Dockerized backend target)
│   ├── prometheus.dev.yml                         ← Mode 1 config (host.docker.internal:8000 — natively-running backend)
│   └── prometheus.yml.example                     ← ECS production template (fill before deploy)
│   (prometheus.yml itself is gitignored — real ECS config, never committed)
├── grafana/
│   ├── dashboards/
│   │   ├── autorag-overview.json                  ← System Overview dashboard (auto-provisioned)
│   │   └── autorag-aiops.json                      ← 13-panel AIOps dashboard — Unified Score + 5 RAGAS sub-score panels (added 10-Jul-2026, extended 30-Jul-2026)
│   └── provisioning/
│       ├── datasources/
│       │   └── prometheus.yml                     ← Auto-wires Prometheus datasource on boot
│       └── dashboards/
│           └── dashboard-provider.yml              ← Tells Grafana where to load dashboard JSON
├── alerts/
│   └── autorag-alerts.yml                          ← Alert rules (rollback triggers + SLO/AI-quality breaches)
├── runbooks/                                        ← Incident response playbooks (Phase G, added 10-Jul-2026)
│   ├── rollback.md                                  ← ECS Blue/Green rollback procedure
│   ├── high-latency.md                               ← p95 > 3s diagnosis + resolution
│   ├── low-unified-score.md                          ← Unified Score < 0.85 diagnosis
│   ├── cost-breach.md                                ← Cost budget spike response
│   └── pii-incident.md                               ← Unmasked PII containment procedure
└── slo/
    └── slo-definitions.md                          ← SLO targets and burn rate thresholds (mirrors autorag-server/config/production/slo.yaml — the real, loaded-at-startup SoT)
```

> MLflow has no `observability/mlflow/` subfolder — it runs entirely from `docker-compose.dev.yml`/`docker-compose.yml`'s `mlflow` service definition (SQLite backend store, local filesystem artifacts for dev). There is no MLflow-specific config file to version here.

---

## 3. Local Development

Two development modes — see [README.md](../README.md)'s "Choose Your Development Mode" for the full picture. Both standardize the backend on port 8000.

**Mode 1 — Development (recommended default):** frontend and backend run natively; Redis, Prometheus, Grafana, and MLflow run in Docker via `make dev-mode1`.

**Mode 2 — Production Simulation:** everything (frontend, backend, Redis, Prometheus, Grafana, MLflow) runs in Docker via `docker compose up`.

| Service    | Port  | Runtime (Mode 1) | Runtime (Mode 2) |
| ---------- | ----- | ----------------- | ------------------ |
| Frontend   | 3000  | Native             | Docker              |
| Backend    | 8000  | Native             | Docker              |
| Redis      | 6379  | Docker             | Docker              |
| Prometheus | 9090  | Docker             | Docker              |
| Grafana    | 3001  | Docker             | Docker              |
| MLflow     | 5000  | Docker             | Docker              |

Credentials: Grafana is `admin` / `GRAFANA_PASSWORD` (`.env`, defaults to `admin`). Prometheus and MLflow have none locally.

The **AutoRAG System Overview** and **AutoRAG AIOps** dashboards both auto-load on Grafana's first boot — no manual import needed.

### What is monitored locally

| Job              | Target (Mode 1)               | Target (Mode 2)               | Metrics                                     |
| ---------------- | ------------------------------ | ------------------------------ | -------------------------------------------- |
| `autorag-api`    | `host.docker.internal:8000`    | `autorag-server:8000`          | p95 latency, request rate, error rate, agent cost/latency/tokens, AI quality (Unified Score + 5 RAGAS gauges) |
| `autorag-redis`  | *(not scraped — v1 limitation, see `prometheus.dev.yml`)* | `redis-exporter:9121` | Connected clients, memory usage, ops/sec — **not** "queue depth" (Redis here is cache/rate-limiting only, not a task queue; see `alerts/autorag-alerts.yml`'s `RedisQueueDepthHigh` removal note) |
| `prometheus`     | `localhost:9090`               | `localhost:9090`               | Self-monitoring                              |

MLflow has no `/metrics` Prometheus endpoint — it's queried directly via its own UI/REST API (`http://localhost:5000`), not scraped.

---

## 4. Production Setup (Team 6)

```
Mode 2 (local validation)
        │
        ▼
    Terraform (infra/modules/)
        │
        ▼
    ECS Fargate
        │
        ├── Prometheus  ──► scrapes ECS service discovery targets
        ├── Grafana     ──► dashboards, same JSON as local
        └── CloudWatch  ──► logs, ECS-native errors
```

1. Copy `prometheus/prometheus.yml.example` → `prometheus/prometheus.yml`
2. Fill in ECS service discovery endpoints from Terraform outputs
3. Deploy via Terraform (`infra/modules/`) — Prometheus and Grafana run as ECS Fargate services
4. Alert rules in `alerts/autorag-alerts.yml` are loaded automatically by the Prometheus container
5. MLflow in production points at `mlflow_tracking_uri` (`app/core/config.py`) — set via env var/Secrets Manager, not the local SQLite backend store used in dev

> ⚠️ **Never commit `prometheus.yml`** (contains internal ECS IPs). Only `prometheus.local.yml`, `prometheus.dev.yml`, and `prometheus.yml.example` are committed.

---

## 5. AI Quality Metrics

Added 30-Jul-2026. Previously only the aggregate Unified Score reached Prometheus — the 5 RAGAS sub-scores lived only in GraphState (ephemeral), Postgres (`evaluation_runs.ragas_metrics` JSONB), and/or MLflow. Grafana could never answer "is Faithfulness dropping?" on its own. All 6 gauges below are set in `app/graph/nodes/evaluator.py` on every real evaluation run, using bounded-cardinality labels only (`organization_id`, `pipeline_id`, `provider` — deliberately excluding `run_id`/`experiment_id`/`query_id`/`document_id`/`user_id`, which are unbounded and would degrade Prometheus's performance; that data stays in Postgres/MLflow instead, which are built for high-cardinality historical lookups).

| Metric | Prometheus name | Source |
| ------ | ---------------- | ------ |
| Unified Score | `autorag_unified_score` | Evaluator (`compute_unified_score`) |
| Faithfulness | `autorag_faithfulness` | RAGAS |
| Context Precision | `autorag_context_precision` | RAGAS |
| Context Recall | `autorag_context_recall` | RAGAS |
| Answer Relevancy | `autorag_answer_relevancy` | RAGAS |
| Recall@5 | `autorag_recall_at_5` | Retriever (only set when real ground-truth `relevant_ids` exist — never fabricated for diagnostic-mode runs) |

`autorag_org_score_avg` still exists as a deprecated, same-value alias of `autorag_unified_score` for one release so existing dashboards/alerts don't go dark mid-migration — new consumers should use `autorag_unified_score`.

---

## 6. Key Alert Thresholds (enforced by Deployer Agent auto-rollback)

Mirrors `autorag-server/config/production/slo.yaml` (the real, loaded-at-startup SoT for these numbers — see [`docs/AGENT_COST_AND_LATENCY_GUIDE.md`](../.claude/docs/AGENT_COST_AND_LATENCY_GUIDE.md) and Rule 86). Two tiers, not one:

**Platform SLOs** (continuously monitored, drive auto-rollback):

| Metric                      | Warning     | Critical / Rollback Trigger       |
| --------------------------- | ----------- | --------------------------------- |
| p95 query latency           | > 2 000 ms  | > 3 000 ms                        |
| Error rate (5xx)            | > 0.5%      | > 1%                              |
| Unified Score drop (canary window) | > 0.05 | > 0.10 (auto-rollback)         |
| Monthly availability        | —           | < 99.5% (error budget ≈ 3.6h/month) |

**AI Quality Gates** (evaluated per evaluation run):

| Metric               | Warning | Hard Block (non-bypassable) |
| --------------------- | ------- | ---------------------------- |
| Faithfulness           | < 0.75  | **< 0.70** (raised from 0.50, [ADR-011](../.claude/adr/011-frozen-value-governance-update.md), 30-Jul-2026) |
| Unified Score          | < 0.90  | < 0.70 (HITL required); < deployment gate below auto-blocks deploy |
| Retrieval Recall@5     | < 0.85  | *(alert-only — not a rollback trigger)* |
| Adversarial pass rate  | —       | **< 0.999** (raised from 1.0, ADR-011, 30-Jul-2026 — practically unchanged: any fabricated answer on the 10-question benchmark still fails) |

> **Redis queue depth was removed** (R-052/R-050, 24-Jul-2026 release audit) and stays removed: no code in this repository writes to a Redis-backed task queue key. Async work (ingestion, evaluation) dispatches via FastAPI's in-process `BackgroundTasks`, not a queue. Redis here is cache/rate-limiting only — see `alerts/autorag-alerts.yml`'s removal comment for the full history.
>
> **Provider Failure Rate is tracked as an absolute count, not a percentage** (`ProviderFailureSpike`: > 2/hour, `ProviderFailoverHigh`: > 5/hour) — there is currently no "total provider calls" counter in `app/metrics.py` to form a true percentage denominator. Introducing one is a real, scoped follow-up, not done as part of this pass.

---

## 7. Incident Runbooks

Step-by-step response procedures for the alert conditions above, added in Phase G (10-Jul-2026):

| Runbook | When to Use |
|---------|-------------|
| [runbooks/rollback.md](runbooks/rollback.md) | Any critical SLO breach during the 10-minute canary window |
| [runbooks/high-latency.md](runbooks/high-latency.md) | p95 latency > 3s |
| [runbooks/low-unified-score.md](runbooks/low-unified-score.md) | Unified Score < 0.85, HITL queue backing up |
| [runbooks/cost-breach.md](runbooks/cost-breach.md) | Agent cost spike, `CostGuardrail` blocking Improver |
| [runbooks/pii-incident.md](runbooks/pii-incident.md) | Unmasked PII detected — compliance-critical, act immediately |

**Not yet written** (real gap, not silently skipped): `ai-quality-regression.md` (Faithfulness/Recall@5 sustained decline — F-06 Quality Drift already exists as a Diagnoser failure code, but has no dedicated runbook), `mlflow-unavailable.md` (local server down — the client already fails closed fast per the hardened `mlflow_service.py`, but no documented recovery steps exist), `provider-failover.md` (sustained LLM provider degradation walkthrough). Tracked as a follow-up, not fabricated here.

---

## 8. Metric Inventory

Every metric actually defined in `app/metrics.py`, grouped by category (not all are wired to alerts — see §6 for which ones are):

| Category | Metrics |
| -------- | ------- |
| Runtime (HTTP) | `http_request_duration_seconds` (via `prometheus-fastapi-instrumentator`), request/error rate |
| Agent cost & latency (Rule 86) | `autorag_agent_cost_usd_total`, `autorag_agent_latency_ms`, `autorag_agent_tokens_total` |
| Cache | `autorag_cache_hits_total`, `autorag_cache_misses_total`, `autorag_cache_latency_ms` |
| Provider health | `autorag_provider_failures_total`, `autorag_provider_switch_total`, `autorag_provider_rate_limit_total`, `autorag_provider_timeout_total` |
| Organization/tenant | `autorag_org_documents_total`, `autorag_org_queries_total`, `autorag_org_pipelines_total`, `autorag_org_cost_usd_total`, `autorag_adversarial_pass_rate` (org-scoped via its `organization_id` label — corrected 07-Aug-2026, real metric name has no `org_` prefix despite the Python variable being named `ORG_ADVERSARIAL_PASS_RATE`, `app/metrics.py:194-195`) |
| AI Quality (§5) | `autorag_unified_score`, `autorag_faithfulness`, `autorag_context_precision`, `autorag_context_recall`, `autorag_answer_relevancy`, `autorag_recall_at_5` |
| Guardrails (security) | `autorag_guardrail_pii_detections_total`, `autorag_guardrail_injection_blocks_total`, `autorag_guardrail_jailbreak_blocks_total`, `autorag_guardrail_output_blocks_total` |

Infrastructure metrics (CPU, memory, Redis ops/sec, ECS task health) come from `redis-exporter` and ECS/CloudWatch native metrics, not `app/metrics.py` — no separate application code exports these.

---

## 9. Architecture

```
                              FastAPI (autorag-server)
                                       │
                        ┌──────────────┴──────────────┐
                        │                              │
                  /metrics endpoint              Evaluator node
                        │                              │
                        ▼                    ┌──────────┴──────────┐
                  Prometheus                  ▼                     ▼
                        │              Prometheus Gauges        MLflow
                        │           (Unified Score + 5 RAGAS)  (experiment runs)
                        ▼                      │
                  Grafana Dashboards ◄──────────┘

                              ECS (production only)
                                       │
                                       ▼
                              CloudWatch (Logs / Errors / ECS health)
```

---

## 📚 Quick Links to Related Docs

| Need... | Read... | Purpose |
|---------|---------|---------|
| **Project overview** | [../README.md](../README.md) | System architecture, tech stack, quick start, dev-mode table |
| **Backend development** | [../autorag-server/README.md](../autorag-server/README.md) | How to instrument code, logging, metrics |
| **Infrastructure setup** | [../infra/README.md](../infra/README.md) | How Prometheus and Grafana are deployed |
| **Architecture & design** | [../architecture/README.md](../architecture/README.md) | System design, data flow, components |
| **AI Engineering OS** | [../.claude/CLAUDE.md](../.claude/CLAUDE.md) | Governance rules, monitoring requirements |
| **Deployment process** | [../.claude/specs/deployment.md](../.claude/specs/deployment.md) | How observability triggers auto-rollback
