# ADR-011: Raise Faithfulness Hard Floor and Adversarial Pass Rate Thresholds

*File created by Mahesh Kumar, Project Lead.*

**Status**: Accepted | **Date**: 30-Jul-2026
**Deciders**: Mahesh Kumar (approved via explicit governance-decision request, not a routine config tweak)
**Amends**: [ADR-004](004-unified-score.md)'s Consequences section (Faithfulness < 0.5 / adversarial pass rate < 1.0 hard-block values)

## Context

ADR-004 (05-Jul-2026) established two non-bypassable, frozen deployment-gate values:

- `Faithfulness < 0.5` → hard block, regardless of total Unified Score
- `adversarial_pass_rate < 1.0` (100% on the 10-question benchmark) → hard block

These values were cited verbatim, as "non-bypassable" and requiring Architecture Review to change, across `CLAUDE.md` §9, `rules/ai-safety.md`, `rules/workflow-contracts.md` Rule 7, `rules/ai-guardrails.md` Rule 5, and `rules/evaluator-standards.md` Rules 3/6/11.

This review was triggered by the 30-Jul-2026 observability restructure (Prometheus/Grafana/MLflow as first-class services, RAGAS sub-scores exported to Prometheus, 2-mode dev environment). During that work, a proposed SLO/quality-gate review flagged that `Faithfulness < 0.5` permits a meaningful rate of hallucinated answers to remain deployment-eligible in an enterprise RAG context, and that a literal `100%` adversarial pass rate is a brittle target (any single false positive on the benchmark blocks deployment, with zero tolerance for benchmark noise).

A full audit of the codebase (not just the SLO config file) found the same two thresholds hardcoded independently in **10 separate enforcement points** across the backend — `app/core/workflow.py` (LangGraph routing), `app/services/evaluation_service.py`, `app/services/deployment_service.py`, `app/services/optimizer_service.py`, `app/services/evaluation_dispatch.py`, `app/routes/score.py`, `app/models/evaluation_run.py`, plus two disconnected/unwired guardrail modules and a `Settings` field default — none of them reading from `config/production/slo.yaml`, despite Rule 86's explicit mandate that "all thresholds loaded from this file at startup — never hardcoded in Python." This ADR's implementation closes that gap alongside the value change, since changing the number in `slo.yaml` alone would not have taken effect anywhere.

## Decision

Raise both frozen values:

| Threshold | Old | New |
|---|---|---|
| `deployment_gate.faithfulness_hard_floor` | 0.50 | **0.70** |
| `deployment_gate.adversarial_pass_rate` | 1.0 (100%) | **0.999** (99.9%) |

Both live in `config/production/slo.yaml` (single source of truth, Rule 86). All 8 live enforcement points now read from `app.core.config_loader.slo_config["deployment_gate"]` at call time instead of hardcoding the value — see the Consequences section below for the full file list.

**Practical note on the adversarial threshold**: the current adversarial benchmark is 10 questions, so the pass rate is quantized to multiples of 0.1. A 0.999 threshold is behaviorally identical to the old 1.0 threshold at this suite size — 9/10 (0.90) still fails, 10/10 (1.0) still passes. The threshold change becomes practically meaningful once the benchmark suite grows large enough to represent a fractional rate (e.g. 999/1000). This was flagged explicitly during review and the decision was made anyway, on the basis that the config should already reflect the target policy ahead of the benchmark suite's future growth.

## Rationale

- 0.50 faithfulness allows a materially higher rate of ungrounded/hallucinated content to reach production than is acceptable for an enterprise RAG platform; 0.70 is a stricter, still-achievable floor.
- A literal 100% adversarial pass requirement has no tolerance for benchmark-level noise or edge-case ambiguity in the unanswerable-question set; 99.9% preserves the same practical bar today (see note above) while establishing the intended target policy for when the suite is larger.
- Not changed: the Unified Score formula and its weights (0.25R + 0.35Q + 0.25F − 0.10L − 0.05C), the 0.85/0.70 deploy/HITL bands, and `rag_kpis` (Context Precision/Recall, Answer Relevancy) — these were reviewed and found already appropriately set (Context Precision 0.75, Answer Relevancy 0.80, Context Recall 0.80 already match or exceed what was separately proposed).
- `slo_targets.recall_at_5` was separately lowered from 0.85 to 0.80 (alert-only, not a hard block, no governance-doc citation to update) — 0.85 was found ambitious for heterogeneous enterprise documents; kept as a stretch goal in `faithfulness_min`/documentation, not the alert floor.
- `slo_targets.pipeline_build_time_s` was separately raised from 300s to 600s (alert-only) — 5 min/1000 docs was optimistic given OCR/embedding provider variance.

## Consequences

- **Faithfulness < 0.70 is now the hard block, regardless of total score** — non-bypassable; supersedes ADR-004's 0.50 value.
- **Adversarial pass rate < 0.999 is now the hard block** — supersedes ADR-004's 1.0 value; practically unchanged at the current 10-question suite size (see note above).
- Enforcement is now genuinely centralized in `config/production/slo.yaml`, read via `app.core.config_loader.slo_config` in: `app/core/workflow.py` (`_route_after_evaluator`), `app/services/evaluation_service.py` (`get_deployment_gate`), `app/services/deployment_service.py` (module-level gate constants), `app/graph/nodes/deployer.py`, `app/routes/score.py`, `app/models/evaluation_run.py` (`is_deploy_eligible`), `app/services/optimizer_service.py` (autonomous loop stop condition), `app/services/evaluation_dispatch.py` (`adversarial_passed` persistence). This closes a pre-existing Rule 86 violation (10 independent hardcoded copies of the same threshold) as a side effect of this change.
- Two additional guardrail modules (`app/guardrails/output/hallucination_scorer.py`, `app/guardrails/scoring/unified_safety_score.py`) were updated to read the same config for consistency, but remain confirmed **not wired into any live route or LangGraph node** as of this ADR — a separate, pre-existing finding (`GuardrailPipeline` has zero callers outside its own module), not addressed by this change.
- Governance docs citing the old values as frozen/non-bypassable were updated alongside this ADR: `CLAUDE.md` §9, `rules/ai-safety.md`, `rules/workflow-contracts.md`, `rules/ai-guardrails.md`, `rules/evaluator-standards.md`.
- `observability/README.md` and `observability/alerts/autorag-alerts.yml` updated to add Faithfulness/Recall@5 alert tiers distinct from the deployment-time hard block (a warning tier at 0.75, a critical tier at 0.70 — approaching but not equal to the new 0.70 hard floor).

## See Also

- [ADR-004](004-unified-score.md) — original Unified Score gate and frozen-value declaration (amended by this ADR)
- [rules/evaluator-standards.md](../rules/evaluator-standards.md) Rule 11 — "Metric Weighting Requires Governance Review" (the rule this ADR satisfies)
- [rules/86-cost-latency-monitoring.md](../rules/86-cost-latency-monitoring.md) — Rule 86, "never hardcoded in Python" mandate this change also brings the codebase into compliance with
- `autorag-server/config/production/slo.yaml` — the real, loaded-at-startup source of truth
