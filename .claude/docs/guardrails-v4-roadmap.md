# AutoRAG Guardrails v4 Roadmap

**Status**: Planned | **V3 Baseline**: 10-Jul-2026 | **Author**: Project Leads (review sessions)
**Source**: Guardrail architecture reviews (Session 1 + Session 2) + codebase audit (10-Jul-2026)

> V3 output-layer stubs fixed in commit `e963fd6` (10-Jul-2026).
> V3 guardrail framework is production-ready. V4 targets enterprise governance, DLP, and policy-as-code.
> Session 2 review compared AutoRAG to Microsoft AI Gateway, NVIDIA NeMo, Anthropic Constitutional AI.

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
| Runtime policy loader (env-var driven — static thresholds only) | REAL |
| Unified safety score composite | REAL |
| Cost guardrail | REAL |
| Token guardrail | REAL |
| Adversarial benchmark (10-question) | REAL |
| Evaluator hard gate (faithfulness + adversarial) | REAL |
| Observer auto-rollback | REAL |
| Prometheus counters (4 guardrail metrics) | REAL — added `e963fd6` |
| Human Approval API | PARTIAL — `approve.py` route exists; HITL graph node raises `NotImplementedError` |

**V3 gaps confirmed by codebase exploration:**
- `runtime_policy_loader.py` = static threshold loading ONLY; no dynamic rule evaluation
- `GraphState` = plain `TypedDict(total=False)`; no runtime field-mutation guards
- `workflow.py` = no inter-node permission gates or state ownership enforcement
- `/api/v1/query` response = `{answer, citations, latency_ms}`; no guardrail metadata
- `guardrail_pipeline.py` = called per-use-case by routes; not a mandatory FastAPI middleware

---

## Cross-Reference: 15 Review Items → V4 P-Numbers

| # | Review Item | V3 Status | V4 Item |
|---|-------------|-----------|---------|
| 1 | Identity & Access Guardrails (RBAC/ABAC) | MISSING | P1 (extended) |
| 2 | Data Loss Prevention (DLP) | MISSING | P2 (extended) |
| 3 | Prompt Governance | MISSING | P4 (extended) |
| 4 | Model Governance | PARTIAL | P6 (extended) |
| 5 | Policy Engine (OPA-style) | PARTIAL* | P8 (new) |
| 6 | Compliance Guardrails (GDPR/HIPAA/SOC2) | MISSING | P9 (new) |
| 7 | Agent-to-Agent Guardrails | MISSING | P10 (new) |
| 8 | GraphState Guardrails | MISSING | P11 (new) |
| 9 | Runtime Policy Engine | PARTIAL* | P8 + P12 (new) |
| 10 | AI Risk Scoring | PARTIAL* | P13 (new) |
| 11 | Trust Score | PARTIAL* | P13 (merged — additive metadata) |
| 12 | Multi-Tenant Isolation | PARTIAL | P7 (extended) |
| 13 | Human Governance (dual-approval, expiry) | PARTIAL | P14 (new) |
| 14 | AI Firewall (mandatory middleware) | PARTIAL* | P15 (new) |
| 15 | Explainability Guardrails | PARTIAL* | P16 (new) |
| — | Rate Limiting per user/API key | MISSING | P3 (existing) |
| — | Advanced Moderation (Detoxify) | MISSING | P5 (existing) |

*PARTIAL: a related component exists but the specific capability is missing (see V3 gaps above).

---

## V4 Items — Prioritized

---

### P1 — RBAC + ABAC Authorization

**What**: Role-based access control (RBAC) for pipeline operations and deployment approvals, extended with Attribute-Based Access Control (ABAC) for per-pipeline and per-dataset sensitivity dimensions.

**Why V4**: Requires new database tables + Supabase RLS + decorator pattern — ADR-eligible change.

**Scope**:
- New `roles` table (`admin`, `engineer`, `reviewer`, `viewer`)
- New `user_roles` junction table (user → role → org)
- FastAPI dependency `require_role("admin")` decorator
- Supabase RLS policies per role × table
- ABAC attributes: `pipeline_sensitivity` (`public`, `internal`, `confidential`), `tenant_plan` (`free`, `enterprise`)
- Policy: `confidential` pipelines require `reviewer` or above; `admin` required to delete
- `/api/v1/pipelines` — engineers only; `/api/v1/deploy` — admin + reviewer; `/api/v1/configurator` — engineers + admin

**Files**:
- `autorag-server/app/core/auth.py` — `require_role()` + `require_attribute()` dependencies
- `autorag-server/migrations/` — `roles`, `user_roles`, `pipeline_attributes` tables
- `autorag-server/app/api/v1/` — add decorators to protected routes
- `supabase/migrations/` — RLS policies

**ADR gate**: Yes — touches frozen API contract. Architecture Review required.

**Effort**: 2 engineers, ~6 days

---

### P2 — Data Loss Prevention (DLP) for Outbound Responses

**What**: Scan LLM responses for sensitive data patterns before returning to clients — goes beyond PII masking to detect structured secrets, credit card numbers, and "confidential document" markers.

**Why V4**: Current `pii_service.py` masks 8 pattern types at *input*. Output DLP needs additional patterns specific to generated text that may reconstruct or infer sensitive data.

**Scope**:
- New `autorag-server/app/guardrails/output/dlp_scanner.py`
- Pattern families beyond current PII:
  - Internal connection strings (`postgresql://`, `redis://`, `supabase://`)
  - AWS resource ARNs (`arn:aws:...`)
  - Internal hostnames / IP ranges (RFC-1918)
  - Supabase project refs (`[a-z]{20}\.supabase\.co`)
  - Generic high-entropy secrets (entropy threshold > 4.5 bits/char over 20+ chars)
  - Credit card numbers (Luhn algorithm validation, not regex alone)
  - API keys beyond the 8 patterns in `pii_service.py` (GitHub tokens, Stripe keys, Twilio SIDs)
  - Document-level DLP: if chunk metadata `classification: confidential`, block verbatim quote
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

**Why V4**: Requires a new Redis key family and FastAPI middleware — changes API behavior (returns 429 where previously 200).

**Scope**:
- New `autorag-server/app/middleware/rate_limiter.py`
- Limits from env vars: `RATE_LIMIT_QUERIES_PER_MIN` (60), `RATE_LIMIT_INGESTION_PER_HOUR` (10), `RATE_LIMIT_DEPLOY_PER_DAY` (5)
- Sliding window counter in Redis (TTL = window size)
- Returns 429 with `Retry-After` header
- Audit log INSERT on repeated violations (`rate_limit_exceeded`)
- Prometheus counter: `autorag_rate_limit_hits_total{endpoint, org_id}`

**Files**:
- `autorag-server/app/middleware/rate_limiter.py` — new file
- `autorag-server/app/main.py` — register middleware

**ADR gate**: No — additive middleware.

**Effort**: 1 engineer, ~2 days

---

### P4 — Prompt / Version Governance Registry

**What**: Centralized registry tracking which Jinja2 prompt template versions are deployed, with diff-based promotion approval and rollback.

**Why V4**: Jinja2 templates are files on disk with `vX.Y.Z` tags (Rule 50 §3) but no runtime governance — any file change deploys silently.

**Scope**:
- New `prompts` table: `id (uuid v7)`, `agent_name`, `version`, `content_hash`, `approved_by`, `approved_at`, `active`, `diff_from_previous`
- `PromptRegistry` service: `get_active(agent_name)`, `promote(version, approver_token)`, `rollback(version)`, `diff(v1, v2)` — unified diff of template text
- Template loader pulls from registry at startup; falls back to file if registry unavailable
- Promotion requires `approval_token` from HITL flow; shows diff before approval UI
- Frontend: `/prompts` page (M-3 Phase 2 backlog)

**Files**:
- `autorag-server/app/services/prompt_registry.py` — new service
- `autorag-server/migrations/` — `prompts` table
- `autorag-server/app/api/v1/prompts.py` — CRUD + promote + diff endpoints
- Agent node prompt loaders — swap `Template(...)` for `prompt_registry.get_active(agent_name)`

**ADR gate**: Yes — new DB table and API endpoints. Architecture Review required.

**Effort**: 2 engineers, ~4 days

---

### P5 — Advanced Output Moderation (Semantic Classifier)

**What**: Replace V3 regex blocklist in `moderation.py` with Detoxify semantic classifier for higher recall.

**Why V4**: `detoxify` is a new ML dependency requiring ADR justification. The regex approach left a Phase 2 upgrade hook.

**Scope**:
- Replace `_check_patterns()` with `detoxify.predict(text)` call
- `MODERATION_TOXICITY_THRESHOLD` from env var (default: 0.8)
- `ModerationResult` interface unchanged
- Async-safe: `asyncio.to_thread()` (Detoxify is sync)

**Files**:
- `autorag-server/app/guardrails/output/moderation.py` — swap implementation
- `autorag-server/pyproject.toml` — add `detoxify>=0.3.0`

**ADR gate**: Yes — new ML dependency per Rule 50.

**Effort**: 1 engineer, ~2 days

---

### P6 — Model Governance (Routing + Registry + Cards)

**What**: Configurable per-org/workload provider routing, extended with an Approved Model Registry (which models are permitted), Model Risk Levels, and Model Cards for governance records.

**Why V4**: Current provider selection is a global failover chain in `llm_service.py`. Enterprise governance requires model-level approval workflows and documentation.

**Scope**:
- `config/model_routing_policy.yaml` — allowed providers per `organization_id` and `workload_type`
- `config/model_registry.yaml` — approved models, risk levels (`low/medium/high`), compliance tags
- `ModelRoutingPolicy` service checks policy before provider selection
- `ModelCard` dataclass: model name, version, risk level, compliance certifications, approved date, approved by
- Risk Level policy: `high` risk models require `reviewer` approval before first use per org
- Model Version History: record which model version served each pipeline run (extend `execution_trace`)
- Prometheus counter: `autorag_provider_policy_blocks_total{org_id, blocked_provider}`

**Files**:
- `autorag-server/config/model_routing_policy.yaml` — routing config
- `autorag-server/config/model_registry.yaml` — new governance config
- `autorag-server/app/services/llm_service.py` — add policy + registry check
- `autorag-server/app/services/model_governance.py` — new ModelCard + registry service

**ADR gate**: No for routing; No for registry (YAML config); Yes for Model Risk Level approval flow (new API endpoint).

**Effort**: 1 engineer, ~3 days

---

### P7 — Tenant Isolation Guardrails (SaaS-Tier)

**What**: Runtime enforcement of organization boundaries — cross-tenant access logged as security incident — extended with prompt isolation and per-org secret path enforcement.

**Why V4**: `organization_id` scoping enforced at DB query level (Rule 30) but not at the guardrail layer.

**Scope**:
- New `autorag-server/app/guardrails/input/tenant_validator.py`
- JWT `organization_id` vs resource `organization_id` check before data access
- Cross-tenant attempt → `audit_log` INSERT (`cross_tenant_access_attempt`) + `GuardrailBlockedError`
- Prompt isolation: Jinja2 template loader enforces that org-A cannot reference org-B prompt versions
- Secret isolation: AWS Secrets Manager path prefix `/{env}/{org_id}/` enforced; cross-org path access blocked
- Audit isolation: `/api/v1/audit-logs` query scoped to `organization_id` at guardrail layer, not only SQL
- Prometheus counter: `autorag_guardrail_tenant_violations_total{org_id}`

**Files**:
- `autorag-server/app/guardrails/input/tenant_validator.py` — new file
- `autorag-server/app/guardrails/middleware/guardrail_pipeline.py` — add to `run_input_guards`
- `autorag-server/app/services/secrets_service.py` — enforce org-scoped path prefix

**ADR gate**: No — purely additive to input guardrail layer.

**Effort**: 1 engineer, ~2 days

---

### P8 — Policy Engine (Rule-Based Dynamic Decisions)

**What**: A runtime policy evaluation engine that enables declarative, configurable guardrail rules — replacing hardcoded thresholds with evaluatable conditions such as: `IF cost > $0.05 THEN switch_to_cheaper_model`, `IF latency > 2s THEN skip_reranker`, `IF country == "EU" THEN require_gdpr_logging`.

**Why V4**: `runtime_policy_loader.py` is env-var static threshold loading ONLY. No dynamic rule evaluation exists in V3. Implementing a policy engine is a significant new execution surface that requires Architecture Review.

**Scope**:
- New `autorag-server/config/policies/` folder with YAML policy files per domain
- `autorag-server/app/services/policy_engine.py` — policy evaluator that reads YAML rules and evaluates them against a `PolicyContext` (cost, latency, org_id, country, model, score)
- Phase 1: custom YAML DSL (`condition: "cost_usd > 0.05"`, `action: "switch_provider: gemini-3.5"`)
- Phase 2 (post-ADR approval): OPA/Cedar integration if custom DSL proves insufficient
- Policies evaluated at: (a) pre-LLM-call in `llm_service.py`, (b) post-retrieval in `builder` node, (c) post-evaluation in `_route_after_evaluator`
- Adaptive routing: policies can dynamically set `state.preferred_provider`, `state.skip_reranker`

**Files**:
- `autorag-server/app/services/policy_engine.py` — new evaluator
- `autorag-server/config/policies/cost.yaml`, `latency.yaml`, `compliance.yaml` — new policy files
- `autorag-server/app/services/llm_service.py` — call policy engine before provider selection
- `autorag-server/app/core/workflow.py` — thread policy context through routing functions

**ADR gate**: Yes — new execution engine touching multiple pipeline stages. Architecture Review required.

**Effort**: 2 engineers, ~5 days

---

### P9 — Compliance Guardrails (GDPR / HIPAA / SOC2)

**What**: Compliance-mode flags, data-residency routing, HIPAA-enhanced audit trails, and a compliance dashboard.

**Why V4**: PII masking exists but there are no compliance-mode controls, no jurisdiction-aware routing, no HIPAA-required minimum audit field set, and no SOC2 access review workflows.

**Scope**:
- `COMPLIANCE_MODE` env var: `"none"` / `"gdpr"` / `"hipaa"` / `"soc2"`
- GDPR mode: data residency → route LLM calls to EU region providers only; add `data_residency: "eu"` to audit events; right-to-erasure endpoint (`DELETE /api/v1/org/{id}/data`)
- HIPAA mode: extend `audit_log` with 5 additional required fields (`phi_accessed`, `access_purpose`, `minimum_necessary`, `user_title`, `covered_entity`); reject any pipeline processing PHI without `phi_consent_token`
- SOC2 mode: access review events (quarterly `access_review_required` audit events per user); 90-day credential rotation reminder
- New `compliance_events` table (separate from `audit_log` for regulatory retention differentiation)
- Compliance dashboard: per-regulation event counts, data residency violations, access reviews pending

**Files**:
- `autorag-server/app/services/compliance_service.py` — new service
- `autorag-server/migrations/` — `compliance_events` table
- `autorag-server/app/api/v1/compliance.py` — new endpoints
- `autorag-server/app/config.py` — `COMPLIANCE_MODE` validation at startup

**ADR gate**: Yes — new table schema + new API endpoints + potential frozen audit contract changes.

**Effort**: 2 engineers, ~5 days

---

### P10 — Agent-to-Agent Guardrails

**What**: Pre- and post-node wrapper decorators that enforce state ownership (each node only writes its designated fields), validate required upstream outputs exist before a node runs, and log inter-agent state transitions.

**Why V4**: `workflow.py` has 4 routing functions but zero cross-node permission gates. State passes freely — any node can overwrite any field at runtime including read-only API boundary fields (`run_id`, `x_trace_id`, `organization_id`).

**Scope**:
- New `autorag-server/app/graph/node_guard.py` — `@node_guard(reads=[...], writes=[...])` decorator
- Decorator: on entry, checks required `reads` fields are populated in state; on exit, checks node only modified `writes` fields (compares prev vs next state dict keys)
- Violation → append `guardrail_blocked=True` to state + log ERROR; does NOT raise (preserve graph continuity)
- Ownership registry defined in `app/graph/ownership.py` (mirrors the ownership table in `docs/GRAPH_STATE.md`)
- Applied to all 9 agent nodes in `app/graph/nodes/`

**Files**:
- `autorag-server/app/graph/node_guard.py` — new decorator
- `autorag-server/app/graph/ownership.py` — field ownership registry
- `autorag-server/app/graph/nodes/*.py` — add `@node_guard(...)` to all 9 nodes

**ADR gate**: No — decorator wrapper does not change GraphState schema (frozen contract safe).

**Effort**: 1 engineer, ~3 days

---

### P11 — GraphState Runtime Validators

**What**: A `validate_state_transition(prev_state, next_state)` function that enforces immutability of API boundary fields, detects circular updates, and checks cross-field consistency before each node transition is committed.

**Why V4**: `GraphState` is a plain `TypedDict(total=False)`. `initial_state()` enforces defaults at construction time only. Any node can overwrite `run_id`, `x_trace_id`, or `organization_id` at runtime — the frozen-contract governance rule exists only as documentation.

**Scope**:
- New `autorag-server/app/core/state_validator.py`
- `validate_state_transition(prev, next)` checks:
  - Immutable fields (`run_id`, `x_trace_id`, `organization_id`, `graph_state_version`) are unchanged
  - `retry_count` never exceeds `max_retries`
  - `approval_required=True` cannot coexist with `deploy_status="deployed"` (consistency gate)
  - `guardrail_blocked=True` → `deploy_status` must not be `"deployed"` or `"promoting"`
  - No field deletions (Rule 3 of graph-state-governance.md)
- Called from `workflow.py` in a `validate_node_output` wrapper around each node execution

**Files**:
- `autorag-server/app/core/state_validator.py` — new validator
- `autorag-server/app/core/workflow.py` — wrap node calls with validator

**ADR gate**: No — validator sits outside GraphState schema; does not add fields.

**Effort**: 1 engineer, ~2 days

---

### P12 — Adaptive Runtime Routing

**What**: Cost- and latency-driven intra-request decisions that dynamically adjust pipeline behavior based on live metrics — a lighter-weight complement to P8's declarative policy engine.

**Why V4**: V3 routing functions (`_route_after_evaluator`, `_route_after_observer`) are score-based only. No cost-triggered model downgrade, no latency-triggered reranker skip, no dynamic context window reduction.

**Scope**:
- Extend `autorag-server/app/core/workflow.py` routing functions with metric-aware branches:
  - `_route_pre_llm()`: if `execution_trace[-1].cost_usd > MAX_QUERY_COST_USD * 0.8` → set `state.preferred_provider = "gemini-3.5"` (cheaper fallback)
  - `_route_pre_retrieval()`: if previous node latency `> 1.5s` → set `state.skip_reranker = True`
  - `_route_after_compressor()`: if `total_tokens > MAX_CONTEXT_TOKENS * 0.9` → trigger second compression pass
- These are extensions to existing edge functions, not new nodes
- All decisions logged in `execution_trace` with `routing_reason` field

**Files**:
- `autorag-server/app/core/workflow.py` — extend routing functions
- `autorag-server/app/core/state.py` — add `preferred_provider: str | None`, `skip_reranker: bool` if not already present (check first)

**ADR gate**: No for routing logic extensions; check if `preferred_provider`/`skip_reranker` fields exist in GraphState first — if new fields needed, ADR required.

**Effort**: 1 engineer, ~2 days

---

### P13 — AI Risk Scoring (Multi-Dimensional Per-Request)

**What**: Each production query receives a multi-dimensional risk score: Security Risk, Compliance Risk, Hallucination Risk, Privacy Risk, Prompt Risk — plus an Overall Risk Level (`low/medium/high/critical`) that feeds downstream routing and audit decisions.

**Why V4**: V3 `unified_safety_score.py` computes a binary gate, not a risk classification. `/api/v1/score/{run_id}` returns `deployment_gate_reason` for evaluation runs only. No per-request risk scoring exists on the production query path.

**Includes**: Trust Score (Answer Trust, Citation Trust, Source Trust, Model Trust) as sub-dimensions of the Hallucination Risk and Compliance Risk components.

**Scope**:
- New `autorag-server/app/guardrails/scoring/risk_scorer.py`
- `RiskScore` dataclass: `security_risk`, `compliance_risk`, `hallucination_risk`, `privacy_risk`, `prompt_risk`, `overall_risk_level`
- Risk dimension inputs:
  - Security: injection confidence + jailbreak confidence
  - Compliance: PII detection count + DLP violation count + compliance_mode flags
  - Hallucination: faithfulness score + citation coverage + adversarial pass rate
  - Privacy: PII types detected + DLP violations
  - Prompt: injection confidence + prompt length + token density
- `overall_risk_level`: `low` (all dims < 0.3), `medium` (any dim 0.3–0.6), `high` (any dim 0.6–0.8), `critical` (any dim > 0.8 or faithfulness < 0.5)
- `critical` risk → pipeline routed to HITL regardless of Unified Score
- Trust sub-scores: `answer_trust = faithfulness`, `citation_trust = citation_coverage`, `source_trust = source_validation_pass_rate`, `model_trust` = inverse of provider failure count

**Files**:
- `autorag-server/app/guardrails/scoring/risk_scorer.py` — new scorer
- `autorag-server/app/guardrails/middleware/guardrail_pipeline.py` — call risk scorer after output guards
- `autorag-server/app/schemas/query.py` — add `risk_score: RiskScore | None` to `QueryResponse`

**ADR gate**: Yes — adds `risk_score` to frozen `QueryResponse` schema. Architecture Review required.

**Effort**: 2 engineers, ~4 days

---

### P14 — Human Governance v2 (Dual-Approval + HITL Node Fix)

**What**: Fix the `NotImplementedError` HITL graph node, add dual-approval (two independent reviewers), approval expiration TTL, and escalation workflow.

**Why V4**: `approve.py` route implements single-reviewer approval but the graph node raises `NotImplementedError`. Dual-approval, TTL, and escalation are additive to existing tables and routes.

**Scope**:
- Fix `_stub_hitl_node` in `workflow.py`: replace `NotImplementedError` with real logic — check `state.approval_status`, if `"pending"` → send SendGrid notification + set `state.approval_required = True` + suspend (LangGraph interrupt)
- `approve.py` extension: `dual_approval_required` flag on evaluation run; second `approval_token` field; both required before status flips to `"approved"`
- Approval expiration: `approval_expires_at = approved_at + timedelta(hours=APPROVAL_TTL_HOURS)` (default: 24h); expired approvals auto-reset to `"pending"`
- Escalation: if `approval_pending > ESCALATION_THRESHOLD_HOURS` → send escalation notification to `admin` role

**Files**:
- `autorag-server/app/core/workflow.py` — fix `_stub_hitl_node`
- `autorag-server/app/routes/approve.py` — dual-approval fields + expiration logic
- `autorag-server/migrations/` — `approval_expires_at`, `second_approver_token` columns on `evaluation_runs`

**ADR gate**: No — additive to existing approve route and HITL node; no frozen contract changes.

**Effort**: 1 engineer, ~3 days

---

### P15 — AI Firewall (Mandatory Middleware Positioning)

**What**: Reposition `guardrail_pipeline.py` from an optional per-route call to a mandatory FastAPI middleware that intercepts ALL LLM-bound requests automatically, preventing bypass if a route handler forgets to call it.

**Why V4**: Currently `guardrail_pipeline.run_input_guards()` is called only by route handlers that remember to call it. A new route can bypass all input guardrails silently. The fix is to move the input guardrail layer into FastAPI middleware at `app/main.py` registration.

**Scope**:
- New `autorag-server/app/middleware/ai_firewall.py`
- `AIFirewallMiddleware(BaseHTTPMiddleware)`: intercepts POST requests to `/api/v1/query` and `/api/v1/pipelines`
- Calls `guardrail_pipeline.run_input_guards()` on request body before route handler executes
- On `GuardrailBlockedError`: returns 400 with `{"status": "blocked", "reason": "...", "request_id": "..."}` — never reaches route handler
- Route handlers no longer need to call `run_input_guards()` directly (cleanup)
- Per-LLM-call inner firewall: `llm_service.py` calls `guardrail_pipeline.run_output_guards()` on every LLM response before returning — ensures even internal calls are guarded

**Files**:
- `autorag-server/app/middleware/ai_firewall.py` — new middleware
- `autorag-server/app/main.py` — register `AIFirewallMiddleware`
- `autorag-server/app/api/v1/query.py` — remove now-redundant `run_input_guards()` call
- `autorag-server/app/services/llm_service.py` — add post-LLM `run_output_guards()` call

**ADR gate**: No — repositioning existing logic; no new check categories.

**Effort**: 1 engineer, ~2 days

---

### P16 — Explainability Response Metadata

**What**: Add guardrail metadata to the production `/api/v1/query` response — which guardrails triggered, overall risk level, sources used, confidence, and reason for block or acceptance.

**Why V4**: `/api/v1/query` returns `{answer, citations, latency_ms}` only. `/api/v1/score/{run_id}` has deployment gate metadata for evaluation runs, but nothing on the live query path. Enterprise users need to audit why answers were accepted or blocked per-request.

**Scope**:
- New `GuardrailMetadata` schema: `guardrails_triggered: list[str]`, `pii_detected: bool`, `injection_confidence: float | None`, `faithfulness: float | None`, `risk_level: str | None`, `block_reason: str | None`, `sources_used: int`, `citation_coverage: float | None`
- Add `guardrail_metadata: GuardrailMetadata | None` to `QueryResponse`
- `guardrail_pipeline` methods return metadata dict alongside the cleaned text
- Metadata is `None` if guardrails are disabled (env var `GUARDRAIL_EXPLAIN_ENABLED`, default: `True`)
- PII-safe: `guardrails_triggered` lists guardrail names only, never the detected PII values

**Files**:
- `autorag-server/app/schemas/query.py` — add `GuardrailMetadata` + `guardrail_metadata` field to `QueryResponse`
- `autorag-server/app/guardrails/middleware/guardrail_pipeline.py` — return metadata alongside cleaned text
- `autorag-server/app/api/v1/query.py` — wire metadata into response

**ADR gate**: Yes — modifies frozen `QueryResponse` schema. Architecture Review required per CLAUDE.md §11.

**Effort**: 1 engineer, ~2 days

---

## V4 Implementation Sequence

```
Wave 1 — Additive, No ADR (implement now)
  P3  Rate Limiting           — ~2 days
  P7  Tenant Isolation        — ~2 days
  P2  DLP Scanner             — ~3 days
  P6  Model Governance        — ~3 days
  P10 Agent-to-Agent Guards   — ~3 days
  P11 GraphState Validators   — ~2 days
  P12 Adaptive Runtime Routing — ~2 days
  P14 Human Governance v2     — ~3 days
  P15 AI Firewall Middleware  — ~2 days

Wave 2 — ADR REQUIRED before starting
  P1  RBAC + ABAC             — ADR, ~6 days
  P4  Prompt Governance       — ADR, ~4 days
  P5  Advanced Moderation     — ADR, ~2 days
  P8  Policy Engine           — ADR, ~5 days
  P9  Compliance Guardrails   — ADR, ~5 days
  P13 AI Risk Scoring         — ADR, ~4 days
  P16 Explainability Metadata — ADR, ~2 days
```

**Wave 1 total**: ~22 engineer-days across 9 items (mix of 1–3 day tasks, parallelizable)
**Wave 2 total**: ~28 engineer-days across 7 items (gate on Architecture Review first)

---

## Reference

- V3 guardrail code: `autorag-server/app/guardrails/`
- V3 fix commit: `e963fd6` (10-Jul-2026)
- V4 roadmap added: `c06caf0` (10-Jul-2026)
- Guardrail policies: `security/guardrails/policies/`
- Observability V4 roadmap: `.claude/docs/observability-v4-roadmap.md`
- Rule 70 (security): `.claude/rules/70-security.md`
- AI guardrails governance: `.claude/rules/ai-guardrails.md`
- Evaluator standards: `.claude/rules/evaluator-standards.md`
- GraphState governance: `.claude/rules/graph-state-governance.md`
