# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# AWS Infrastructure Architecture - AutoRAG Architect

This document outlines the cloud infrastructure architecture for **AutoRAG Architect** targeting **AWS ECS Fargate**.

---

## 1. Architectural Diagram (Logical Flow)

```mermaid
graph TD
    Client[Next.js Frontend] -->|HTTPS| ALB[Application Load Balancer]
    ALB -->|Route /api/*| ECS_API[ECS Fargate: FastAPI Service]
    ALB -->|Route /*| S3_Static[S3 Static Website Hosting]

    subgraph VPC [Private AWS VPC]
        ECS_API -->|Read/Write System State| RDS[(RDS PostgreSQL)]
        ECS_API -->|Read/Write Vectors| Qdrant[(Qdrant Vector Database)]
        ECS_API -->|Queue Jobs| Redis[(Amazon ElastiCache Redis)]
        ECS_API -->|Store Raw Documents| S3_Docs[S3 Ingestion Bucket]
    end

    ECR[Amazon Elastic Container Registry] -->|Deploy Images| ECS_API
```

---

## 2. Infrastructure Component Specifications

### VPC Network Design

- **CIDR Block**: `10.0.0.0/16`
- **Subnets**:
  - 2x Public Subnets (For ALB, Internet Gateway route).
  - 2x Private Subnets (For ECS Fargate tasks, ElastiCache, RDS, and Qdrant).
- **Endpoints**: VPC S3 Endpoint active to avoid NAT translation charges during ingestion.

### Compute: AWS ECS Fargate

- **Launch Type**: Fargate (Stateless, serverless orchestration).
- **Cluster**: `autorag-prod-cluster`
- **Task CPU**: `1.0 vCPU` minimum per agent worker task.
- **Task Memory**: `2 GB` RAM minimum per agent worker task.
- **Auto-Scaling**: Out scale on average CPU utilization `> 70%` or memory utilization `> 80%`.

### Persistent Data Stores

- **RDS PostgreSQL**: Engine version 15.x, Multi-AZ active for production, automated daily snapshot backups.
- **Qdrant Vector Database**: Set up as highly available EC2 cluster within private subnets, running behind internal NLB (Network Load Balancer) on port `6333`.
- **ElastiCache Redis**: Stateless cluster serving as the task queue for Celery agents and LangGraph checkpoint state caching.

---

## 3. Deployment Safety & Secrets

- **AWS Secrets Manager**: All credentials, Anthropic API keys, and OpenAI keys are fetched dynamically by tasks at startup. **No secrets are stored inside Terraform files or YAML manifests.**
- **IAM Core**: ECS tasks are bound to distinct, minimal execution roles (`autorag-ecs-execution-role`) following the principle of least privilege.
