# AutoRAG Architect v3.0 — Bootstrap Variables

variable "aws_region" {
  description = "AWS region to deploy into"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Deployment environment: dev | staging | production"
  type        = string
  validation {
    condition     = contains(["dev", "staging", "production"], var.environment)
    error_message = "environment must be one of: dev, staging, production"
  }
}

variable "project_name" {
  description = "Project identifier used in resource names"
  type        = string
  default     = "autorag"
}

variable "supabase_url" {
  description = "Supabase project URL (stored in Secrets Manager)"
  type        = string
  sensitive   = true
}

variable "supabase_key" {
  description = "Supabase service role key (stored in Secrets Manager)"
  type        = string
  sensitive   = true
}

variable "supabase_db_url" {
  description = "Supabase PostgreSQL connection string (stored in Secrets Manager)"
  type        = string
  sensitive   = true
}

variable "gemini_api_key" {
  description = "Google Gemini API key (stored in Secrets Manager)"
  type        = string
  sensitive   = true
}

variable "kimi_api_key" {
  description = "KiMi K2.6 API key — LLM fallback (stored in Secrets Manager)"
  type        = string
  sensitive   = true
}

variable "cohere_api_key" {
  description = "Cohere Rerank v3 API key (stored in Secrets Manager)"
  type        = string
  sensitive   = true
}
