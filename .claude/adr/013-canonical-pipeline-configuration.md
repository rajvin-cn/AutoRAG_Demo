# ADR-013: Canonical Pipeline Configuration Schema

**Status**: Accepted — approved conceptually (07-Aug-2026), implementation starting per the rollout plan below | **Date**: 07-Aug-2026
**Deciders**: Mahesh Kumar / Bhavesh Patel (approved with three additions incorporated: field ownership table §1b, three-state Active/Experimental/Planned classification §1a, and the governance rule §1c)

## Context

A functional audit of the Improver Workspace (07-Aug-2026, code-verified, not assumed) found that the frontend Configurator and backend Improver operate on **two non-overlapping configuration schemas**, not two implementations of the same one:

| Backend `_VARIANT_PLAYBOOK` (`app/graph/nodes/improver.py`) | Frontend `deriveProposedConfig` (`lib/variant.ts`) |
|---|---|
| `chunk_size` | `chunk_strategy` *(only field shared by name)* |
| `overlap` | `dense_weight` |
| `child_chunk_size` | `hybrid_ratio` |
| `k_value` | `reranker_enabled` |
| `rerank_top_k` | `retrieval_k` |
| `embedding_model` | |
| `prompt_template_version` | |

Deeper investigation found this is not a naming mismatch — it's a real persistence gap:

- **`dense_weight` and `hybrid_ratio` exist nowhere in the backend at all.** A full-repo grep of `autorag-server/app` for both terms returns zero matches — no model field, no route, no service reads or writes them. They are pure Configurator-wizard client state with no backend counterpart and **no effect on real retrieval behavior today**.
- **`reranker_enabled`'s only backend occurrence is a hardcoded `True`** in `app/routes/configurator.py:140` — not a real per-pipeline read/write of the wizard's selected value.
- The real `Pipeline` database row has no `retrieval_config` column — `extractConfig()` (`lib/variant.ts:74-79`) has to default `dense_weight`/`hybrid_ratio`/`reranker_enabled`/`retrieval_k` to `RETRIEVAL_DEFAULTS` on every read, because there is nowhere real to read them from.
- Conversely, the real backend Improver's `chunk_size`/`k_value`/`rerank_top_k`/`embedding_model`/`prompt_template_version` knobs have **no dedicated "current value" surfaced anywhere on the Improver Workspace page** for a user to compare against.

**What already exists and is real** (this is the foundation this ADR builds on, not a from-scratch design):

- `pipeline_versions` (`app/repositories/pipeline_version_repository.py:29-59`) already has real, typed, persisted columns: `chunk_strategy`, `embedding_model`, `chunk_size`, `chunk_overlap`, `retrieval_k`, plus a flexible `config_snapshot` JSONB catch-all column.
- `PipelineService.create_version()` (`pipeline_service.py:346-425`) already partially reconciles the two naming schemes: it accepts the Improver's `config.get("k_value") or config.get("top_k")` and writes it into the real `retrieval_k` column — i.e., the persistence layer already anticipates one canonical name (`retrieval_k`) for a knob two different producers name differently.
- `config_snapshot` is genuinely written on every version today (`pipeline_service.py:132-144, 424`), just with an ad-hoc, undefined key set (`{"chunk_strategy", "embedding_model"}` plus whatever `variant_config` happens to contain) — there is no schema validating what belongs in it.

This ADR proposes making that JSONB column's contents an actual defined schema, rather than inventing new database infrastructure.

## Decision

### 1. Canonical schema — six domains, extending `config_snapshot`

```
PipelineConfiguration
├── chunking
│   ├── chunk_strategy: str            (existing dedicated column, unchanged)
│   ├── chunk_size: int                (existing dedicated column, unchanged)
│   ├── chunk_overlap: int             (existing dedicated column, unchanged — renamed from "overlap" in improver.py's config dict)
│   └── child_chunk_size: int | null   (new key in config_snapshot -- hierarchical chunking only)
├── retrieval
│   ├── retrieval_k: int               (existing dedicated column, unchanged — canonical name for Improver's "k_value"/"top_k")
│   ├── rerank_top_k: int              (new key in config_snapshot)
│   ├── reranker_enabled: bool         (new key in config_snapshot -- REPLACES the hardcoded True in configurator.py)
│   ├── dense_weight: float | null     (new key in config_snapshot -- see Deprecation below)
│   └── hybrid_ratio: float | null     (new key in config_snapshot -- see Deprecation below)
├── embeddings
│   └── embedding_model: str           (existing dedicated column, unchanged)
├── generation
│   ├── prompt_template_version: str   (new key in config_snapshot)
│   └── llm_provider_order: str | null (optional override of CHAT_PROVIDER_ORDER -- Configurator already wires preferred_provider per ADR context; not new capability, just formalized here)
├── evaluation (ADR-012 integration point)
│   └── judge_provider_order: str | null (optional override of JUDGE_PROVIDER_ORDER)
└── metadata
    ├── schema_version: "1.0"          (new, mandatory -- see Migration below)
    └── source: "configurator" | "improver" | "manual"  (new -- which producer wrote this version, for audit/debugging)
```

`chunk_strategy`, `chunk_size`, `chunk_overlap`, `retrieval_k`, `embedding_model` stay exactly where they are today (real, typed `pipeline_versions` columns) — this ADR does not touch them. Every other field lives inside `config_snapshot`, now with a **defined, versioned key set** instead of an ad-hoc union.

### 1a. Field status — every field is Active, Experimental, or Planned, never unlabeled

Per review: not every field is equal, and a product should never present a control users reasonably expect to have an effect when it doesn't. Every field in the canonical schema carries one of three states:

- **Active** — persisted, consumed by at least one runtime component, and reproduced in Compare/Deploy. Safe to expose in the Configurator UI as a real, functioning control.
- **Experimental** — persisted, but not yet consumed by any runtime component (or consumed by only one of several places it should be). Visible in Compare/version history (honest — the value is real and stored) but should be clearly marked in the Configurator UI as not yet affecting behavior, not silently presented as equivalent to an Active field.
- **Planned** — not persisted, not consumed anywhere. **Must not appear in the Configurator UI at all** until it graduates to at least Experimental.

| Field | Status | Consumed by |
|---|---|---|
| `chunk_strategy` | Active | `ingestion_node`/`compressor.py` |
| `chunk_size` | Active | `compressor.py`'s `_compress_chunks()` token budget |
| `chunk_overlap` | Active | chunking logic (builder/ingestion) |
| `child_chunk_size` | Experimental | Only meaningful for hierarchical chunking; not yet read by a runtime consumer independent of `chunk_size` |
| `retrieval_k` | Active | `SearchService`/`BuilderService`'s real top-k retrieval call |
| `rerank_top_k` | Experimental | Persisted once widened `_VARIANT_PLAYBOOK` proposes it (§4); `RerankService` needs to actually read it from `config_snapshot` rather than a fixed default — real wiring work, not just a schema addition |
| `reranker_enabled` | Experimental | Same — `RerankService`'s Cohere/BGE fallback selection needs to read this instead of always attempting rerank |
| `embedding_model` | Active | `resolve_gemini()`/embedding pipeline |
| `prompt_template_version` | Experimental | Persisted by Improver's `_VARIANT_PLAYBOOK` today, but `evaluator.py`'s generation prompt doesn't yet branch on this value — currently always the same template regardless |
| `llm_provider_order` | Experimental | Configurator's existing `preferred_provider` wiring is real (ADR context) but not yet expressed as this canonical field name |
| `judge_provider_order` | Experimental | ADR-012's real `JUDGE_PROVIDER_ORDER` exists as a global env var, not yet a per-pipeline override read from `config_snapshot` |
| `dense_weight` | **Planned** | Nothing — remove from Configurator UI now (see below) |
| `hybrid_ratio` | **Planned** | Nothing — remove from Configurator UI now (see below) |

### 1b. Ownership — which subsystem reads/writes each section

| Section | Owner (writes) | Also reads |
|---|---|---|
| Chunking | Configurator, Improver | Compare, Deploy |
| Retrieval | Configurator, Improver | Compare, Deploy |
| Embeddings | Configurator, Improver | Compare, Deploy |
| Generation | Configurator | Improver (reads only, per §4's widening), Compare, Deploy |
| Evaluation | Configurator | Compare, Deploy |
| Metadata | Whichever subsystem creates the version (`source` field records which) | All |

### 1c. Governance rule for future fields

Per review, this becomes a standing rule for any future addition to the canonical schema, not just this ADR's initial field set:

> A field may only be added to the canonical `PipelineConfiguration` schema at **Active** status if it satisfies all three conditions: (1) it is persisted in `config_snapshot` or a dedicated column, (2) it is consumed by at least one real runtime component, and (3) it is reproduced in Compare and Deploy. A field satisfying only (1) is **Experimental**. A field satisfying none is **Planned** and must not appear in any user-facing configuration UI.

### 2. `dense_weight` / `hybrid_ratio` — Planned, remove from Configurator UI now

Kept in the canonical schema as `null`-able Planned fields (not deleted from the type, so a future ADR has a defined home to graduate them into) but, per review, **actively removed from the Configurator wizard's UI** in this ADR's rollout (not just relabeled) — a product should never present controls that imply an effect they don't have. Recommendation stands: **do not build real backend wiring for them in this ADR's scope** — hybrid dense/sparse weighting is a genuine retrieval-algorithm capability (`RerankService`/`SearchService` would need to actually consume these weights, which they don't today), not a config-plumbing fix. Flagged as a separate, future ADR ("Hybrid Retrieval Weight Tuning") if the product wants this control surfaced again, at which point it re-enters the UI as Experimental at minimum.

### 3. Frontend: one config type, sourced from the real schema

`lib/variant.ts`'s `PipelineConfig` interface is replaced by a single `PipelineConfiguration` TypeScript type mirroring the canonical schema above 1:1 (generated from the backend's Pydantic model where possible, matching CLAUDE.md §6 instruction 10's existing OpenAPI-type-generation discipline). `extractConfig()` reads the real `config_snapshot` (now always present and schema-conformant post-migration) instead of defaulting to `RETRIEVAL_DEFAULTS`.

### 4. Improver: widen `_VARIANT_PLAYBOOK`'s scope, don't replace it

`_VARIANT_PLAYBOOK` (`improver.py:50-76`) already generates real, deterministic deltas — this ADR does not propose making it LLM-driven (per review: "I would not make this LLM-driven for MVP," agreed). It's extended to optionally propose deltas on the newly-canonical `reranker_enabled`/`rerank_top_k` fields where a failure code's remediation logically implies them (e.g. F-01 retrieval-miss already suggests "apply cross-encoder reranking" in its `remediation_hint` text today — the playbook currently can't actually propose that as a config delta because `reranker_enabled` isn't a knob it knows about).

### 5. Frontend Configurator: writes the canonical schema, not ad-hoc fields

The Configurator wizard's save step writes a full `config_snapshot` conforming to the schema above (`schema_version: "1.0"`, `source: "configurator"`) instead of today's implicit `{"chunk_strategy", "embedding_model"}` pair. The wizard's `dense_weight`/`hybrid_ratio` UI controls (sliders/inputs) are removed in this same step, per §2 and the review's explicit instruction — not hidden behind a flag, not relabeled, actually removed until a future ADR graduates them to at least Experimental.

### 6. Compare / Deploy: read one schema, not two

`VersionComparison.tsx`'s existing `extractConfigView()` (already reads real `config_snapshot`, per this session's earlier P0-3 fix precedent) needs no structural change — it already diffs whatever is in `config_snapshot`. Once every writer conforms to the canonical schema, its diff output becomes complete and consistent across every version, regardless of whether that version was created by the Configurator or applied from an Improver candidate.

## Database Changes

**None required.** `config_snapshot` (JSONB) and all five dedicated columns already exist on `pipeline_versions` (confirmed via `pipeline_version_repository.py`). This is a **contract change, not a schema migration** — no Alembic migration, no new column, no frozen-contract violation (`DB_SCHEMA.md` untouched).

## API Changes

- `POST /pipelines/{id}` (create) and `POST /pipelines/{id}/apply-improvement`: both already accept a `config`/`variant_config` dict passed straight into `config_snapshot` — no route signature change, only a stricter, documented shape for what that dict should contain going forward.
- `GET /improve/{run_id}`: candidate `config` payloads should conform to the same canonical shape once `_VARIANT_PLAYBOOK` is widened (Decision §4) — additive, backward compatible (existing consumers reading `chunk_size`/`k_value`/etc. keep working; new keys are additive).
- No version bump needed (Rule 35) — purely additive fields, no existing field renamed or removed. (`overlap` → `chunk_overlap` in the Improver's internal delta dict is the one rename, and it's backend-internal — the persisted column has always been named `chunk_overlap`, so this actually *removes* an existing naming inconsistency rather than introducing one.)

## Migration Strategy — backward compatible, zero downtime

1. **Add `schema_version` handling defensively first**: every reader (`extractConfig()`, `VersionComparison.tsx`, `_VARIANT_PLAYBOOK` consumers) treats a missing/absent `schema_version` key as `"0"` (today's ad-hoc, undefined shape) and falls back to current defensive-default behavior exactly as it does today. No historical `pipeline_versions` row needs a backfill — old rows simply keep reading as "legacy shape" forever, honestly, never silently reinterpreted.
2. **New writers (Configurator save, Improver apply) start writing `schema_version: "1.0"` conformant snapshots** — this is the only behavior change, and it's purely additive (new versions only; no UPDATE to historical rows).
3. **Frontend types/generated-api.ts regenerated** once the backend Pydantic model for the canonical schema exists (CLAUDE.md §6 instruction 10).
4. **No backfill migration, no downtime, no breaking change** — this is deliberately structured so implementation can proceed in the same additive, reversible style as ADR-012 (new capability, old behavior preserved for anything that doesn't opt into the new shape).

## Rollout Plan

1. Define the canonical `PipelineConfiguration` Pydantic model (backend) + regenerate the matching TypeScript type.
2. Update `PipelineService.create_version()`/pipeline-creation path to write `schema_version: "1.0"` conformant `config_snapshot`.
3. Update the Configurator wizard's save step to write the full canonical shape (including real `reranker_enabled`/`rerank_top_k`, replacing the `configurator.py:140` hardcoded `True`).
4. Widen `_VARIANT_PLAYBOOK` to propose deltas on the newly-canonical retrieval fields where a failure code's existing remediation text already implies them.
5. Replace `lib/variant.ts`'s `deriveProposedConfig()` fallback role: once real backend `config_snapshot` data exists for a pipeline, `ImproverWorkspace.tsx` renders directly from `GET /improve/{run_id}`'s real candidates against the real current `config_snapshot` — `deriveProposedConfig()` only fires when a pipeline has no schema-conformant config yet (a genuine legacy/offline fallback, not a competing system).
6. Live-verify: create a pipeline via Configurator, run an evaluation, apply an Improver candidate, confirm Compare shows one coherent, complete diff — not two disagreeing systems.

Each step ships and is verified independently, same discipline as ADR-012's rollout — no big-bang cutover.

## Consequences

- **Resolves the audit's core finding**: one canonical source of truth for pipeline configuration, read by Configurator, Improver, Compare, and Deploy alike — no duplicate business logic, no silent schema drift six months from now.
- **`dense_weight`/`hybrid_ratio` stay non-functional** until a separate, explicit ADR wires them into real retrieval logic — this ADR only stops the schema *pretending* they're already real; it doesn't pretend to fix hybrid-weight tuning itself (out of scope, flagged honestly).
- **Improver Workspace UI redesign stays paused** until this ADR is accepted and at least rollout steps 1-4 are live — per explicit instruction, no UI workaround ships in the meantime.
- Widening `_VARIANT_PLAYBOOK` (§4) is the one piece of real new backend logic this ADR requires, beyond schema/persistence work — everything else is making existing real capability consistently reachable, not adding new intelligence.

## See Also

- [ADR-012](012-ai-component-configuration.md) — same additive, backward-compatible, "old behavior preserved by default" rollout discipline this ADR follows
- `autorag-server/app/services/pipeline_service.py`, `app/repositories/pipeline_version_repository.py`, `app/graph/nodes/improver.py`, `autorag-client/lib/variant.ts`, `autorag-client/components/improver/ImproverWorkspace.tsx` — files this ADR's rollout will touch
