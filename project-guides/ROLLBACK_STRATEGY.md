# Rollback Strategy — AutoRAG Architect

**Branch:** development → staging → main
**Updated:** 26-Jun-2026 | **Authority:** Mahesh Kumar / Bhavesh Patel

---

## How to Rollback a Merged PR (development branch)

```bash
# Revert a single merge commit
git revert <merge-commit-sha> --no-edit
git push origin development

# Revert multiple commits (oldest first to avoid conflicts)
git revert <sha-3> --no-edit
git revert <sha-2> --no-edit
git revert <sha-1> --no-edit
git push origin development
```

> `git revert` does NOT delete history — it adds a "undo" commit. This is safe on shared branches. Never use `git reset --hard` on development.

---

## Per-Task Quick Reference

| Date | Task | PR | Team | Merge Commit | Rollback Command |
|------|------|----|------|-------------|-----------------|
| 26-Jun-2026 | D-12 ✅ (Gemini Embeddings) | #22 | Team 5 | `58dfdc0` | `git revert 58dfdc0 --no-edit` |
| 26-Jun-2026 | D-16 (RAGAS Metrics) | #21→cherry | Team 2 | `d615113` | `git revert d615113 --no-edit` |
| 26-Jun-2026 | D-13 ✅ (Hybrid Search) | #18 | Team 6 | `68ad367` | `git revert 68ad367 --no-edit` |
| 26-Jun-2026 | D-10 ✅ (VectorService) | #17 | Team 6 | `55a9adc` | `git revert 55a9adc --no-edit` |
| 26-Jun-2026 | D-11 (Chunking Adapters) | #16 | Team 6 | `b5a3dc1` | `git revert b5a3dc1 --no-edit` |
| 26-Jun-2026 | E-6 ✅ (Realtime Charts) | #15 | Team 9 | `013f5df` | `git revert 013f5df --no-edit` |
| 26-Jun-2026 | D-24/26/27/28 (Infra) | #13 | Team 1+10 | `71d7ee8` | `git revert 71d7ee8 --no-edit` |
| 23-Jun-2026 | D-7 (LangGraph graph) | #8 | Team 4 | see git log | `git revert <sha> --no-edit` |
| 23-Jun-2026 | D-8 ✅ (Checkpointing) | #9 | Team 4 | see git log | `git revert <sha> --no-edit` |
| 23-Jun-2026 | E-1 ✅ (Diagnoser Agent) | #11 | Team 4 | see git log | `git revert <sha> --no-edit` |
| 23-Jun-2026 | E-2 ✅ (Improver Agent) | #12 | Team 4 | see git log | `git revert <sha> --no-edit` |
| 23-Jun-2026 | E-5 ✅ (Configurator Wizard) | #8 | Team 9 | see git log | `git revert <sha> --no-edit` |

> For 23-Jun-2026 SHAs: `git log --oneline development | grep -E "D-7|D-8 ✅|E-1 ✅|E-2 ✅|E-5"`

---

## Per-Team Rollback Guide

### Team 1 — Infrastructure / Terraform (Ashish Singh)

**Files owned:** `infra/modules/`, `infra/environments/`, `observability/`

```bash
# Rollback D-26/D-27/D-28 (IAM policies, ALB SG, VPC AZ)
git revert 71d7ee8 --no-edit
git push origin development

# WARNING: This also reverts D-24 (ECS task defs). If you only want IAM/ALB/VPC:
# Find individual commit SHAs within the PR:
git log 71d7ee8 --oneline
# Then revert only the specific commit
```

### Team 2 — Evaluation / RAGAS (Mrityunjay)

**Files owned:** `autorag-server/app/services/evaluation_service.py`, `autorag-server/app/services/ragas_service.py`, `autorag-server/app/services/adversarial_service.py`

```bash
# Rollback D-16 (RAGAS metrics — cherry-picked 4 commits)
git revert d615113 --no-edit
git push origin development

# D-15 was closed without merge (superseded by D-16) — nothing to revert
# If D-17 ✅ causes issues in future:
# git revert <D-17 sha> --no-edit
```

### Team 4 — LangGraph Orchestration (Vanishree)

**Files owned:** `autorag-server/app/core/workflow.py`, `autorag-server/app/core/state.py`, `autorag-server/app/graph/nodes/`

```bash
# Find the merge SHAs for D-7, D-8 ✅, D-9 ✅, E-1 ✅, E-2 ✅
git log --oneline development | head -30

# Rollback E-2 ✅ (Improver) without touching E-1 ✅ (Diagnoser):
git revert <E-2 sha> --no-edit

# Rollback entire LangGraph stack (careful — removes all orchestration):
git revert <E-2> --no-edit
git revert <E-1> --no-edit
git revert <D-9> --no-edit
git revert <D-8> --no-edit
git revert <D-7> --no-edit
git push origin development
```

### Team 5 — Ingestion / Embeddings (Vishal Prasad)

**Files owned:** `autorag-server/app/services/embedding_service.py`, `autorag-server/app/services/ingestion_service.py`

```bash
# Rollback D-12 ✅ (Gemini Embedding 2 batch service)
git revert 58dfdc0 --no-edit
git push origin development
```

### Team 6 — pgvector / Hybrid Search (Sohail Sheikh)

**Files owned:** `autorag-server/app/services/vector_service.py`, `autorag-server/app/services/search_service.py`, `autorag-server/app/rag/chunking/`

```bash
# Rollback all three (they depend on each other — revert in reverse order):
git revert 68ad367 --no-edit  # D-13 ✅ hybrid search (revert first — depends on D-10 ✅, D-11)
git revert b5a3dc1 --no-edit  # D-11 chunking adapters
git revert 55a9adc --no-edit  # D-10 ✅ vector service (revert last)
git push origin development

# Rollback only D-13 ✅ (keep D-10 ✅ and D-11):
git revert 68ad367 --no-edit
git push origin development
```

### Team 9 — Frontend / Charts (Saurabh Kumar)

**Files owned:** `autorag-client/components/`, `autorag-client/features/`, `autorag-client/app/`

```bash
# Rollback E-6 ✅ (Realtime Charts)
git revert 013f5df --no-edit
git push origin development

# Rollback E-5 ✅ (Configurator Wizard — 23-Jun):
git revert <E-5 sha> --no-edit
git push origin development
```

### Team 10 — FastAPI / Deploy Gate (Mahesh Kumar)

**Files owned:** `autorag-server/app/api/`, `autorag-server/app/services/deploy_service.py`

```bash
# D-24 was bundled in PR #13 — same commit as Team 1 infra:
git revert 71d7ee8 --no-edit  # Reverts D-24 AND D-26/D-27/D-28
# Coordinate with Team 1 before reverting this one
```

---

## Emergency Rollback — ECS Production

Auto-rollback triggers (from `observability/alerts/`):
- `error_rate > 1%` within 10-minute canary window
- `p95 latency > 3s`
- `Unified Score drop > 0.10` from baseline

### Manual ECS Rollback Steps

```bash
# 1. Find the previous stable task definition revision
aws ecs list-task-definitions \
  --family-prefix autorag-api \
  --status ACTIVE \
  --sort DESC \
  --region ap-south-1

# 2. Roll back to previous revision
aws ecs update-service \
  --cluster autorag-production \
  --service autorag-api \
  --task-definition autorag-api:<PREVIOUS_REVISION> \
  --region ap-south-1

# 3. Verify rollback
aws ecs describe-services \
  --cluster autorag-production \
  --services autorag-api \
  --region ap-south-1 \
  | jq '.services[0].taskDefinition'
```

### ECS Rollback Checklist

- [ ] Check Grafana dashboard for the triggering metric
- [ ] Identify the deployment that caused the regression (check CloudWatch)
- [ ] Run `aws ecs update-service` with previous task definition SHA
- [ ] Monitor Grafana for 10 minutes after rollback
- [ ] Write to `audit_log` (event: `deployment_rollback`) with reason
- [ ] Notify team via WhatsApp/SendGrid (Mahesh + Bhavesh)
- [ ] File a post-mortem in `.claude/docs/CHANGELOG.md`

---

## Reference

- Full deployment spec: [.claude/specs/deployment.md](../.claude/specs/deployment.md)
- PR history and merge SHAs: [.claude/docs/CHANGELOG.md](../.claude/docs/CHANGELOG.md)
- Deployment policies: [.claude/rules/deployment-policies.md](../.claude/rules/deployment-policies.md)
- Unified Score gate: `>= 0.85` for auto-deploy; `0.70–0.84` requires HITL
