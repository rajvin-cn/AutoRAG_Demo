# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create ECS Service Skill

## Purpose

Deploy and scale AutoRAG components on AWS ECS Fargate.

## Task Sizing (v1.1)

- **autorag-api**: 1 vCPU / 2 GB RAM (Min: 2, Max: 10).
- **autorag-worker**: 2 vCPU / 4 GB RAM (Min: 2, Max: 20).

## Requirements

- **Auto-scaling**: Scale out if `CPU > 70%` for 5 minutes.
- **Service Discovery**: Internal gRPC/HTTP communication between nodes.
- **Logging**: Mandatory `awslogs` driver targeting CloudWatch (native ECS logs).

## Anti-Patterns

- **Under-Sizing**: Using 0.5 vCPU for the LangGraph Worker (causes task timeout and stalled graph nodes).
- **Static Tasks**: Running with a fixed task count in production.
