# Runbook: PII Incident (Unmasked PII Detected)

**Alert**: Custom — triggered by PII detection audit log entries
**Severity**: Critical (compliance)
**Auto-rollback**: Immediate — pipeline blocked until PII path audited
**Owner**: Team 7 (PII Masking) + Team 8 (Security/Compliance)

---

## Trigger Conditions

- `audit_log` entry with `event_type = pii_detected` where `masked = false`
- `GraphState` checkpoint contains raw email, phone, access token, or credential
- `/api/v1/security` endpoint reports PII detection count > 0 with `masked=false`
- Guardrail Rule 6 fires: PII enters LangGraph state unmasked

---

## Symptoms

- `/security` dashboard shows PII Detections with `masked=false` column
- Ingestion Agent logs: `[WARN] PII detected in chunk BEFORE masking`
- Evaluation runs failing with `guardrail_blocked=True` and `guardrail_block_reason: pii_in_state`
- Supabase Vector rows contain un-anonymized content (email `@` or phone patterns)

---

## Immediate Containment (Do First)

### Step 1 — Block the affected pipeline
```bash
curl -X POST http://localhost:8000/api/v1/pipelines/{pipeline_id}/pause \
  -H "X-Trace-ID: <x_trace_id>"
```

### Step 2 — Identify scope
```sql
-- Find which chunks contain unmasked PII
SELECT chunk_id, source_uri, created_at
FROM audit_log
WHERE event_type = 'pii_detected'
  AND metadata->>'masked' = 'false'
  AND created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;
```

### Step 3 — Isolate affected vector tables
Affected tables follow the naming convention `autorag_{pipeline_id}_{version}`.
Do NOT delete — rename and quarantine:
```sql
ALTER TABLE autorag_{pipeline_id}_{version}
  RENAME TO autorag_{pipeline_id}_{version}_QUARANTINED;
```

---

## Diagnosis Steps

### Step 4 — Trace the PII entry point
Check the Ingestion Agent node in the execution trace:
```bash
curl http://localhost:8000/api/v1/jobs/{job_id}
# Look for execution_trace[0].node = "ingestion" and status = "success"
# If PII was detected AFTER ingestion, the masking step was bypassed
```

### Step 5 — Identify the PII type
From `audit_log.metadata.pii_types`:
- `email` — email address leaked
- `phone` — phone number leaked
- `credential` — API key or token leaked
- `name` — personal name leaked

### Step 6 — Verify masking functions
The canonical PII masking function is `app.guardrails.input.pii_detector.mask_pii()`
(a thin async wrapper over the pure-Python engine in `app.services.pii_engine`):
```python
from app.guardrails.input.pii_detector import mask_pii
# Verify this is called BEFORE any Supabase write
```

---

## Resolution

| Issue | Action |
|-------|--------|
| Masking function not called | Add `mask_pii_in_chunks()` call before `builder` node write |
| Masking pattern missed new PII type | Update PII regex in `security/guardrails/policies/pii-policy.md` |
| PII in checkpoints | Clear LangGraph `checkpoints` table entries for the affected `thread_id` |
| PII in Supabase Vector | Drop quarantined table and re-ingest with masking fixed |

---

## Escalation

- Any PII breach: Notify Mahesh Kumar + Bhavesh Patel immediately
- If customer PII: Notify legal/compliance team within 1 hour
- If credentials leaked: Rotate all API keys immediately (AWS Secrets Manager)

---

## Post-Incident

1. Write `audit_log` entry: `event_type = pii_incident_resolved` with scope, resolution, reviewer
2. Update `security/guardrails/policies/pii-policy.md` with new PII pattern if applicable
3. Add PII type to `security/guardrails/test-datasets/adversarial-qa.json` test set
4. Run full re-ingestion of affected pipeline with masking verified
5. Confirm `PII_MASKING_ENABLED=true` in all non-local environments
