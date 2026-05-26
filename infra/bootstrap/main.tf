# Bootstrap — one-time setup: S3 remote state + DynamoDB lock
# TODO (Team 10): fill account-specific values before applying
# Run ONCE by leads only: terraform init && terraform apply

terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
}

provider "aws" {
  region = var.aws_region
}

resource "aws_s3_bucket" "tf_state" {
  # TODO: enable versioning, AES256 encryption, block public access
  bucket = var.state_bucket_name
}

resource "aws_dynamodb_table" "tf_lock" {
  name         = var.lock_table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "LockID"
  attribute { name = "LockID"; type = "S" }
}

variable "aws_region"        { type = string; default = "ap-south-1" }
variable "state_bucket_name" { type = string }
variable "lock_table_name"   { type = string; default = "autorag-tf-lock" }
