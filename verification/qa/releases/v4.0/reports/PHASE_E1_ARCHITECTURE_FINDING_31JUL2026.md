# Architecture Finding — The LangGraph Improvement Loop Predates OptimizerService and Is Not the Authoritative Versioning Path

*File created by Mahesh Kumar, Project Lead.*

**Status**: Investigation only. No code changes made as a result of this document. Written per explicit
instruction before any further Phase E1 implementation is attempted.

## Summary

An initial Phase E1 implementation (make `improver_node` create a real `pipeline_versions` row and loop
back through `ingestion` under the new version) was built, then reverted after static review found it
violated a real, documented architectural contract: `GraphState.pipeline_version` is explicitly marked
`# API boundary — read-only for all nodes` in `app/core/state.py`'s field-ownership table. No node,
including Improver, owns this field.

Investigating *why* the graph's `improver → ingestion` loop-back edge exists despite this contract led to
three confirmed facts:

## Finding 1 — `pipeline_version` is only ever set at a fresh API dispatch boundary

Every real call site that sets `GraphState.pipeline_version` does so via `initial_state(pipeline_version=...)`
at the start of a **new** graph invocation — never as a mutation of an already-running graph's state:
- `app/routes/evaluate.py:131` — plain evaluation dispatch
- `app/services/optimizer_service.py:187` (`prepare_apply_improvement`) — real "Apply Improvement" dispatch,
  using the version `create_version()` just created
- `app/services/optimizer_service.py:286` (`dispatch_and_await_evaluation`) — real optimization-loop
  iteration dispatch, using the pipeline's current version

No code path anywhere mutates `pipeline_version` mid-run. This is consistent, not incidental.

## Finding 2 — `OptimizerService.run_optimization_loop` already implements the real, correct multi-execution loop

`POST /pipelines/{pipeline_id}/optimize` (`app/routes/pipelines.py:518-545`) is a real, explicit,
authenticated API endpoint that dispatches `OptimizerService.run_optimization_loop` as a background task.
That method already does, correctly, across **separate** graph executions:
evaluate → apply best real candidate (real `create_version()` call, real new `pipeline_versions` row) →
re-evaluate (fresh graph dispatch under the new version) → repeat, with honest, real stop conditions
(`target_reached`, `blocked_faithfulness`, `hitl_required`, `no_candidates`, `no_improvement`,
`max_iterations_reached`). This is not a manual-only UI action — it is a real, callable, bounded
autonomous loop. It is simply not currently invoked automatically from a plain `POST /evaluate` call.

## Finding 3 — the in-graph `improver → ingestion` edge is legacy, not intentional

`git log --follow` on `app/core/workflow.py` shows the file originated 29-May-2026 as a bare skeleton
(`NotImplementedError` stubs, `# TODO(Team X): Implement in app/graph/nodes/...`). The real Improver node
and this loop-back edge were implemented via commit `9b1f10d` ("feat(E-2/E-3): implement Improver agent"),
well before `OptimizerService` existed — that service's own code identifies itself as "Version 4" work
(20-Jul-2026). The loop-back edge was never revisited or reconciled once the newer, correct,
real-versioning system was built alongside it.

**Additional finding, checked before concluding the edge is purely dead**: `app/routes/improve.py`
(the UI's `/improve` page data source) reads `improver_candidates` from
`evaluation_runs.agent_execution_metadata` — data that is already complete the moment `improver_node`
returns, **before** any loop-back occurs. The loop-back does not contribute to populating anything the
current UI reads. This rules out "the loop-back exists to feed the Improver UI" as a hidden purpose.

## The Real Tradeoff Still Open

Removing the `improver → ingestion` edge is not purely a cleanup with no product impact. Today, a single
`POST /evaluate` call that lands in the retry zone (score < 0.70) gets **up to 3 automatic in-graph retry
attempts** (chunk-overwrite bug notwithstanding) within that one API call, before the graph terminates.
If the edge is simply removed with nothing replacing it, a plain `/evaluate` call would produce exactly
one evaluation attempt — any further improvement would require a separate, explicit
`POST /pipelines/{id}/optimize` call. That is a real, user-visible behavior change, not an invisible
internal refactor, and should be weighed explicitly rather than assumed acceptable.

## Conclusion

The intended architecture (supported by all three findings) is:

```
Evaluation Graph (single pipeline_version, immutable for the run)
    ingestion -> query_rewriter -> builder -> compressor -> evaluator
        -> observer -> diagnoser -> improver -> END

                                    (separately, real, already-implemented)

OptimizerService.run_optimization_loop  (POST /pipelines/{id}/optimize)
    apply best real candidate -> create_version() -> dispatch NEW graph
    -> re-evaluate -> compare -> repeat / stop
```

The graph itself was never meant to own pipeline-version lifecycle management — `OptimizerService`
already is that owner, correctly. The `improver → ingestion` edge is legacy from before that service
existed and was never reconciled, not a second, intentionally-parallel versioning mechanism.

## Recommendation (not yet actioned)

Do not modify graph routing yet. The open question is narrower than originally scoped: **how, if at all,
should the graph hand off to `OptimizerService` once Improver completes**, given that removing the
loop-back changes real, current retry behavior for plain `/evaluate` callers. Options to weigh in a
follow-up decision (not decided here):
1. End the graph at `improver → END` as-is, accept the retry-count behavior change, document it as a
   known v4 limitation, and treat "chain into `/optimize` automatically" as a v5 item.
2. End the graph at `improver → END`, but have the `/evaluate` dispatch path itself fire a background
   call to `OptimizerService.run_optimization_loop` when the run lands in the retry zone — preserving
   today's "automatic retry" user experience while using the correct, real versioning mechanism.
3. Something else, if further investigation surfaces a reason not yet found.

This document exists to prevent re-making the same wrong assumption (that Improver should own version
creation) in a future session.
