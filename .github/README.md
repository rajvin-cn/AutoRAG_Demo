# .github — GitHub Workflows & CI/CD

This folder contains all GitHub Actions workflows that run automated tests, linting, security scanning, and deployment for every push and pull request.

## Structure

```
.github/
│
├── workflows/
│   ├── lint.yml             # Stage 1: ruff + mypy + ESLint (every push/PR)
│   ├── test.yml             # Stage 2-3: pytest + Vitest + integration (every push/PR)
│   ├── security.yml         # gitleaks + bandit + pip-audit (every push + daily)
│   ├── deploy.yml           # Stage 4-8: build → ECR → ECS → approval → production
│   ├── infra.yml            # terraform validate + plan (infra/** changes)
│   └── ...
│
└── (no other files in this folder)
```

## The 8-Stage CI/CD Gate Chain

Every commit must pass **all 8 stages** before reaching production:

| Stage | Name | Tools | On Failure |
|-------|------|-------|-----------|
| 1 | **Lint** | ruff, mypy, ESLint | Blocks merge |
| 2 | **Unit Tests** | pytest, Vitest | Blocks merge |
| 3 | **Integration** | pytest (real Supabase) | Blocks merge |
| 4 | **Build + ECR** | Docker, AWS ECR push | Blocks merge |
| 5 | **ECS Staging** | Deploy to staging | Blocks merge |
| 6 | **Smoke Test** | Query validation, score check | Blocks merge |
| 7 | **Manual Gate** | Human approval in GitHub | Blocks production |
| 8 | **ECS Production** | Blue/green deploy | Auto-rollback if needed |

## Getting Started

- **Making changes?** Push to feature branch (e.g., `feature/my-change`)
- **Creating PR?** All 8 stages run automatically — review the GitHub Actions tab
- **Merge blocked?** Fix lint/test failures, push again, stages re-run
- **Deploying to prod?** Requires explicit approval in Step 7 (manual gate)

## Key Rules

- **No force-push** to main or development (protected branches)
- **No merging without passing lint/tests** (GitHub branch protection)
- **Manual gate is required** — automatic deployments are disabled
- **Rollback is automatic** — if production errors spike (error_rate > 1%, p95 > 3s), ECS auto-reverts to previous version

## Related Docs

- [.claude/CLAUDE.md](./.claude/CLAUDE.md) — Engineering rules + 8-stage definition
- [.claude/rules/90-devops-deployment.md](./.claude/rules/90-devops-deployment.md) — Full CI/CD spec
- [project-guides/AutoRAG_Git_GitHub_Workflow_Guide.md](../project-guides/AutoRAG_Git_GitHub_Workflow_Guide.md) — Git workflow detail
