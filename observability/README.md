# AutoRAG Architect — Observability

**Owner**: Team 6 (DevOps / Platform)
**Stack**: Prometheus + Grafana + Sentry + AWS CloudWatch
**Status**: v3.0 Scaffold | **Updated**: 26-May-2026

---

## Overview

This folder centralizes all observability configuration for AutoRAG Architect in production.

| Layer          | Tool                          | Purpose                                              |
| -------------- | ----------------------------- | ---------------------------------------------------- |
| Metrics        | Prometheus → Grafana          | FastAPI latency, LangGraph node throughput, Redis depth |
| Errors         | Sentry (frontend + backend)   | Error rate, stack traces (PII scrubber in before_send) |
| Logs           | AWS CloudWatch (ECS native)   | Structured JSON logs from FastAPI + LangGraph workers |
| Tracing        | X-Trace-ID propagation        | End-to-end request trace through all 9 agent nodes   |
| Alerts         | Prometheus Alertmanager       | Auto-rollback triggers + on-call paging               |

---

## Folder Structure

```
observability/
├── README.md                        ← this file
├── prometheus/
│   └── prometheus.yml.example       ← scrape config template (fill before deploy)
├── grafana/
│   └── dashboards/                  ← JSON dashboard exports (import via Grafana UI)
├── alerts/
│   └── autorag-alerts.yml           ← alert rules for rollback triggers + SLO breaches
└── slo/
    └── slo-definitions.md           ← SLO targets and burn rate thresholds
```

---

## Key Alert Thresholds (also enforced by Deployer Agent)

| Metric                        | Warning         | Critical / Rollback Trigger |
| ----------------------------- | --------------- | --------------------------- |
| p95 query latency             | > 2000ms        | > 3000ms                    |
| Error rate (5xx)              | > 0.5%          | > 1%                        |
| Unified Score drop            | > 0.05          | > 0.10 (auto-rollback)      |
| Redis queue depth             | > 500 tasks     | > 1000 tasks                |
| LangGraph node failure rate   | > 2%            | > 5%                        |

---

## Setup (Team 6)

1. Copy `prometheus/prometheus.yml.example` → `prometheus/prometheus.yml`
2. Fill in ECS service discovery endpoints (from Terraform outputs)
3. Import Grafana dashboards from `grafana/dashboards/`
4. Deploy alert rules in `alerts/autorag-alerts.yml` to Alertmanager
5. Connect Sentry DSN via AWS Secrets Manager (`SENTRY_DSN` key)

> Prometheus and Grafana run as ECS Fargate services. Configuration managed via Terraform in `infra/modules/`.
