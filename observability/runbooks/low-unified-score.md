# Runbook: Low Unified Score (< 0.85)

**Alert**: `UnifiedScoreDrop`
**Severity**: Warning (< 0.85) | Critical (< 0.70)
**Auto-rollback**: Yes if score drops > 0.10 in 10-minute canary window
**Owner**: Team 2 (Evaluator) + Team 4 (Agents)

---

## Trigger Conditions

- `autorag_unified_score < 0.85` for 5 minutes
- Score = `0.25×Recall + 0.35×Quality + 0.25×Faithfulness - 0.10×Latency - 0.05×Cost`

---

## Symptoms

- Grafana: Unified Score panel shows red (< 0.85) for current pipeline
- HITL approval queue has entries awaiting review (score 0.70–0.84)
- Deployer Agent blocked — logs show `deploy_status: blocked_low_score`
- MLflow experiment run shows `unified_score < 0.85` for recent run

---

## Diagnosis Steps

### Step 1 — Identify which component dropped

Check RAGAS sub-metrics in MLflow or `/api/v1/evaluate/{run_id}`:

| Metric | Min Target | If Below |
|--------|-----------|----------|
| Faithfulness | 0.50 (hard floor) | Hard block — see faithfulness section |
| Answer Relevancy | 0.80 | Retrieval or generation issue |
| Context Recall | 0.80 | Chunking or embedding issue |
| Context Precision | 0.75 | Reranking issue |
| Recall@5 | 0.85 | Dense/hybrid search issue |

### Step 2 — Run Diagnoser Agent
```bash
curl -X POST http://localhost:8000/api/v1/diagnose \
  -H "Content-Type: application/json" \
  -d '{"pipeline_id": "<id>", "x_trace_id": "<trace>"}'
```

The Diagnoser classifies into 5 failure types:
- F-01: Retrieval failure
- F-02: Hallucination
- F-03: Latency regression
- F-04: Cost explosion
- F-05: Prompt injection

### Step 3 — Check chunking strategy
If Context Recall < 0.80: the chunk boundaries may be splitting key information.
Try switching from `semantic` to `hierarchical` chunking in the Configurator.

### Step 4 — Check embedding quality
Verify Gemini Embedding 2 is active (not falling back to a local embedding):
```bash
grep "embedding_model" autorag-server/.env.dev
```

---

## Resolution by Score Range

| Score | Action |
|-------|--------|
| 0.70–0.84 | HITL required. Notify Mahesh / Bhavesh via SendGrid + Twilio for manual approval |
| < 0.70 | Hard block. Trigger Improver Agent to generate variant_config |
| Faithfulness < 0.50 | Hard block regardless of score. Do not override. |

### Trigger Improver Agent
```bash
curl -X POST http://localhost:8000/api/v1/improve \
  -H "Content-Type: application/json" \
  -d '{"pipeline_id": "<id>", "failure_type": "F-01", "x_trace_id": "<trace>"}'
```

---

## Escalation

- Score < 0.70 for > 30 min: Page Team 2 lead (Mrityunjay)
- Faithfulness hard block persists after Improver: Page Mahesh Kumar (Team 10)
- If adversarial_pass_rate < 1.0 co-occurs: Treat as F-02 hallucination incident

---

## Post-Incident

1. Log root cause in `audit_log` (event type: `low_score_incident`)
2. Update adversarial test set if new failure pattern found
3. Run `post_pr_update.py` to confirm TASK_TRACKER.md reflects any task changes
