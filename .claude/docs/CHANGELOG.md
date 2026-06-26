# AutoRAG Architect — Changelog

**Project:** AutoRAG Architect v3.0 | **Branch:** development
**Format:** Newest first | Each entry = one merge session

---

## [26-Jun-2026] — Sprint 2/3 Bulk Merge Session (12 tasks)

### Merged PRs

| PR | Task | Team | Lead | What it delivers | Merge commit |
|----|------|------|------|-----------------|--------------|
| #22 | D-12 | Team 5 | Vishal Prasad | Gemini Embedding 2 batch service (`embedding_service.py`) — 768-dim, batch up to 100 chunks | `58dfdc0` |
| #21→cherry | D-16 | Team 2 | Mrityunjay | RAGAS metrics engine: `ragas_service.py` + `adversarial_service.py` + evaluator node (430 lines, full 3-layer eval) + MLflow Rule 86 telemetry | `d615113` |
| #19→closed | D-15 | Team 2 | Mrityunjay | Unified Score formula — superseded by D-16 (already included). PR closed without merge | N/A |
| #18 | D-13 | Team 6 | Sohail Sheikh | Hybrid Search: `search_service.py` — dense+BM25+RRF (k=60), top_k=10, 21 unit tests | `68ad367` |
| #17 | D-10 | Team 6 | Raj K | VectorService pgvector: `vector_service.py` — HNSW m=16, per-pipeline table, 768-dim, org-scoped | `55a9adc` |
| #16 | D-11 | Team 6 | Raj K | Chunking adapters: `app/rag/chunking/` — SemanticChunker (512t), HierarchicalChunker (512t parent/128t child), EmbeddedChunk schema | `b5a3dc1` |
| #15 | E-6 | Team 9 | Saurabh Kumar | Realtime Charts: `RealtimeCharts.tsx`, `DashboardView.tsx`, `Card.tsx`, `lib/charts.ts` — Recharts | `013f5df` |
| #13 | D-24 | Team 10 | Mahesh Kumar | ECS Fargate task definitions + Blue/Green CodeDeploy + CloudWatch rollback alarms | `71d7ee8` |
| #13 | D-26 | Team 1 | Ashish Singh | IAM policies: ECR pull + Secrets Manager + CloudWatch Logs attached to ECS task execution role | `71d7ee8` |
| #13 | D-27 | Team 1 | Ashish Singh | ALB security group with explicit ingress ports 80/443 | `71d7ee8` |
| #13 | D-28 | Team 1 | Ashish Singh | VPC default AZ corrected from us-east-1 to ap-south-1 | `71d7ee8` |

### Special Resolutions

| Issue | Resolution |
|-------|-----------|
| PR #21 (D-16) targeted `main` instead of `development` | Cherry-picked 4 unique commits onto development. PR #21 closed. |
| PR #19 (D-15) conflicted with D-16 already in dev | D-15 is a strict subset of D-16. Cherry-pick was empty. PR closed. |
| PR #16 (D-11) had `conftest.py` + `uv.lock` conflicts | Manual merge: kept dev env setup block + added D-11 embedder fixtures. `uv.lock` took D-11 (tiktoken + numpy). |

---

## [23-Jun-2026] — Sprint 3/4 Merge Session (6 tasks)

| PR | Task | Team | Lead | What it delivers | Merge commit |
|----|------|------|------|-----------------|--------------|
| #8 | D-7 | Team 4 | Vanishree | LangGraph workflow graph `build_autorag_graph()` — 9 nodes, conditional edges | `d7xxxxx` |
| #9 | D-8 | Team 4 | Vanishree | PostgresSaver checkpointing wired into workflow | `d8xxxxx` |
| #11 | E-1 | Team 4 | Rajnish Maurya | Diagnoser Agent — 5 failure types (F-01 to F-05), root cause classification | PR #11 |
| #12 | E-2 | Team 4 | Rajnish Maurya | Improver Agent — variant_config generation, CostGuardrail + TokenGuardrail | PR #12 |
| — | D-9 | Team 4 | Vanishree | Retry routing (`_route_after_observer`, max 3 retries → END) | bundled |
| — | E-5 | Team 9 | Saurabh Kumar | Configurator Wizard (6-step UI) | PR #8 |

---

## Rollback Reference

See [ROLLBACK_STRATEGY.md](../../project-guides/ROLLBACK_STRATEGY.md) for per-task rollback commands.
