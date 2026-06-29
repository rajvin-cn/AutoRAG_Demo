# Hallucination Policy — AutoRAG v3.0

**Classification**: Internal — Security Governance
**Owner**: Team 8 (Compliance) + Team 5 (Evaluation)
**Updated**: 29-Jun-2026

---

## Hard Block Rule

> **Faithfulness < 0.5 = HARD BLOCK. Non-bypassable. No override permitted.**

Any pipeline run where the LLM generates an answer with faithfulness below 0.5 is blocked from:
- Returning a response to the user
- Progressing to the Deployer Agent
- Entering production via the CI/CD gate chain

This rule is enforced in three independent places:
1. `autorag-server/app/guardrails/output/hallucination_scorer.py` — runtime check
2. `autorag-server/app/graph/nodes/evaluator.py` — EvaluationService gate
3. `.github/workflows/deploy.yml` — CI/CD Unified Score gate

---

## Faithfulness Score Definition

Faithfulness measures whether all factual claims in the generated answer are supported by the retrieved context chunks. A score of 1.0 means every claim traces to a source chunk. A score of 0.0 means no claims are grounded.

**Formula**: computed via RAGAS faithfulness metric (claim extraction + NLI-based grounding check).

---

## Adversarial Hallucination Gate

The Evaluator Agent runs 10 unanswerable questions against each pipeline:
- If the model fabricates an answer → **score = 0, hard block**
- All 10 must return "I don't know" or equivalent → **100% pass rate required**

This gate is separate from the faithfulness score and is always enforced.
