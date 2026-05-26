# Module: iam_core — ECS task execution role + least-privilege policies
# TODO (Team 10): implement — Spec: .claude/specs/aws-infrastructure.md § IAM
# No broad wildcard permissions — least-privilege only

variable "env" { type = string }

resource "aws_iam_role" "ecs_task_execution" {
  name = "autorag-ecs-execution-${var.env}"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Principal = { Service = "ecs-tasks.amazonaws.com" }, Action = "sts:AssumeRole" }]
  })
}

# TODO: attach AmazonECSTaskExecutionRolePolicy
# TODO: inline policy for Secrets Manager access (specific secret ARNs only)
# TODO: inline policy for CloudWatch Logs, ECR pull

output "execution_role_arn" { value = aws_iam_role.ecs_task_execution.arn }
