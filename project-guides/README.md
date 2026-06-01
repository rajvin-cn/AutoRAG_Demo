# project-guides â€” Core Team Documentation

This folder contains essential guides for joining the team, setting up your environment, and understanding AutoRAG workflows.

## Quick Navigation

```
project-guides/
â”‚
â”œâ”€â”€ ONBOARDING.md                            # â­ START HERE â€” Day 1 setup + reading order
â”œâ”€â”€ AutoRAG_Complete_Infrastructure_Setup_Guide.md  # Full setup walkthrough (25 sections)
â””â”€â”€ Git_Branching_Strategy_and_Team_Workflow_Guide.md    # Git & PR workflow reference
```

## What Each File Does

| File | Purpose |
|------|---------|
| `ONBOARDING.md` | **â­ START HERE** â€” Join the team in 30 minutes. Covers: account setup, repo access, dev environment, first commit, reading order. |
| `AutoRAG_Complete_Infrastructure_Setup_Guide.md` | Comprehensive 25-section guide covering .claude/ setup, GitHub, local dev (Docker), Supabase, AWS, CI/CD, observability, security, and troubleshooting. |
| `Git_Branching_Strategy_and_Team_Workflow_Guide.md` | Detailed git workflow reference: branch model (development/testing/main), PR process, branch naming, merge strategy, common mistakes, troubleshooting. |

## Getting Started (New Team Member)

**Path to first commit:**
1. Read `ONBOARDING.md` (15 min)
2. Run `make setup` (5 min)
3. Skim `AutoRAG_Complete_Infrastructure_Setup_Guide.md` sections 1-5 (10 min)
4. Review `Git_Branching_Strategy_and_Team_Workflow_Guide.md` section 1-7 (10 min)
5. Ask Mahesh or Bhavesh for: GitHub org access, .env values, team assignment
6. Create your first feature branch and commit (refer to Git guide)

**Paths to knowledge:**
- **"What's the project?"** â†’ ONBOARDING.md section 1
- **"How do I set up locally?"** â†’ AutoRAG_Complete_Infrastructure_Setup_Guide.md section 5
- **"How do I branch and PR?"** â†’ Git_Branching_Strategy_and_Team_Workflow_Guide.md sections 1-5
- **"What are the rules?"** â†’ `.claude/CLAUDE.md` (master engineering contract)

## Related Docs

- [.claude/CLAUDE.md](./.claude/CLAUDE.md) â€” Engineering rules + 17 coding standards
- [.claude/PLAN.md](./.claude/PLAN.md) â€” 8-phase roadmap with team assignments
- [README.md](../README.md) â€” Full project documentation
