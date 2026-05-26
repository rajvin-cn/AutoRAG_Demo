# Module: ecs_fargate — ECS cluster, task definitions, services, CodeDeploy Blue/Green
# TODO (Team 10): implement — Spec: .claude/specs/aws-infrastructure.md § ECS
# CRITICAL: image tags must be immutable SHA — never "latest"
# Blue/Green: CodeDeploy + ALB weight swap; 10-min canary window
# Auto-rollback: error_rate > 1% or p95 > 3s triggers revert

variable "env"               { type = string }
variable "cluster_name"      { type = string; default = "autorag-cluster" }
variable "api_image"         { type = string }   # ECR URL + immutable SHA tag
variable "worker_image"      { type = string }   # ECR URL + immutable SHA tag
variable "execution_role_arn" { type = string }
variable "private_subnet_ids" { type = list(string) }
variable "alb_arn"            { type = string }

resource "aws_ecs_cluster" "main" {
  name = "${var.cluster_name}-${var.env}"
  # TODO: container_insights = enabled
}

# TODO: aws_ecs_task_definition for api (FastAPI + Uvicorn)
# TODO: aws_ecs_task_definition for worker (LangGraph + Redis consumer)
# TODO: aws_ecs_service (api) with deployment_controller = CODE_DEPLOY
# TODO: aws_ecs_service (worker)
# TODO: aws_codedeploy_app, aws_codedeploy_deployment_group (Blue/Green)
# TODO: CloudWatch alarms for rollback triggers

output "cluster_arn" { value = aws_ecs_cluster.main.arn }
