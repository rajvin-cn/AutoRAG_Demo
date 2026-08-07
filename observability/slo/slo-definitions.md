# AutoRAG Architect — SLO Definitions

*File created by Mahesh Kumar, Project Lead.*

**Owner**: Team 6 (DevOps / Platform)
**Updated**: 02-Aug-2026 — re-synced against `autorag-server/config/production/slo.yaml` (ADR-011, 30-Jul-2026 threshold changes)

---

## Service Level Objectives

| SLO                          | Target    | Measurement Window | Rollback Trigger |
| ---------------------------- | --------- | ------------------ | ---------------- |
| p95 query response latency   | < 3000ms  | 5-minute rolling   | ✅ Yes           |
| API error rate (5xx)         | < 1%      | 5-minute rolling   | ✅ Yes           |
| Unified Score (production)   | >= 0.85   | Per pipeline run   | ✅ Yes (drop > 0.10) |
| Faithfulness (per eval)      | >= 0.70 (raised from 0.5, ADR-011) | Per eval run | ✅ Hard block |
| Pipeline build time          | < 10 min (raised from 5 min, 30-Jul-2026) | Per 1,000 docs | ❌ Alert only |
| Retrieval Recall@5           | >= 0.80 (lowered from 0.85, 30-Jul-2026) | Per eval run | ❌ Alert only |
| Adversarial pass rate        | >= 99.9% (0.999 threshold, raised from 1.0, ADR-011 -- practically unchanged: any fabricated answer on the 10-question benchmark still fails) | Per eval run | ✅ Hard block |

---

## Burn Rate Thresholds

A 1-hour burn rate of **14.4×** means the monthly SLO will be exhausted in 2 days. Alert immediately.

| Window    | Burn Rate | Severity | Action              |
| --------- | --------- | -------- | ------------------- |
| 5 min     | > 14.4×   | Critical | Page + auto-rollback |
| 30 min    | > 6×      | Warning  | Notify Team 6       |
| 6 hours   | > 1×      | Info     | Log to audit trail  |

---

## Error Budget

- Monthly availability target: **99.5%**
- Monthly error budget: **3.6 hours**
- Burn rate tracking resets on the 1st of each month
