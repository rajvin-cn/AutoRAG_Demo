# ADR-003: AWS ECS Fargate over Kubernetes (Phase 1)

*File created by Mahesh Kumar, Project Lead.*

**Status**: Accepted | **Date**: 05-Jul-2026
**Deciders**: Mahesh Kumar

## Decision

Use AWS ECS Fargate (serverless containers) for all backend and LangGraph worker deployments in Phase 1, deferring Kubernetes (EKS) to a future phase.

## Rationale

- Fargate eliminates node management overhead — no EC2 fleet patching, no cluster autoscaler tuning — reducing operational burden for a 28-engineer team focused on RAG quality
- Blue/Green deployments via ALB target group weight swaps are natively supported and integrate directly with the Deployer agent's rollback logic
- AWS-native observability: Prometheus + Grafana provide application-level metrics on ECS; AWS CloudWatch handles container log aggregation natively via the `awslogs` log driver (no sidecar required)
- ECS task definitions provide sufficient isolation between the FastAPI service and LangGraph worker tasks without the complexity of Kubernetes namespaces and RBAC

## Consequences

- Kubernetes-specific tooling (Helm, kubectl, Istio) is out of scope for Phase 1
- Container images must use immutable SHA tags in ECR — no `latest` tags in task definitions
- Secrets must come from AWS Secrets Manager injected at task launch — never baked into task definition YAML
- EKS migration becomes eligible only if compute/memory saturation sustained over 30 days at scale
- **Corrected 26-Jul-2026**: the "FastAPI service and LangGraph worker tasks" isolation described in
  the rationale above was the original Phase 1 target topology; the real, current deployment runs
  LangGraph in-process inside the single FastAPI ECS service via `BackgroundTasks` — a separate
  LangGraph worker ECS task does not exist yet (see `.claude/MEMORY.md` L-015). This does not change
  the Fargate-over-Kubernetes decision itself, only the task-topology detail.

## See Also

- [rules/90-devops-deployment.md](../rules/90-devops-deployment.md) — CI/CD gate chain
- [specs/aws-infrastructure.md](../specs/aws-infrastructure.md) — ECS topology detail
- [specs/deployment.md](../specs/deployment.md) — Blue/Green runbook
- [adr/007-observability-stack.md](007-observability-stack.md) — why CloudWatch is used for logs (not Loki); Prometheus + Grafana for metrics

