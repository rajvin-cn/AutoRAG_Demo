# Module: ecr — ECR repositories for api + worker images
# TODO (Team 10): implement — Spec: .claude/specs/aws-infrastructure.md § ECR
# CRITICAL: immutable image tags only (no "latest" allowed in task defs)

variable "env" { type = string }

resource "aws_ecr_repository" "api" {
  name                 = "autorag-api-${var.env}"
  image_tag_mutability = "IMMUTABLE"
  # TODO: lifecycle policy (keep last 10 images), image scanning on push
}

resource "aws_ecr_repository" "worker" {
  name                 = "autorag-worker-${var.env}"
  image_tag_mutability = "IMMUTABLE"
}

output "api_repo_url"    { value = aws_ecr_repository.api.repository_url }
output "worker_repo_url" { value = aws_ecr_repository.worker.repository_url }
