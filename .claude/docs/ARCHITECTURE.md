# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

# System Architecture — AutoRAG v1.1

## 5-Layer Platform Model

1.  **Layer 1: Dashboard**: Next.js 14 + Recharts (20 screens).
2.  **Layer 2: API Service**: FastAPI (14 REST endpoints).
3.  **Layer 3: Task Queue**: Celery + Redis + **LangGraph** (State Machine).
4.  **Layer 4: Agents**: 9 Specialized Python Agent Modules.
5.  **Layer 5: Data Layer**: PostgreSQL (Metadata/Checkpoints), Qdrant (Vectors), MinIO (Files).

## Orchestration: 9-Agent LangGraph

The system uses a stateful DAG with explicit conditional edges:

- **Query Rewriter**: Normalizes input.
- **Ingestion**: Advanced chunking (3 strategies).
- **Builder**: Qdrant indexing.
- **Context Compressor**: Fixes overflow.
- **Evaluator**: 3-layer scoring.
- **Observer**: Drift detection.
- **Diagnoser**: 5-type failure classification.
- **Improver**: Variant generation.
- **Deployer**: ECS Fargate blue/green.

## Key Data Flows

1.  **Build Flow**: Configurator -> Ingestion -> Builder.
2.  **Improvement Flow**: Evaluator -> Observer -> Diagnoser -> Improver -> Approval -> Deployer.
3.  **Query Flow**: Query Rewriter -> Retrieval -> Context Compressor -> Generation.

## Deployment Topology

- **Dev**: Docker Compose.
- **Prod**: AWS ECR + ECS Fargate (v1.1) + RDS + ElastiCache.
