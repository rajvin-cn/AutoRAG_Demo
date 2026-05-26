# AutoRAG Architect v3.0 — Bootstrap Outputs
# These ARNs are referenced by other Terraform modules (ecs_fargate, iam_core)

output "secret_arn_supabase_url" {
  description = "ARN of the Supabase URL secret in Secrets Manager"
  value       = aws_secretsmanager_secret.supabase_url.arn
}

output "secret_arn_supabase_key" {
  description = "ARN of the Supabase key secret in Secrets Manager"
  value       = aws_secretsmanager_secret.supabase_key.arn
}

output "secret_arn_supabase_db_url" {
  description = "ARN of the Supabase DB URL secret in Secrets Manager"
  value       = aws_secretsmanager_secret.supabase_db_url.arn
}

output "secret_arn_gemini_api_key" {
  description = "ARN of the Gemini API key secret in Secrets Manager"
  value       = aws_secretsmanager_secret.gemini_api_key.arn
}

output "secret_arn_kimi_api_key" {
  description = "ARN of the KiMi API key secret in Secrets Manager"
  value       = aws_secretsmanager_secret.kimi_api_key.arn
}

output "secret_arn_cohere_api_key" {
  description = "ARN of the Cohere API key secret in Secrets Manager"
  value       = aws_secretsmanager_secret.cohere_api_key.arn
}
