# KI-003 — RAGAS Faithfulness False Negative on a Correct Answer

| Field | Value |
| --- | --- |
| Severity | Low |
| Status | Investigating |
| Target Release | TBD |
| Owner | Unassigned |

## Summary

During Phase E1 live testing against the Attention-paper golden dataset, question ATT-014 received
a factually correct generated answer, but RAGAS's faithfulness judge scored it only 0.5 — below the
0.70 hard floor (ADR-011) — triggering a hard deployment block that bypassed the Observer/Diagnoser
loop entirely.

## Symptoms

ATT-014's answer ("Self-Attention: O(1), Recurrent: O(n)") was verified to exactly match the golden
dataset's `ground_truth_answer`, yet the run's `deployment_gate_reason` recorded
`"faithfulness_below_threshold"` and the graph routed straight to `END` per
`_route_after_evaluator`'s documented priority order.

## Impact

Low severity — this is the gate correctly enforcing a hard-block per its documented priority
ordering, not a crash or data-integrity issue. But it means a correct answer can still be judged
unfaithful by RAGAS, and it prevented this session's live test from reaching the intended
retry-zone path (Observer → Diagnoser → Improver), which is why the Phase E1 loop remains
statically-verified but not live-exercised.

## Root Cause

Not yet root-caused. RAGAS's faithfulness metric evaluates whether claims in the generated answer
are supported by the retrieved context — a low score despite a correct answer suggests either the
retrieved context for this question didn't contain an explicit statement supporting the numeric
complexity claims, or a RAGAS scoring quirk on short numeric/comparison answers. Needs a dedicated
investigation with the raw retrieved chunks for ATT-014, not assumed here.

## Workaround

None currently — this is a scoring/evaluation-quality issue, not something a caller can work around
per-request.

## Permanent Fix

Not yet scoped — pending root-cause investigation into the actual retrieved context vs. generated
answer for ATT-014 and whether this generalizes to other short, numeric, comparison-style answers.
