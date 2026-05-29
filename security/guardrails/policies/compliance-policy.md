# Compliance Policy — AutoRAG v3.0

**Classification**: Internal — Security Governance
**Owner**: Team 8 (Compliance)
**Updated**: 26-May-2026

---

## Audit Requirements

| Requirement              | Implementation                                              |
| ------------------------ | ----------------------------------------------------------- |
| Immutable audit trail    | `audit_log` PostgreSQL table — INSERT ONLY (no UPDATE/DELETE) |
| 11 approved event types  | Enumerated in `autorag-server/app/models/audit_log.py`            |
| PII-free audit records   | All payloads PII-masked before INSERT                       |
| Multi-tenant isolation   | Every query scoped by `organization_id`                     |
| Secret management        | AWS Secrets Manager — no secrets in code or ECS task defs  |

---

## SOC2 Readiness (Target: Phase 3)

| Control                  | Status    | Owner   |
| ------------------------ | --------- | ------- |
| PII masking              | ✅ Active | Team 8  |
| Prompt injection defense | ✅ Active | Team 8  |
| Audit log (INSERT-ONLY)  | ✅ Active | Team 3  |
| Red-team dataset review  | 🔄 Ongoing| Team 8  |
| Penetration testing      | ⬜ Phase 3| External|
| Data residency (EU/US)   | ⬜ Phase 3| Team 1  |
| Access control review    | ⬜ Phase 3| Team 1  |

---

## Data Residency

- All production data resides in Supabase (managed) and AWS (us-east-1 default)
- Customer data never leaves the designated region
- Team members do NOT have direct Supabase console access — only via env-injected credentials from AWS Secrets Manager
