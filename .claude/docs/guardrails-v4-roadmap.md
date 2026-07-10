# AutoRAG Guardrails v4 Roadmap

**Status**: Planned | **V3 Baseline**: 10-Jul-2026 | **Author**: Mahesh Kumar (review session)
**Source**: Guardrail architecture review + codebase audit (10-Jul-2026)

> V3 output-layer stubs fixed in commit `e963fd6` (10-Jul-2026).
> V3 guardrail framework is production-ready. V4 targets enterprise governance, DLP, and policy-as-code.

---

## V3 Completion State (Baseline for V4 Planning)

All 19 guardrail components confirmed REAL and functional in V3 after `e963fd6`:

| Layer | Status |
|-------|--------|
| Input — PII masking (async + sync) | REAL |
| Input — Prompt injection (8+9 patterns) | REAL |
| Input — Jailbreak detection (8 patterns) | REAL |
| Input — Pydantic validators | REAL |
| Retrieval — Poisoning detection | REAL |
| Retrieval — Source validation | REAL |
| Output — Hallucination scorer (RAGASService wired) | REAL — fixed `e963fd6` |
| Output — Citation validator (keyword coverage) | REAL — fixed `e963fd6` |
| Output — Moderation (regex blocklist, 3 categories) | REAL — fixed `e963fd6` |
| Middleware orchestration (3-layer pipeline) | REAL |
| Runtime policy loader (env-var driven) | REAL |
| Unified safety score composite | REAL |
| Cost guardrail | REAL |
| Token guardrail | REAL |
| Adversarial benchmark (10-question) | REAL |
| Evaluator hard gate (faithfulness + adversarial) | REAL |
| Observer auto-rollback | REAL |
| Prometheus counters (4 guardrail metrics) | REAL — added `e963fd6` |

---

## V4 Items — Prioritized

### P1 — RBAC / Policy-Based Authorization

**What**: Role-based access control for pipeline operations and deployment approvals.

**Why V4**: Requires new database tables + Supabase RLS + decorator pattern — ADR-eligible change.

**Scope**:
- New `roles` table (`admin`, `engineer`, `reviewer`, `viewer`)
- New `user_roles` junction table (user → role → org)
- FastAPI dependency `require_role("admin")` decorator
- Supabase RLS policies per role × table
- `/api/v1/pipelines` — engineers only
- `/api/v1/deploy` — admin + reviewer with explicit HITL token
- `/api/v1/configurator` — engineers + admin

**Files**:
- `autorag-server/app/core/auth.py` — new `require_role()` dependency
- `autorag-server/migrations/` — Alembic migration for `roles` + `user_roles` tables
- `autorag-server/app/api/v1/` — add `require_role` to protected routes
- `supabase/migrations/` — RLS policies

**ADR gate**: Yes — touches frozen API contract (CLAUDE.md §11). Architecture Review required before implementation.

**Effort**: 2 engineers, ~5 days

---

### P2 — Data Loss Prevention (DLP) for Outbound Responses

**What**: Scan LLM responses for sensitive data patterns before returning to clients — goes beyond PII masking to detect structured secrets (API keys, tokens, internal IDs, connection strings).

**Why V4**: Current `pii_service.py` masks 8 pattern types at *input*. Output DLP needs additional patterns specific to generated text that may reconstruct or infer sensitive data.

**Scope**:
- New `autorag-server/app/guardrails/output/dlp_scanner.py`
- Pattern families beyond current PII:
  - Internal connection strings (`postgresql://`, `redis://`, `supabase://`)
  - AWS resource ARNs (`arn:aws:...`)
  - Internal hostnames / IP ranges (RFC-1918)
  - Supabase project refs (`[a-z]{20}\.supabase\.co`)
  - Generic high-entropy secrets (entropy threshold)
- Returns `DLPScanResult(clean: bool, redacted_text: str, violations: list[str])`
- Called from `guardrail_pipeline.run_output_guards()` after moderation
- Prometheus counter: `autorag_guardrail_dlp_blocks_total{violation_type}`

**Files**:
- `autorag-server/app/guardrails/output/dlp_scanner.py` — new file
- `autorag-server/app/guardrails/middleware/guardrail_pipeline.py` — wire into `run_output_guards`
- `autorag-server/app/metrics.py` — add `GUARDRAIL_DLP_BLOCKS` counter
- `security/guardrails/policies/pii-policy.md` — extend to cover DLP scope

**ADR gate**: No — purely additive to existing output guardrail layer.

**Effort**: 1 engineer, ~3 days

---

### P3 — Rate Limiting per User / API Key

**What**: Per-user and per-API-key rate limits enforced at the FastAPI middleware layer via Redis.

**Why V4**: Requires a new Redis key family (`ratelimit:{org_id}:{user_id}:{window}`) and FastAPI middleware — touches the frozen API contract on behavior (returns 429 where previously 200).

**Scope**:
- New `autorag-server/app/middleware/rate_limiter.py`
- Limits sourced from env vars:
  - `RATE_LIMIT_QUERIES_PER_MIN` (default: 60)
  - `RATE_LIMIT_INGESTION_PER_HOUR` (default: 10)
  - `RATE_LIMIT_DEPLOY_PER_DAY` (default: 5)
- Sliding window counter in Redis (TTL = window size)
- Returns 429 with `Retry-After` header on breach
- Audit log INSERT on repeated violations (event: `rate_limit_exceeded`)
- Prometheus counter: `autorag_rate_limit_hits_total{endpoint, org_id}`

**Files**:
- `autorag-server/app/middleware/rate_limiter.py` — new file
- `autorag-server/app/main.py` — register middleware
- `autorag-server/app/metrics.py` — add counter

**ADR gate**: No — additive middleware, does not change route logic.

**Effort**: 1 engineer, ~2 days

---

### P4 — Prompt / Version Governance Registry

**What**: Centralized registry tracking which Jinja2 prompt template versions are deployed, who approved them, and when. Makes prompt changes auditable and rollback-safe.

**Why V4**: Currently Jinja2 templates are files on disk with `vX.Y.Z` tags (Rule 50 §3) but no runtime governance — any file change deploys silently. V4 adds a database-backed registry with approval gate.

**Scope**:
- New `prompts` table: `id (uuid v7)`, `agent_name`, `version`, `content_hash`, `approved_by`, `approved_at`, `active`
- `PromptRegistry` service: `get_active(agent_name)`, `promote(version, approver_token)`, `rollback(version)`
- Template loader pulls from registry at startup; falls back to file if registry unavailable
- Alembic migration required
- Integration with HITL approval flow: promoting a prompt requires `approval_token`
- Frontend: `/prompts` page (M-3 in Phase 2 backlog) becomes the UI surface

**Files**:
- `autorag-server/app/services/prompt_registry.py` — new service
- `autorag-server/migrations/` — `prompts` table migration
- `autorag-server/app/api/v1/prompts.py` — REST endpoints (CRUD + promote)
- All agent nodes that load Jinja2 templates — swap `Template(...)` for `prompt_registry.get_active(agent_name)`

**ADR gate**: Yes — new DB table and API endpoints. Architecture Review for schema and contract.

**Effort**: 2 engineers, ~4 days

---

### P5 — Advanced Output Moderation (Semantic Classifier)

**What**: Replace the V3 regex blocklist in `moderation.py` with a fine-tuned semantic classifier (Detoxify or equivalent) for higher recall on toxic/harmful content.

**Why V4**: Adding `detoxify` as a dependency requires ADR justification (Rule 50 §ADR, no new frameworks without justification). The regex approach intentionally left a Phase 2 upgrade hook in the code.

**Scope**:
- Replace `_check_patterns()` in `moderation.py` with `detoxify.predict(text)` call
- Thresholds from env vars: `MODERATION_TOXICITY_THRESHOLD` (default: 0.8)
- Keep `ModerationResult` interface unchanged — only internal implementation changes
- Async-safe: run in `asyncio.to_thread()` (Detoxify is sync)
- Add `detoxify>=0.3.0` to `pyproject.toml`

**Files**:
- `autorag-server/app/guardrails/output/moderation.py` — swap implementation
- `autorag-server/pyproject.toml` — add dependency
- `autorag-server/uv.lock` — regenerate

**ADR gate**: Yes — new ML dependency. ADR or Architecture Review required per Rule 50.

**Effort**: 1 engineer, ~2 days (mostly integration + threshold tuning)

---

### P6 — Model Routing Policies

**What**: Configurable rules restricting which LLM providers can be used for specific workloads or tenants (e.g., "org X may only use Gemini, never KiMi due to data residency").

**Why V4**: Currently provider selection in `llm_service.py` is a global failover chain. Per-org or per-workload restrictions require policy enforcement at the routing layer.

**Scope**:
- New `model_routing_policy.yaml` in `config/` (extends `model_pricing.yaml` pattern)
- `ModelRoutingPolicy` service reads allowed providers per `organization_id` and `workload_type`
- `LLMService.call()` checks policy before provider selection; raises `ProviderPolicyViolation` if blocked
- Prometheus counter: `autorag_provider_policy_blocks_total{org_id, blocked_provider}`

**Files**:
- `autorag-server/config/model_routing_policy.yaml` — new config file
- `autorag-server/app/services/llm_service.py` — add policy check before provider selection
- `autorag-server/app/metrics.py` — add counter

**ADR gate**: No — extends existing `llm_service.py` without touching frozen contracts.

**Effort**: 1 engineer, ~2 days

---

### P7 — Tenant Isolation Guardrails (SaaS-Tier)

**What**: Hard enforcement of organization boundaries across all data access layers, with cross-tenant access attempts logged as security incidents.

**Why V4**: Current `organization_id` scoping is enforced in DB queries (Rule 30) but not at the guardrail layer. V4 adds a runtime boundary check that fires before any data access, not just at query time.

**Scope**:
- New `autorag-server/app/guardrails/input/tenant_validator.py`
- Validates that `organization_id` in the request JWT matches the resource being accessed
- Cross-tenant access attempt → `audit_log` INSERT (`event_type: cross_tenant_access_attempt`) + raise `GuardrailBlockedError`
- Prometheus counter: `autorag_guardrail_tenant_violations_total{org_id}`

**Files**:
- `autorag-server/app/guardrails/input/tenant_validator.py` — new file
- `autorag-server/app/guardrails/middleware/guardrail_pipeline.py` — add to `run_input_guards`

**ADR gate**: No — purely additive to input guardrail layer.

**Effort**: 1 engineer, ~1 day

---

## V4 Implementation Sequence

```
v4.1  DLP Scanner (P2)                — additive, no ADR, ~3 days
v4.2  Rate Limiting (P3)              — additive, no ADR, ~2 days
v4.3  Tenant Validator (P7)           — additive, no ADR, ~1 day
v4.4  Model Routing Policies (P6)     — additive, no ADR, ~2 days
v4.5  RBAC / Authorization (P1)       — ADR REQUIRED before start, ~5 days
v4.6  Prompt Governance (P4)          — ADR REQUIRED before start, ~4 days
v4.7  Advanced Moderation (P5)        — ADR REQUIRED before start, ~2 days
```

Items P1, P4, P5 require Architecture Review gate before implementation begins.
Items P2, P3, P6, P7 are pre-approved — implement without new ADR.

---

## Reference

- V3 guardrail code: `autorag-server/app/guardrails/`
- V3 fix commit: `e963fd6` (10-Jul-2026)
- Guardrail policies: `security/guardrails/policies/`
- V3 vs V4 classification rationale: `.claude/plans/` (guardrail review session, 10-Jul-2026)
- Observability V4 roadmap: `.claude/docs/observability-v4-roadmap.md`
- Rule 70 (security): `.claude/rules/70-security.md`
- AI guardrails governance: `.claude/rules/ai-guardrails.md`
