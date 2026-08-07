# ADR-013: Canonical Pipeline Configuration Schema

*File created by Mahesh Kumar, Project Lead.*

**Status**: Accepted — approved with verified findings incorporated (07-Aug-2026); implementation resumes per the corrected rollout plan below | **Date**: 07-Aug-2026
**Deciders**: Mahesh Kumar / Bhavesh Patel (approved 07-Aug-2026; a follow-up live-configuration trace the same day materially corrected this ADR's Context and canonical field list — see "Revision History" at the bottom)

## Context

A functional audit of the Improver Workspace (07-Aug-2026) found the frontend Configurator and backend Improver appeared to operate on two non-overlapping configuration schemas. A follow-up trace of the **live** configuration lifecycle (Configurator UI → API payload → backend persistence → runtime consumption, every hop file/line verified) corrected that picture substantially — the real situation is healthier than the initial audit suggested:

- **The live Configurator (`app/configurator/page.tsx`) is real, and every field it collects is genuinely persisted and genuinely consumed at runtime.** Traced end-to-end: UI field → `variant_config` payload key → `PATCH /pipelines/{id}` → `PipelineService.finalize_draft()` → `config_snapshot` → `get_active_config()` → real reads in `ingestion.py`/`builder.py`/`query.py`. Nine fields confirmed Active this way: `chunk_strategy`, `chunk_size`, `chunk_overlap`, `top_k`, `retrieval_mode`, `hyde_enabled`, `reranker_enabled`, `llm_provider`, `temperature`, `max_tokens`.
- **`lib/wizard.ts` (which defines `dense_weight`/`hybrid_ratio` as part of a `RetrievalConfig` type) is dead code.** Confirmed via import trace: the only file that imports it is its own test file. The real Configurator page never imports it and has its own, separate, real `form` state.
- **`dense_weight`/`hybrid_ratio` exist nowhere in the backend at all** (zero grep matches across `autorag-server/app`) **and appear in no live, rendered UI either** (only in the dead `lib/wizard.ts` and in the Improver Workspace's separate client-derived preview, `lib/variant.ts`). They are legacy/dead artifacts, not a live product surface that needs graceful deprecation.
- **`reranker_enabled` was initially misclassified as non-functional** — corrected during the same trace: `app/graph/nodes/builder.py:79,273` and `app/routes/query.py:69,157,160` both read `variant_config.get("reranker_enabled", True)` and genuinely skip the reranking stage when `False`. The narrower real bug is that `app/routes/configurator.py:140` hardcodes `True` in one specific derived-config helper, discarding the wizard's real selection in that one path.
- **The real gap is not "no shared schema" — it's naming drift on 2 of 9 real, active fields**, plus a handful of fields each producer proposes/collects that the other doesn't yet (incomplete overlap, not conflict):

| Concept | Configurator's real name | Improver's real name |
|---|---|---|
| Retrieval count | `top_k` | `k_value` |
| Chunk overlap | `chunk_overlap` | `overlap` |

`PipelineService.create_version()` (`pipeline_service.py:346-425`, the Improver's apply-path) already partially reconciles the first: `config.get("k_value") or config.get("top_k")` both write into the real, dedicated `retrieval_k` column. The second (`chunk_overlap`/`overlap`) is not yet reconciled — a real, small, verified bug: `create_version()` reads `config.get("overlap")` into the dedicated `chunk_overlap` column, so a Configurator-originated config (which writes the key as `chunk_overlap`) would not populate that column correctly if it ever flowed through this specific method.

**What already exists and is real** (the foundation this ADR builds on, not a from-scratch design):

- `pipeline_versions` (`app/repositories/pipeline_version_repository.py:29-59`) already has real, typed, persisted columns: `chunk_strategy`, `embedding_model`, `chunk_size`, `chunk_overlap`, `retrieval_k`, plus a flexible `config_snapshot` JSONB catch-all column.
- `config_snapshot` is genuinely written on every version today (`pipeline_service.py:132-144, 255-258, 424`), just with an ad-hoc, undefined key set — there is no schema validating what belongs in it.

This ADR proposes making that JSONB column's contents an actual defined, versioned schema — using the **real, verified runtime field names** as canonical, not inventing new ones.

## Decision

### 1. Canonical schema — six domains, extending `config_snapshot`

```
PipelineConfiguration
├── chunking
│   ├── chunk_strategy: str            (existing dedicated column, unchanged)
│   ├── chunk_size: int                (existing dedicated column, unchanged)
│   ├── chunk_overlap: int             (existing dedicated column -- canonical name; Improver's "overlap" is the one being normalized away, see §2 Naming Drift)
│   └── child_chunk_size: int | null   (config_snapshot only -- hierarchical chunking)
├── retrieval
│   ├── retrieval_k: int               (existing dedicated column -- canonical name; Configurator's "top_k" and Improver's "k_value" both normalize to this, see §2)
│   ├── retrieval_mode: "dense" | "hybrid"  (config_snapshot -- real, Configurator-only today)
│   ├── hyde_enabled: bool             (config_snapshot -- real, Configurator-only today)
│   ├── reranker_enabled: bool         (config_snapshot -- real; Configurator collects it, configurator.py:140's hardcoded True is the one real bug to fix)
│   └── rerank_top_k: int | null       (config_snapshot -- Experimental, Improver-only today)
├── embeddings
│   └── embedding_model: str           (existing dedicated column, unchanged)
├── generation
│   ├── llm_provider: str | null       (config_snapshot -- real, Configurator-only today; maps to LLMService's preferred_provider)
│   ├── temperature: float | null      (config_snapshot -- real, Configurator-only today)
│   ├── max_tokens: int | null         (config_snapshot -- real, Configurator-only today)
│   └── prompt_template_version: str | null  (config_snapshot -- Experimental, Improver-only today)
├── evaluation (ADR-012 integration point)
│   └── judge_provider_order: str | null (config_snapshot -- Experimental; ADR-012's real JUDGE_PROVIDER_ORDER exists as a global env var, not yet a per-pipeline override)
└── metadata
    ├── schema_version: "1.0"          (mandatory -- see Migration below)
    └── source: "configurator" | "improver" | "manual"  (which producer wrote this version)
```

`dense_weight` and `hybrid_ratio` are **not present in this schema at all** — see §2.

### 1a. Field status, with runtime + owner (revised, verified 07-Aug-2026)

- **Active** — persisted, consumed by at least one real runtime component, reproduced in Compare/Deploy.
- **Experimental** — persisted, not yet consumed anywhere (or consumed only partially). Visible in Compare/version history (the value is real and stored) but should not be presented as equivalent to an Active field in any configuration UI.
- **Deprecated** — a legacy/dead artifact, never part of the canonical schema. Must not reappear in any future field addition without a new, explicit ADR.

| Field | Status | Runtime? | Owner | Verified at |
|---|---|---|---|---|
| `chunk_strategy` | Active | Yes | Configurator + Improver | `ingestion.py` |
| `chunk_size` | Active | Yes | Configurator + Improver | `ingestion.py:87` |
| `chunk_overlap` | Active | Yes | Configurator + Improver | `ingestion.py:93` |
| `retrieval_k` | Active | Yes | Shared (Configurator's `top_k` + Improver's `k_value`, both normalize here) | `builder.py:76`, `query.py:70` |
| `retrieval_mode` | Active | Yes | Configurator | `builder.py:78`, `query.py:68` |
| `hyde_enabled` | Active | Yes | Configurator | `builder.py:77` |
| `reranker_enabled` | Active | Yes | Configurator | `builder.py:79,273`, `query.py:69,157,160` |
| `rerank_top_k` | Experimental | Partial | Improver | Persisted by `_VARIANT_PLAYBOOK`; `RerankService` doesn't read it from `config_snapshot` yet |
| `embedding_model` | Active | Yes | Configurator + Improver | `resolve_gemini()`/embedding pipeline |
| `llm_provider` | Active | Yes | Configurator | `query.py:194` (`preferred_provider`) |
| `temperature` | Active | Yes | Configurator | `query.py:193` |
| `max_tokens` | Active | Yes | Configurator | `query.py:192` |
| `prompt_template_version` | Experimental | Partial | Improver | Persisted by `_VARIANT_PLAYBOOK`; `evaluator.py`'s generation prompt doesn't branch on it yet |
| `judge_provider_order` | Experimental | Partial | — | ADR-012's real env var exists; no per-pipeline override yet |
| `dense_weight` | **Deprecated** | No | None | Dead code only (`lib/wizard.ts`) — never live |
| `hybrid_ratio` | **Deprecated** | No | None | Dead code only (`lib/wizard.ts`) — never live |

### 1b. Ownership — which subsystem reads/writes each section

| Section | Owner (writes) | Also reads |
|---|---|---|
| Chunking | Configurator, Improver | Compare, Deploy |
| Retrieval | Configurator (all Active fields), Improver (`rerank_top_k`, Experimental) | Compare, Deploy |
| Embeddings | Configurator, Improver | Compare, Deploy |
| Generation | Configurator (all Active fields), Improver (`prompt_template_version`, Experimental) | Compare, Deploy |
| Evaluation | — (not yet written by any producer; Experimental) | Compare, Deploy |
| Metadata | Whichever subsystem creates the version (`source` field records which) | All |

### 1c. Governance rule for future fields

> A field may only be added to the canonical `PipelineConfiguration` schema at **Active** status if it satisfies all three conditions: (1) it is persisted in `config_snapshot` or a dedicated column, (2) it is consumed by at least one real runtime component, and (3) it is reproduced in Compare and Deploy. A field satisfying only (1) is **Experimental**. `dense_weight`/`hybrid_ratio` are the standing example of what happens without this rule — a field must never be re-added as Active on the strength of a UI mockup alone.

### 2. Naming drift — action item, not a design decision

Two real, active concepts have two names in the wild today. This ADR normalizes both to the Configurator's/dedicated-column's existing name (not inventing a third name):

| Canonical name | Retire | Where retired |
|---|---|---|
| `retrieval_k` | `top_k` (Configurator payload key), `k_value` (Improver's internal dict key) | `_VARIANT_PLAYBOOK`'s delta keys renamed to `retrieval_k`; Configurator's API payload key renamed `top_k` → `retrieval_k` (additive — see API Changes) |
| `chunk_overlap` | `overlap` (Improver's internal dict key) | `_VARIANT_PLAYBOOK`'s delta keys renamed to `chunk_overlap`; fixes the real `create_version()` column-population bug found during the trace (§Context) as a side effect |

### 3. `dense_weight` / `hybrid_ratio` — Deprecated, not part of the canonical schema

Not included in `PipelineConfiguration` at all (§1) — no `null`-able placeholder, no migration path assumed. They were never live product surface (dead code only), so there is nothing to gracefully deprecate in the UI — `lib/wizard.ts` can be deleted outright as unreachable code whenever convenient (low priority, does no active harm sitting unused). If hybrid dense/sparse weighting is wanted as a real feature later, it re-enters via a new, explicit ADR ("Hybrid Retrieval Weight Tuning") that also specifies how `RerankService`/`SearchService` will actually consume it — not a re-add to this schema.

### 4. Frontend: one config type, sourced from the real schema

`lib/variant.ts`'s `PipelineConfig` interface (the Improver Workspace's client-side preview) is replaced by a single `PipelineConfiguration` TypeScript type mirroring §1 1:1 (generated from the backend's Pydantic model, CLAUDE.md §6 instruction 10). This is the type the real, live Configurator's fields should have been compared against all along — `extractConfig()`'s `RETRIEVAL_DEFAULTS` fallback (defaulting fields that were never real, per the dead-code finding) is removed entirely, not just relabeled.

### 5. Improver: widen `_VARIANT_PLAYBOOK`, rename its keys, don't replace its logic

`_VARIANT_PLAYBOOK` (`improver.py:50-76`) stays fully deterministic (no LLM, per review — "enterprise software," agreed). Two changes: (a) rename `k_value`→`retrieval_k`, `overlap`→`chunk_overlap` per §2; (b) optionally propose deltas on `reranker_enabled` where a failure code's existing `remediation_hint` text already implies it (e.g. F-01's hint already says "apply cross-encoder reranking" but the playbook has no knob for it today).

### 6. Frontend Configurator: writes the canonical schema

The Configurator wizard's save step (`app/configurator/page.tsx`'s launch handler) writes a full `config_snapshot` conforming to §1 (`schema_version: "1.0"`, `source: "configurator"`) instead of today's ad-hoc union. The `top_k` payload key is renamed `retrieval_k` per §2. `configurator.py:140`'s hardcoded `reranker_enabled: True` is fixed to pass the wizard's real selection through.

### 7. Compare / Deploy: read one schema, not two

`VersionComparison.tsx`'s existing `extractConfigView()` (already reads real `config_snapshot`) needs no structural change — it already diffs whatever is in `config_snapshot`. Once every writer conforms to the canonical schema and naming, its diff output becomes complete and consistent regardless of whether a version came from the Configurator or an applied Improver candidate.

## Database Changes

**None required.** `config_snapshot` (JSONB) and all five dedicated columns already exist on `pipeline_versions`. This is a **contract change, not a schema migration** — no Alembic migration, no frozen-contract violation (`DB_SCHEMA.md` untouched).

## API Changes

- `PATCH /pipelines/{id}` (Configurator finalize) and `POST /pipelines/{id}/apply-improvement`: both already accept a `variant_config`/`config` dict passed straight into `config_snapshot` — no route signature change. The one payload-shape change: the Configurator's `finalizePipeline()` client call renames its `top_k` key to `retrieval_k` (§2) — additive/renamed field, not a removed one; `variant_config` is an untyped `dict` at the route layer (`PipelineFinalizeRequest.variant_config: dict | None`), so this needs no backend schema version bump, only a frontend + `_VARIANT_PLAYBOOK` key-name update on the same day to avoid a window where the two disagree.
- `GET /improve/{run_id}`: candidate `config` payloads conform to the same canonical shape once `_VARIANT_PLAYBOOK` is renamed (§5) — additive, backward compatible.
- No version bump needed (Rule 35) — the `chunk_overlap`/`retrieval_k` renames are backend/payload-internal key names, not renamed *response* fields any external consumer reads by the old name today (confirmed: `create_version()` already accepts both `k_value` and `top_k` defensively, so a rename doesn't break that call site either).

## Migration Strategy — backward compatible, zero downtime

1. **`schema_version` handled defensively first**: every reader treats a missing/absent `schema_version` key as legacy shape and falls back to today's defensive-default behavior exactly as now. No historical `pipeline_versions` row needs a backfill.
2. **New writers (Configurator save, Improver apply) start writing `schema_version: "1.0"` conformant snapshots with the renamed, canonical keys** — additive, new versions only.
3. **`types/generated-api.ts` regenerated** once the backend Pydantic model exists (CLAUDE.md §6 instruction 10).
4. **No backfill migration, no downtime, no breaking change** — same additive, reversible discipline as ADR-012.

## Rollout Plan (revised 07-Aug-2026 after the live-configuration trace)

1. ✅ **Done** — Define the canonical `PipelineConfiguration` Pydantic model (`app/schemas/pipeline_configuration.py`), with the verified Active/Experimental/Deprecated status per field.
2. ✅ **Done** (commit `bebd0c5`) — Fixed the naming drift (§2): renamed `_VARIANT_PLAYBOOK`'s `k_value`→`retrieval_k`, `overlap`→`chunk_overlap`; renamed the Configurator's payload key `top_k`→`retrieval_k`; fixed `create_version()`'s legacy-key read. Backward-compatible via `_cfg_get()`/`_normalize_config_keys()` alias fallback — old persisted configs still resolve correctly, no breaking change.
3. ✅ **Done**, partial — `create_version()` writes canonical keys (part of Step 2, commit `bebd0c5`). **Not done**: Configurator's finalize step still needs its own canonical-write audit, and `configurator.py:140`'s hardcoded `reranker_enabled: True` is unfixed (lower priority — confirmed 07-Aug-2026 the whole `POST /api/v1/configurator` route is dead code, never called by the real frontend page, so this no longer blocks anything real; cleanup only).
4. **Not done** — Widen `_VARIANT_PLAYBOOK` to optionally propose `reranker_enabled` deltas where a failure code's remediation already implies it (§5). Deferred, no user request yet.
5. ✅ **Done** (commit `5d3b8dc`, 07-Aug-2026) — Frontend: `ImproverAgentOutput.tsx` rewritten as a card-per-candidate renderer sourced entirely from real `GET /improve/{run_id}` (`reason`/`trade_offs`/`changed_fields`/`current_config`, all real backend-computed, never fabricated); `ImproverWorkspace.tsx` restructured so this is the primary recommendation view — `lib/variant.ts`'s `deriveProposedConfig()` now renders only as an explicitly-labeled offline fallback when the backend genuinely has no candidates yet. Live-verified against the real running stack (real backend, real cloud Supabase, a real hard-blocked evaluation run): 3 real candidates rendered as primary, honest "Reason/trade-off not available for this run" shown correctly for pre-existing data (no retrofit), zero console errors. `tsc`/`eslint`/`ruff`/`mypy` all clean.
6. ✅ **Done** (commit `8b36a33`, 07-Aug-2026) — Live-verified Compare showing one coherent, complete diff for a real pipeline's real v1→v2 history (see Step 4 below); applying an Improver candidate end-to-end was already live-verified as part of Step 3.

Each step ships and is verified independently — no big-bang cutover.

### Step 4 (done, commit `8b36a33`, 07-Aug-2026) — Backend-normalized Compare + real Current Configuration

Scoped 07-Aug-2026, after Step 3 shipped, per a dedicated gap-analysis audit (no code changed until the audit was reviewed and approved):

- **Root-cause fix, backend**: normalization (the read-side alias-fallback Step 2 introduced) was living in exactly one place — `improver.py`'s private `_cfg_get()`/`_normalize_config_keys()` — invisible to two other real consumers of `config_snapshot`: `PipelineService.get_active_config()` (feeds `GET /improve/{run_id}`'s `current_config`) and `.list_versions_with_scores()` (feeds `GET /pipelines/{id}/versions`, which Compare reads). New `PipelineConfiguration.normalize_snapshot()` (`app/schemas/pipeline_configuration.py`) is now the single implementation; `improver.py`'s private copy was deleted, not duplicated.
- **Compare** (`lib/pipeline-history.ts`): found and fixed a real regression Step 2 introduced — Step 2 renamed every real *writer* to canonical key names but never touched this *reader*, which kept reading the legacy `overlap`/`k_value` names. Any version created after Step 2 shipped silently showed "—" for Retrieval K/Overlap here, indistinguishable from a field genuinely absent. Field coverage widened to the rest of §1's Active fields (`reranker_enabled`, `retrieval_mode`, `hyde_enabled`, `llm_provider`, `temperature`, `max_tokens`), previously omitted entirely.
- **Current Configuration** (`CurrentConfiguration.tsx`): rewired from `lib/variant.ts`'s `extractConfig(pipeline)` — which hardcoded 4 of 5 displayed fields to static defaults regardless of the pipeline's real config, a more serious problem than the Deprecated-fields display bug it was originally scoped to fix — to the real, already-fetched `current_config`. `dense_weight`/`hybrid_ratio` removed entirely, not hidden; renders only canonical fields grouped Chunking/Retrieval/Generation/Embeddings, "Not available" for a genuinely missing field.
- **Live-verified** against the real running stack: `CurrentConfiguration` renders real values end-to-end, including a real `top_k: 5` in the DB correctly normalized and displayed as "Retrieval K: 5"; Compare's diff table shows v2's real `Chunk Overlap: 64` / `Retrieval K: 5` (previously silently "—") against v1's honest "—" for fields it genuinely never had. Zero console errors. Along the way, found and fixed an unrelated but real environment issue: the backend dev process had been running without `--reload` all session, so several of this session's earlier backend edits were never actually live until the process was restarted per CLAUDE.md's documented command.

## Consequences

- **The situation is materially better than the initial audit suggested**: one real, live, functioning architecture (Configurator → `variant_config` → `config_snapshot` → runtime), one confirmed-dead frontend artifact safe to delete later, two real naming inconsistencies that are straightforward renames, and a small number of genuinely Experimental/partial fields — not three competing configuration models.
- `dense_weight`/`hybrid_ratio` are Deprecated outright, not deferred with a placeholder — they were never real product surface.
- Improver Workspace UI redesign stays paused until rollout steps 2-4 land, per standing instruction.

## Revision History

- **07-Aug-2026 (original)**: Drafted from the Improver Workspace audit's finding of "two non-overlapping schemas." Proposed `dense_weight`/`hybrid_ratio` as Planned (kept, hidden from UI). Classified `reranker_enabled` as Experimental.
- **07-Aug-2026 (this revision)**: A live-configuration trace (Configurator UI → payload → backend → runtime, every hop verified) found: (1) the real Configurator page is fully functional across 9 fields, not partially fake; (2) `lib/wizard.ts` (source of `dense_weight`/`hybrid_ratio`) is dead code, never rendered; (3) `reranker_enabled` is genuinely Active, not Experimental — the original audit's classification was wrong; (4) the real gap is naming drift on 2 fields (`retrieval_k`/`top_k`/`k_value`, `chunk_overlap`/`overlap`), not a missing shared architecture. Canonical field list, status table, and rollout plan updated to match verified reality; `dense_weight`/`hybrid_ratio` reclassified Deprecated (removed from the schema entirely, not kept as hidden Planned fields).
- **07-Aug-2026 (Step 3 shipped, commit `5d3b8dc`)**: Improver Workspace is now a backend-authoritative renderer — `GET /improve/{run_id}` returns real `reason`/`trade_offs`/`changed_fields`/`current_config`, and the frontend's client-side derivation (`lib/variant.ts`) is demoted from co-primary to an explicitly-labeled offline fallback. Live browser verification against the real running stack found one pre-existing, out-of-scope issue (not a Step 3 regression): `CurrentConfiguration.tsx` still renders the Deprecated `dense_weight`/`hybrid_ratio` fields — scoped into Step 4 below rather than folded into the Step 3 commit.
- **07-Aug-2026 (Step 4 shipped, commit `8b36a33`)**: A dedicated gap-analysis audit (Compare + `CurrentConfiguration.tsx` traced against ADR-013, no code changed until reviewed and approved) found the real Step 4 scope was larger than the Deprecated-fields cleanup originally planned: (1) Compare (`lib/pipeline-history.ts`) had a real regression from Step 2 — every writer was renamed to canonical keys, but this one reader never was, silently showing "—" for Retrieval K/Overlap on any version created after Step 2 shipped; (2) `CurrentConfiguration.tsx`'s `extractConfig()` hardcoded 4 of 5 displayed fields to static defaults regardless of the pipeline's real config, worse than just showing Deprecated fields, once a real data source (`current_config`) existed to read instead. Fixed at the root: normalization moved from `improver.py`'s private implementation into `PipelineConfiguration.normalize_snapshot()`, the one place every real consumer (`get_active_config()`, `list_versions_with_scores()`, `improver_node()`) now shares — closing both gaps without re-implementing alias handling per frontend file.

## See Also

- [ADR-012](012-ai-component-configuration.md) — same additive, backward-compatible, "old behavior preserved by default" rollout discipline this ADR follows
- `autorag-server/app/services/pipeline_service.py`, `app/repositories/pipeline_version_repository.py`, `app/graph/nodes/improver.py`, `app/graph/nodes/builder.py`, `app/routes/query.py`, `app/routes/configurator.py`, `autorag-client/app/configurator/page.tsx`, `autorag-client/lib/variant.ts`, `autorag-client/components/improver/ImproverWorkspace.tsx` — files this ADR's rollout touches
