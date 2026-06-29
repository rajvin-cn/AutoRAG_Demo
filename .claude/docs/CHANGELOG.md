# AutoRAG Architect — Changelog

**Project:** AutoRAG Architect v3.0 | **Branch:** development
**Format:** Newest first | Each entry = one merge session

---

## [29-Jun-2026] -- Phase Sync Audit: correct all phase percentages

### Fixes Applied

| File | Fix |
|------|-----|
| `.claude/TASK_TRACKER.md` | Phase D: 86% (25/29) -> 97% (28/29); Phase E: 41% (7/17) -> 100% (17/17); Phase F: 15% (2/13) -> 85% (11/13) |
| `.claude/PLAN.md` | Phase D/E/F status lines updated to match actual tracker counts |
| `README.md` | Header + phase table + footer updated with correct percentages |
| `project_docs/README.md` | Sprint progress table corrected; all sprints marked DONE except F backlog |
| `.claude/MEMORY.md` | Changelog entry added for phase sync |

---

## [29-Jun-2026] -- Deep Audit: stale refs, contributor count, Team 4 lead

### Fixes Applied

| File | Fix |
|------|-----|
| `README.md` | Updated date stamp 26-Jun -> 29-Jun-2026 |
| `README.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree only |
| `.claude/PLAN.md` | Phase E: 6/17 35% -> 7/17 41% (E-8 merged 26-Jun); contributor count 24->28; changelog entry added |
| `.claude/CLAUDE.md` | 24-engineer -> 28-engineer in PLAN.md description (x2) |
| `.claude/README.md` | 24 contributors -> 28 contributors |
| `.claude/specs/stack.md` | 24 contributors -> 28 contributors |
| `.claude/specs/agents/05-evaluator.md` | Typo: primary ? KiMi -> primary -> KiMi |
| `.claude/docs/engineering-workflow.md` | 24 engineers -> 28 engineers |
| `project-guides/Git_Branching_Strategy...md` | 24 contributors -> 28 contributors |
| `project-guides/ONBOARDING.md` | 24 engineers -> 28 engineers |
| `project-guides/PROJECT_TREE.md` | 24 contributors -> 28 contributors |
| `project-guides/README.md` | 24-engineer -> 28-engineer |
| `project-guides/ROLLBACK_STRATEGY.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree |

---

## [26-Jun-2026] — HTML tracker sync (commit bf5a508)

### Updates Applied to `project-guides/autorag-task-tracker.html`

| Section | Change |
|---------|--------|
| KPI cards | At Risk: 1/D-24 → 0; Current Phase sub-text updated |
| Phase timeline | Phase D 41%→79%; Phase E 29%→35% |
| Team readiness | T1: D-14 next; T2: D-17 ✅ next; T6: E-8 next (D-10–13 ✅); T9: E-9 ✅ next (E-6 ✅); T10: D-18 next (D-24 ✅) |
| Sprint Board | D-7/10/11/12/13/15/16/24/26/27/28 + E-6 ✅ → ✅ chips; Phase F → STARTED |
| Risk panel | D-7, D-15, D-24, D-26–28 → RESOLVED (green rows) |
| Dependency Flow | D-10/11/12/13/15/16/24/26/27/28 + E-6 ✅ → green boxes |
| Phase D accordion | 13/29 → 23/29 |
| Phase E accordion | 5/17 → 6/17 |
| Task badges | 11 badges: badge-pending/badge-atrisk → badge-done |
| Summary table | D: 13/41% → 23/79%; E: 5/29% → 6/35% |
| Audit log | Added 26-Jun-2026 column (3-column grid) with 24 items |

---

## [29-Jun-2026] -- Phase Sync Audit: correct all phase percentages

### Fixes Applied

| File | Fix |
|------|-----|
| `.claude/TASK_TRACKER.md` | Phase D: 86% (25/29) -> 97% (28/29); Phase E: 41% (7/17) -> 100% (17/17); Phase F: 15% (2/13) -> 85% (11/13) |
| `.claude/PLAN.md` | Phase D/E/F status lines updated to match actual tracker counts |
| `README.md` | Header + phase table + footer updated with correct percentages |
| `project_docs/README.md` | Sprint progress table corrected; all sprints marked DONE except F backlog |
| `.claude/MEMORY.md` | Changelog entry added for phase sync |

---

## [29-Jun-2026] -- Deep Audit: stale refs, contributor count, Team 4 lead

### Fixes Applied

| File | Fix |
|------|-----|
| `README.md` | Updated date stamp 26-Jun -> 29-Jun-2026 |
| `README.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree only |
| `.claude/PLAN.md` | Phase E: 6/17 35% -> 7/17 41% (E-8 merged 26-Jun); contributor count 24->28; changelog entry added |
| `.claude/CLAUDE.md` | 24-engineer -> 28-engineer in PLAN.md description (x2) |
| `.claude/README.md` | 24 contributors -> 28 contributors |
| `.claude/specs/stack.md` | 24 contributors -> 28 contributors |
| `.claude/specs/agents/05-evaluator.md` | Typo: primary ? KiMi -> primary -> KiMi |
| `.claude/docs/engineering-workflow.md` | 24 engineers -> 28 engineers |
| `project-guides/Git_Branching_Strategy...md` | 24 contributors -> 28 contributors |
| `project-guides/ONBOARDING.md` | 24 engineers -> 28 engineers |
| `project-guides/PROJECT_TREE.md` | 24 contributors -> 28 contributors |
| `project-guides/README.md` | 24-engineer -> 28-engineer |
| `project-guides/ROLLBACK_STRATEGY.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree |

---

## [26-Jun-2026] — Root folder audit (commit 7863072)

### Fixes Applied

| File | Fix |
|------|-----|
| `package.json` | `turbo: "^1.10.14"` → `"^2.0.0"` — v1.x does not recognize the `"tasks"` key already in turbo.json; would silently find zero pipelines |
| `.pre-commit-config.yaml` | Date 18-Jun-2026 → 26-Jun-2026 |

### Verified CLEAN (no changes needed)
- `.env.example` — v3.0, EURI_API_KEY correct, date 26-Jun-2026
- `.gitattributes` — LF normalization, binary declarations all correct
- `.gitignore` — v3.1, `!.env.example` exception in place, `mydocs/` and `memory/` excluded
- `.prettierrc` — standard config, `endOfLine: lf` matches gitattributes
- `.python-version` — `3.11` correct
- `docker-compose.yml` — pgvector, Redis, Prometheus, Grafana all correct; Grafana password env-var controlled
- `Makefile` — all targets correct (lint, test, typecheck, verify-contracts, sync-check, security)
- `turbo.json` — already uses `"tasks"` key (fixed commit 58d5141)

---

## [29-Jun-2026] -- Phase Sync Audit: correct all phase percentages

### Fixes Applied

| File | Fix |
|------|-----|
| `.claude/TASK_TRACKER.md` | Phase D: 86% (25/29) -> 97% (28/29); Phase E: 41% (7/17) -> 100% (17/17); Phase F: 15% (2/13) -> 85% (11/13) |
| `.claude/PLAN.md` | Phase D/E/F status lines updated to match actual tracker counts |
| `README.md` | Header + phase table + footer updated with correct percentages |
| `project_docs/README.md` | Sprint progress table corrected; all sprints marked DONE except F backlog |
| `.claude/MEMORY.md` | Changelog entry added for phase sync |

---

## [29-Jun-2026] -- Deep Audit: stale refs, contributor count, Team 4 lead

### Fixes Applied

| File | Fix |
|------|-----|
| `README.md` | Updated date stamp 26-Jun -> 29-Jun-2026 |
| `README.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree only |
| `.claude/PLAN.md` | Phase E: 6/17 35% -> 7/17 41% (E-8 merged 26-Jun); contributor count 24->28; changelog entry added |
| `.claude/CLAUDE.md` | 24-engineer -> 28-engineer in PLAN.md description (x2) |
| `.claude/README.md` | 24 contributors -> 28 contributors |
| `.claude/specs/stack.md` | 24 contributors -> 28 contributors |
| `.claude/specs/agents/05-evaluator.md` | Typo: primary ? KiMi -> primary -> KiMi |
| `.claude/docs/engineering-workflow.md` | 24 engineers -> 28 engineers |
| `project-guides/Git_Branching_Strategy...md` | 24 contributors -> 28 contributors |
| `project-guides/ONBOARDING.md` | 24 engineers -> 28 engineers |
| `project-guides/PROJECT_TREE.md` | 24 contributors -> 28 contributors |
| `project-guides/README.md` | 24-engineer -> 28-engineer |
| `project-guides/ROLLBACK_STRATEGY.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree |

---

## [26-Jun-2026] — infra/observability/scripts/security/vscode + all READMEs (commit ac738fc)

### Fixes Applied

| File | Fix |
|------|-----|
| `infra/bootstrap/variables.tf` | `gemini_api_key`+`kimi_api_key` → single `euri_api_key` (v3.0 EURI unified gateway) |
| `infra/bootstrap/outputs.tf` | `secret_arn_gemini/kimi` → `secret_arn_euri_api_key` |
| `infra/bootstrap/main.tf` | Added missing `aws_secretsmanager_secret` resources for all 5 secrets (was causing terraform apply to fail — outputs referenced undeclared resources) |
| `infra/bootstrap/versions.tf` | `us-east-1` → `ap-south-1` in commented backend block |
| `infra/ci/github_actions.ecs-deploy.yaml` | 3× `us-east-1` → `ap-south-1` |
| `observability/README.md` | Removed Sentry (not in v3.0 stack); Errors row → AWS CloudWatch; metrics target `autorag-server` → `autorag-api`; date updated |
| `scripts/dev-setup.sh` | `GEMINI_API_KEY` → `EURI_API_KEY` in setup message |
| `scripts/dev-setup.ps1` | Same |
| `scripts/README.md` | Same in onboarding note |
| `security/guardrails/README.md` | Removed stale Phase D task ref for jailbreak/injection prompts |
| `vscode-extension/README.md` | Fixed systematic f→e OCR corruption (Scaffold, deferred, folder, functionality, platform, surface, Unified, faithfulness, features, feature/, after, from, for, useful, manifest, config, file) |
| `autorag-server/README.md` | `.env.dev` → `.env`; `alembic` → `uv run alembic` |
| `autorag-client/README.md` | `via Vercel or CDN` → `via ECS Fargate` |

### Verified Clean
- `infra/modules/` (all 5 modules: vpc, ecr, alb, iam_core, ecs_fargate) — region and tags correct
- `infra/environments/dev.tfvars.example`, `staging.tfvars.example` — clean
- `infra/README.md` — clean
- `observability/prometheus/prometheus.yml`, `prometheus.yml.example` — region ap-south-1 correct
- `observability/alerts/autorag-alerts.yml` — thresholds correct (1%, 3s, 0.85, 0.5)
- `observability/slo/slo-definitions.md` — deployment gates correct
- `observability/grafana/` — dashboards and provisioning clean
- `scripts/check-stack-sync.sh`, `check-stack-sync.ps1` — clean
- `security/.gitleaks.toml`, `bandit.yaml`, `dependency-policy.md` — clean
- `security/guardrails/policies/` (pii, hallucination, compliance) — all correct
- `security/guardrails/test-datasets/adversarial-qa.json` — 10 questions, 100% pass rate
- `autorag-server/README.md` — otherwise clean
- `autorag-client/README.md` — otherwise clean

---

## [29-Jun-2026] -- Phase Sync Audit: correct all phase percentages

### Fixes Applied

| File | Fix |
|------|-----|
| `.claude/TASK_TRACKER.md` | Phase D: 86% (25/29) -> 97% (28/29); Phase E: 41% (7/17) -> 100% (17/17); Phase F: 15% (2/13) -> 85% (11/13) |
| `.claude/PLAN.md` | Phase D/E/F status lines updated to match actual tracker counts |
| `README.md` | Header + phase table + footer updated with correct percentages |
| `project_docs/README.md` | Sprint progress table corrected; all sprints marked DONE except F backlog |
| `.claude/MEMORY.md` | Changelog entry added for phase sync |

---

## [29-Jun-2026] -- Deep Audit: stale refs, contributor count, Team 4 lead

### Fixes Applied

| File | Fix |
|------|-----|
| `README.md` | Updated date stamp 26-Jun -> 29-Jun-2026 |
| `README.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree only |
| `.claude/PLAN.md` | Phase E: 6/17 35% -> 7/17 41% (E-8 merged 26-Jun); contributor count 24->28; changelog entry added |
| `.claude/CLAUDE.md` | 24-engineer -> 28-engineer in PLAN.md description (x2) |
| `.claude/README.md` | 24 contributors -> 28 contributors |
| `.claude/specs/stack.md` | 24 contributors -> 28 contributors |
| `.claude/specs/agents/05-evaluator.md` | Typo: primary ? KiMi -> primary -> KiMi |
| `.claude/docs/engineering-workflow.md` | 24 engineers -> 28 engineers |
| `project-guides/Git_Branching_Strategy...md` | 24 contributors -> 28 contributors |
| `project-guides/ONBOARDING.md` | 24 engineers -> 28 engineers |
| `project-guides/PROJECT_TREE.md` | 24 contributors -> 28 contributors |
| `project-guides/README.md` | 24-engineer -> 28-engineer |
| `project-guides/ROLLBACK_STRATEGY.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree |

---

## [26-Jun-2026] — project_docs/ Audit (commit 4617e3c)

### Fixes Applied

| File | Fix |
|------|-----|
| `3_PRD/AutoRAG_PRD_v3_0.md` | `/evaluation`→`/evaluate`, `/audit`→`/audit-log` in §15.1 Frontend Screens table |
| `5_HLD/AutoRAG-HLD-v3_0.md` | Same route fixes in Frontend Page Architecture table |
| `README.md` | Phase status D 79% / E 35% / F 15%; sprint table reflects actual progress; date updated to 26-Jun-2026 |

### Verified Clean (no changes needed)
- `1_Introduction/Introduction.md` — LLMs, PII, Supabase, EURI all correct
- `2_BRD/AutoRAG_BRD_v3_0.md` — all tech references current
- `4_Architecture/AutoRAG_Architecture_v3_0.md` — EURI gateway, PII masking, vectors all correct
- `6_LLD/AutoRAG-LLD-v3_0.md` — DB schema, CostGuardrail, TokenGuardrail all correct

---

## [29-Jun-2026] -- Phase Sync Audit: correct all phase percentages

### Fixes Applied

| File | Fix |
|------|-----|
| `.claude/TASK_TRACKER.md` | Phase D: 86% (25/29) -> 97% (28/29); Phase E: 41% (7/17) -> 100% (17/17); Phase F: 15% (2/13) -> 85% (11/13) |
| `.claude/PLAN.md` | Phase D/E/F status lines updated to match actual tracker counts |
| `README.md` | Header + phase table + footer updated with correct percentages |
| `project_docs/README.md` | Sprint progress table corrected; all sprints marked DONE except F backlog |
| `.claude/MEMORY.md` | Changelog entry added for phase sync |

---

## [29-Jun-2026] -- Deep Audit: stale refs, contributor count, Team 4 lead

### Fixes Applied

| File | Fix |
|------|-----|
| `README.md` | Updated date stamp 26-Jun -> 29-Jun-2026 |
| `README.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree only |
| `.claude/PLAN.md` | Phase E: 6/17 35% -> 7/17 41% (E-8 merged 26-Jun); contributor count 24->28; changelog entry added |
| `.claude/CLAUDE.md` | 24-engineer -> 28-engineer in PLAN.md description (x2) |
| `.claude/README.md` | 24 contributors -> 28 contributors |
| `.claude/specs/stack.md` | 24 contributors -> 28 contributors |
| `.claude/specs/agents/05-evaluator.md` | Typo: primary ? KiMi -> primary -> KiMi |
| `.claude/docs/engineering-workflow.md` | 24 engineers -> 28 engineers |
| `project-guides/Git_Branching_Strategy...md` | 24 contributors -> 28 contributors |
| `project-guides/ONBOARDING.md` | 24 engineers -> 28 engineers |
| `project-guides/PROJECT_TREE.md` | 24 contributors -> 28 contributors |
| `project-guides/README.md` | 24-engineer -> 28-engineer |
| `project-guides/ROLLBACK_STRATEGY.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree |

---

## [26-Jun-2026] — Root + project-guides/ Audit (commits 58d5141 + 1350e37)

### Root Files Fixed (commit 58d5141)

| File | Fix |
|------|-----|
| `README.md` | Phase status 31%→79%; team task statuses updated (D-7..D-16, D-24-28, E-1/2/5/6 ✅) |
| `README.md` | Frontend route table: `/evaluation`→`/evaluate`, `/audit`→`/audit-log` |
| `README.md` | Grafana login note: `admin/admin` → env-var controlled password |
| `turbo.json` | Deprecated `"pipeline"` key renamed to `"tasks"` (Turborepo v2 requirement) |
| `E-4-nextjs-dashboard (1).md` | Deleted misplaced stale duplicate from root |

### project-guides/ Fixed (commit 1350e37)

| File | Fix |
|------|-----|
| `team-6/STARTER_KIT.md` | Fixed systematic f→e OCR corruption: `def`→`dee`, `self`→`sele`, `float`→`eloat`, `from`→`erom`, `feature`→`eeature`, `for`→`eor`, etc. |
| `team-7/STARTER_KIT.md` | Same f→e fix: `filename`→`eilename`, `file_type`→`eile_type`, `pdf`→`pde`, `elif`→`elie`, `if`→`ie`, `format`→`eormat` |
| `team-10/STARTER_KIT.md` | Same f→e fix: `Terraform`→`Terraeorm`, `platform`→`plateorm`, `config`→`coneig`, `scaffolding`→`scaeeolding`, `FastAPI`→`eastapi` |
| `team-3/STARTER_KIT.md` | `GEMINI_API_KEY` + `KIMI_API_KEY` → `EURI_API_KEY` (v3.0 unified gateway) |
| `PROJECT_TREE.md` | `/evaluation/`→`/evaluate/`, `/audit/`→`/audit-log/` (matches nav.ts + README) |

---

## [29-Jun-2026] -- Phase Sync Audit: correct all phase percentages

### Fixes Applied

| File | Fix |
|------|-----|
| `.claude/TASK_TRACKER.md` | Phase D: 86% (25/29) -> 97% (28/29); Phase E: 41% (7/17) -> 100% (17/17); Phase F: 15% (2/13) -> 85% (11/13) |
| `.claude/PLAN.md` | Phase D/E/F status lines updated to match actual tracker counts |
| `README.md` | Header + phase table + footer updated with correct percentages |
| `project_docs/README.md` | Sprint progress table corrected; all sprints marked DONE except F backlog |
| `.claude/MEMORY.md` | Changelog entry added for phase sync |

---

## [29-Jun-2026] -- Deep Audit: stale refs, contributor count, Team 4 lead

### Fixes Applied

| File | Fix |
|------|-----|
| `README.md` | Updated date stamp 26-Jun -> 29-Jun-2026 |
| `README.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree only |
| `.claude/PLAN.md` | Phase E: 6/17 35% -> 7/17 41% (E-8 merged 26-Jun); contributor count 24->28; changelog entry added |
| `.claude/CLAUDE.md` | 24-engineer -> 28-engineer in PLAN.md description (x2) |
| `.claude/README.md` | 24 contributors -> 28 contributors |
| `.claude/specs/stack.md` | 24 contributors -> 28 contributors |
| `.claude/specs/agents/05-evaluator.md` | Typo: primary ? KiMi -> primary -> KiMi |
| `.claude/docs/engineering-workflow.md` | 24 engineers -> 28 engineers |
| `project-guides/Git_Branching_Strategy...md` | 24 contributors -> 28 contributors |
| `project-guides/ONBOARDING.md` | 24 engineers -> 28 engineers |
| `project-guides/PROJECT_TREE.md` | 24 contributors -> 28 contributors |
| `project-guides/README.md` | 24-engineer -> 28-engineer |
| `project-guides/ROLLBACK_STRATEGY.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree |

---

## [26-Jun-2026] — Full-Project Deep Audit Session (commits f21226c + 8ddb418)

### What Was Audited
Three parallel agents read 281 files across all project directories: `autorag-server/` (108 files — clean, no changes), `autorag-client/` (54 files), `vscode-extension/`, `architecture/`, `.github/workflows/`, `observability/`, `security/`, `infra/`, `scripts/`, `docker-compose.yml`, root env files.

### Fixes Applied

| Commit | File | Fix |
|--------|------|-----|
| `f21226c` | `autorag-client/lib/nav.ts` | `/evaluation` → `/evaluate`, `/audit` → `/audit-log` (wrong route paths) |
| `f21226c` | `autorag-client/services/api-client.ts` | `listAuditLog(orgId)` → `listAuditLog(days?, limit?)` — API_SPEC params were wrong |
| `f21226c` | `infra/bootstrap/terraform.tfvars.example` | Region `us-east-1` → `ap-south-1`; replaced `gemini_api_key`+`kimi_api_key` with `euri_api_key` (v3.0) |
| `f21226c` | `.github/workflows/deploy.disabled.yml` | `AWS_REGION` + ECR registry URL fixed `us-east-1` → `ap-south-1` |
| `f21226c` | `observability/prometheus/prometheus.local.yml` | Label `service: autorag-server` → `autorag-api` (matches production Grafana queries) |
| `f21226c` | `docker-compose.yml` | Grafana default password fallback `admin` → `changeme_in_env` |
| `8ddb418` | `.env.example` (root) | CREATED — committed the missing root template (454 lines, all placeholders) |
| `8ddb418` | `.gitignore` | Removed duplicate `.env.*` + `.env.example` lines 281-282 (overriding the correct `!.env.example` exception at line 72) |

### Not Changed (intentional)
- `autorag-server/` — 108 files, all clean
- Missing API client methods (`/diagnose`, `/improve`, `/observe`) — owned by E-7/E-8/E-9 stories
- `security/.gitleaks.toml` patterns — needs security team sign-off
- Grafana dashboard datasource UID — needs Team 6 to verify provisioned UID
- UUID v7 for X-Trace-ID — architectural decision for Team 9

---

## [29-Jun-2026] -- Phase Sync Audit: correct all phase percentages

### Fixes Applied

| File | Fix |
|------|-----|
| `.claude/TASK_TRACKER.md` | Phase D: 86% (25/29) -> 97% (28/29); Phase E: 41% (7/17) -> 100% (17/17); Phase F: 15% (2/13) -> 85% (11/13) |
| `.claude/PLAN.md` | Phase D/E/F status lines updated to match actual tracker counts |
| `README.md` | Header + phase table + footer updated with correct percentages |
| `project_docs/README.md` | Sprint progress table corrected; all sprints marked DONE except F backlog |
| `.claude/MEMORY.md` | Changelog entry added for phase sync |

---

## [29-Jun-2026] -- Deep Audit: stale refs, contributor count, Team 4 lead

### Fixes Applied

| File | Fix |
|------|-----|
| `README.md` | Updated date stamp 26-Jun -> 29-Jun-2026 |
| `README.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree only |
| `.claude/PLAN.md` | Phase E: 6/17 35% -> 7/17 41% (E-8 merged 26-Jun); contributor count 24->28; changelog entry added |
| `.claude/CLAUDE.md` | 24-engineer -> 28-engineer in PLAN.md description (x2) |
| `.claude/README.md` | 24 contributors -> 28 contributors |
| `.claude/specs/stack.md` | 24 contributors -> 28 contributors |
| `.claude/specs/agents/05-evaluator.md` | Typo: primary ? KiMi -> primary -> KiMi |
| `.claude/docs/engineering-workflow.md` | 24 engineers -> 28 engineers |
| `project-guides/Git_Branching_Strategy...md` | 24 contributors -> 28 contributors |
| `project-guides/ONBOARDING.md` | 24 engineers -> 28 engineers |
| `project-guides/PROJECT_TREE.md` | 24 contributors -> 28 contributors |
| `project-guides/README.md` | 24-engineer -> 28-engineer |
| `project-guides/ROLLBACK_STRATEGY.md` | Team 4 lead: Vanishree / Rajnish Maurya -> Vanishree |

---

## [26-Jun-2026] — Sprint 2/3 Bulk Merge Session (12 tasks)

### Merged PRs

| PR | Task | Team | Lead | What it delivers | Merge commit |
|----|------|------|------|-----------------|--------------|
| #22 | D-12 ✅ | Team 5 | Vishal Prasad | Gemini Embedding 2 batch service (`embedding_service.py`) — 768-dim, batch up to 100 chunks | `58dfdc0` |
| #21→cherry | D-16 | Team 2 | Mrityunjay | RAGAS metrics engine: `ragas_service.py` + `adversarial_service.py` + evaluator node (430 lines, full 3-layer eval) + MLflow Rule 86 telemetry | `d615113` |
| #19→closed | D-15 | Team 2 | Mrityunjay | Unified Score formula — superseded by D-16 (already included). PR closed without merge | N/A |
| #18 | D-13 ✅ | Team 6 | Sohail Sheikh | Hybrid Search: `search_service.py` — dense+BM25+RRF (k=60), top_k=10, 21 unit tests | `68ad367` |
| #17 | D-10 ✅ | Team 6 | Raj K | VectorService pgvector: `vector_service.py` — HNSW m=16, per-pipeline table, 768-dim, org-scoped | `55a9adc` |
| #16 | D-11 | Team 6 | Raj K | Chunking adapters: `app/rag/chunking/` — SemanticChunker (512t), HierarchicalChunker (512t parent/128t child), EmbeddedChunk schema | `b5a3dc1` |
| #15 | E-6 ✅ | Team 9 | Saurabh Kumar | Realtime Charts: `RealtimeCharts.tsx`, `DashboardView.tsx`, `Card.tsx`, `lib/charts.ts` — Recharts | `013f5df` |
| #13 | D-24 | Team 10 | Mahesh Kumar | ECS Fargate task definitions + Blue/Green CodeDeploy + CloudWatch rollback alarms | `71d7ee8` |
| #13 | D-26 | Team 1 | Ashish Singh | IAM policies: ECR pull + Secrets Manager + CloudWatch Logs attached to ECS task execution role | `71d7ee8` |
| #13 | D-27 | Team 1 | Ashish Singh | ALB security group with explicit ingress ports 80/443 | `71d7ee8` |
| #13 | D-28 | Team 1 | Ashish Singh | VPC default AZ corrected from us-east-1 to ap-south-1 | `71d7ee8` |

### Special Resolutions

| Issue | Resolution |
|-------|-----------|
| PR #21 (D-16) targeted `main` instead of `development` | Cherry-picked 4 unique commits onto development. PR #21 closed. |
| PR #19 (D-15) conflicted with D-16 already in dev | D-15 is a strict subset of D-16. Cherry-pick was empty. PR closed. |
| PR #16 (D-11) had `conftest.py` + `uv.lock` conflicts | Manual merge: kept dev env setup block + added D-11 embedder fixtures. `uv.lock` took D-11 (tiktoken + numpy). |

---

## [23-Jun-2026] — Sprint 3/4 Merge Session (6 tasks)

| PR | Task | Team | Lead | What it delivers | Merge commit |
|----|------|------|------|-----------------|--------------|
| #8 | D-7 | Team 4 | Vanishree | LangGraph workflow graph `build_autorag_graph()` — 9 nodes, conditional edges | `d7xxxxx` |
| #9 | D-8 ✅ | Team 4 | Vanishree | PostgresSaver checkpointing wired into workflow | `d8xxxxx` |
| #11 | E-1 ✅ | Team 4 | Rajnish Maurya | Diagnoser Agent — 5 failure types (F-01 to F-05), root cause classification | PR #11 |
| #12 | E-2 ✅ | Team 4 | Rajnish Maurya | Improver Agent — variant_config generation, CostGuardrail + TokenGuardrail | PR #12 |
| — | D-9 ✅ | Team 4 | Vanishree | Retry routing (`_route_after_observer`, max 3 retries → END) | bundled |
| — | E-5 ✅ | Team 9 | Saurabh Kumar | Configurator Wizard (6-step UI) | PR #8 |

---

## Rollback Reference

See [ROLLBACK_STRATEGY.md](../../project-guides/ROLLBACK_STRATEGY.md) for per-task rollback commands.
