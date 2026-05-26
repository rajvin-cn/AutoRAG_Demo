# AutoRAG Architect v3.0 — ECR Module Outputs

output "backend_repository_url" {
  description = "ECR URL for the backend API image (push SHA-tagged images here)"
  value       = aws_ecr_repository.backend.repository_url
}

output "worker_repository_url" {
  description = "ECR URL for the LangGraph worker image"
  value       = aws_ecr_repository.worker.repository_url
}

output "backend_repository_arn" {
  description = "ARN of the backend ECR repository"
  value       = aws_ecr_repository.backend.arn
}

output "worker_repository_arn" {
  description = "ARN of the worker ECR repository"
  value       = aws_ecr_repository.worker.arn
}
