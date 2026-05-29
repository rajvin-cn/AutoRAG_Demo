# AutoRAG Architect — Security Scanning Layer

**Version**: v3.0 | **Updated**: 25-May-2026
**Owner**: Team 10 (Mahesh Kumar)

> This folder contains security scanning configs and policies.
> These run automatically in CI via `.github/workflows/security.yml`.
> They can also be run locally — see commands below.

---

## Tools in This Folder

| File | Tool | What It Catches |
|------|------|----------------|
| `.gitleaks.toml` | Gitleaks | Secrets, API keys, tokens committed to git |
| `bandit.yaml` | Bandit | Python SAST — insecure code patterns |
| `dependency-policy.md` | Policy doc | Rules for adding new packages |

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
npm audit --workspace=vscode-extension

# ── Run everything (mirrors CI security.yml) ─────────────────────────
make security                       # (after Makefile target is added)
```

---

## CI Integration

All checks run automatically via `.github/workflows/security.yml`:
- On every push and pull request
- On a daily schedule at 02:00 UTC (catches new CVEs in existing dependencies)

**Severity thresholds:**
- Gitleaks: any secret found = **block** (no threshold — zero tolerance)
- Bandit: HIGH severity = **block**; MEDIUM = **warning**
- pip-audit / npm audit: HIGH or CRITICAL CVE = **block**

---

## Adding New Packages

Before adding any new Python or Node package, read [`dependency-policy.md`](dependency-policy.md).

**Quick rule**: Run `pip-audit` or `npm audit` after adding. If it reports HIGH or CRITICAL, find an alternative or get lead approval.
