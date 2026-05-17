# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create ECS Service Skill

## Purpose

Deploy and scale AutoRAG components on AWS ECS Fargate.

## Task Sizing (v1.1)

- **autorag-api**: 1 vCPU / 2 GB RAM (Min: 2, Max: 10).
- **autorag-worker**: 2 vCPU / 4 GB RAM (Min: 2, Max: 20).
- **autorag-qdrant**: 2 vCPU / 8 GB RAM (EFS-backed).

## Requirements

- **Auto-scaling**: Scale out if `CPU > 70%` for 5 minutes.
- **Service Discovery**: Internal gRPC/HTTP communication between nodes.
- **Logging**: Mandatory `awslogs` driver targeting CloudWatch.

## Anti-Patterns

- **Under-Sizing**: Using 0.5 vCPU for the Worker (causes Celery timeout).
- **Static Tasks**: Running with a fixed task count in production.
