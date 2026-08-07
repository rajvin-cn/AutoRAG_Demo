# 🔒 AutoRAG Architect — Security & Scanning

*File created by Mahesh Kumar, Project Lead.*

**Version**: v4.0 | **Updated**: 07-Aug-2026 (corrected jailbreak/injection dataset status — see below)  
**Owner**: Team 8 (Compliance / Security)

> This folder contains security scanning configs, dependency policies, and AI safety guardrails.
> Security scans run automatically in CI via `.github/workflows/security.yml`.
> AI guardrails protect the LLM pipeline with input/output validation and PII masking.
> They can also be run locally — see commands below.

## 📋 Table of Contents

1. [What's in This Folder](#tools-in-this-folder)
2. [Running Locally](#running-locally)
3. [CI Integration](#ci-integration)
4. [Adding New Packages](#adding-new-packages)
5. [AI Guardrails](#-ai-guardrails)
6. [Related Documentation](#-related-documentation)

---

## Tools in This Folder

| File | Tool | What It Catches |
|------|------|----------------|
| `.gitleaks.toml` | Gitleaks | Secrets, API keys, tokens committed to git |
| `bandit.yaml` | Bandit | Python SAST — insecure code patterns |
| `dependency-policy.md` | Policy doc | Rules for adding new packages |
| `guardrails/` | **Folder** | AI safety governance, policies, adversarial test datasets |
| `guardrails/policies/` | Policy files | PII masking, hallucination, compliance rules |
| `guardrails/test-datasets/` | Test data | Adversarial Q&A (10-question hallucination gate) — plus DRAFT jailbreak/injection red-team datasets (added 03-Aug-2026, pending Team 8 review), see `guardrails/README.md` |

---

## Running Locally

```bash
# ── Secret Scanning (gitleaks) ────────────────────────────────────────
# Install: https://github.com/gitleaks/gitleaks#installation
gitleaks detect --source . --config security/.gitleaks.toml

# ── Python SAST (bandit) ──────────────────────────────────────────────
cd autorag-server
uv run bandit -r app -c ../security/bandit.yaml

# ── Python Dependency Vulnerabilities ────────────────────────────────
cd autorag-server
uv run pip-audit                    # checks all installed packages

# ── Node Dependency Vulnerabilities ──────────────────────────────────
npm audit --workspace=autorag-client      # checks frontend packages
# (vscode-extension workspace removed 17-Jul-2026 -- F-10 backlog, scaffold
#  had zero real dependencies; recreate this line if the workspace returns)

# ── Run everything (mirrors CI security.yml) ─────────────────────────
make security                       # runs bandit + gitleaks (root Makefile)
```

---

## CI Integration

All checks run automatically via `.github/workflows/security.yml`:
- On every push and pull request
- On a daily schedule at 02:00 UTC (catches new CVEs in existing dependencies)

**Severity thresholds (corrected 07-Aug-2026, verified against the real `.github/workflows/security.yml`):**
- Gitleaks: any secret found = **block** (no threshold — zero tolerance)
- Bandit: `--severity-level medium --confidence-level medium`, no `continue-on-error` — blocks on **any** MEDIUM-or-higher finding at MEDIUM-or-higher confidence. Previously documented as "HIGH = block, MEDIUM = warning" — no such two-tier split exists in the real CI config
- pip-audit: no severity flag and no `continue-on-error` on this step — Bandit's own default behavior means it blocks on **any** known CVE, not just HIGH/CRITICAL as previously documented. A real, current implication: a code-level audit this session found 16 known CVEs across 9 backend packages (`verification/qa/MVP_TEST_CASES.md` Part #36) — if that count is accurate, this CI job is very likely failing on every run today, not selectively gating on severity
- **npm audit does not run in CI at all** — `security.yml` has exactly 3 jobs (gitleaks, bandit, pip-audit); frontend dependency scanning is a local-only command (see "Running Locally" above), not part of the automated pipeline. Previously implied to run automatically alongside the others — corrected

---

## Adding New Packages

Before adding any new Python or Node package, read [`dependency-policy.md`](dependency-policy.md).

**Quick rule**: Run `pip-audit` or `npm audit` after adding. If it reports HIGH or CRITICAL, find an alternative or get lead approval.

---

## 🛡️ AI Guardrails

The `guardrails/` folder contains governance policies and test datasets for the LLM pipeline:

| Folder | Purpose |
|--------|---------|
| `guardrails/policies/` | Enforce PII masking, hallucination detection, compliance rules |
| `guardrails/test-datasets/` | Adversarial Q&A (10 unanswerable questions) — plus DRAFT jailbreak/injection red-team datasets (`jailbreak-prompts.json`, `injection-prompts.json`, added 03-Aug-2026, pending Team 8 review, explicitly not a substitute for dedicated security review), see `guardrails/README.md` |

**Implementation**: The 3-layer runtime pipeline is in `autorag-server/app/guardrails/`:
- **Input layer**: PII detection + masking, prompt injection detection
- **Retrieval layer**: Source validation, poisoning detection
- **Output layer**: Hallucination scoring, moderation, citation validation

See [.claude/rules/ai-guardrails.md](../.claude/rules/ai-guardrails.md) for mandatory safety rules.

---

## 📚 Related Documentation

| Need... | Read... |
|---------|---------|
| **AI safety policies** | [../.claude/rules/ai-guardrails.md](../.claude/rules/ai-guardrails.md) |
| **Deployment security** | [../.claude/rules/deployment-policies.md](../.claude/rules/deployment-policies.md) |
| **Backend guardrails implementation** | [../autorag-server/app/guardrails/](../autorag-server/app/guardrails/) |
| **Governance contracts** | [../.claude/CLAUDE.md](../.claude/CLAUDE.md) |
| **Architecture overview** | [../architecture/README.md](../architecture/README.md)
