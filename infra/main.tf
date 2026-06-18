# Root Terraform config — composes all modules
# TODO (Team 10): fill backend block with real S3 bucket + DynamoDB table from bootstrap

terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  backend "s3" {
    # Get bucket name from: terraform -chdir=infra/bootstrap output state_bucket_name
    bucket         = "autorag-tf-state"
    key            = "autorag/terraform.tfstate"
    region         = "ap-south-1"
    dynamodb_table = "autorag-tf-lock"
    encrypt        = true
  }
}

provider "aws" {
  region = var.aws_region
}

module "vpc" {
  source      = "./modules/vpc"
  environment = var.environment
}

module "ecr" {
  source      = "./modules/ecr"
  environment = var.environment
}

module "alb" {
  source            = "./modules/alb"
  environment       = var.environment
  vpc_id            = module.vpc.vpc_id
  public_subnet_ids = module.vpc.public_subnet_ids
  certificate_arn   = var.certificate_arn
}

module "iam_core" {
  source      = "./modules/iam_core"
  environment = var.environment
}

module "ecs_fargate" {
  source                = "./modules/ecs_fargate"
  environment           = var.environment
  backend_image_url     = var.backend_image_url
  worker_image_url      = var.worker_image_url
  execution_role_arn    = module.iam_core.execution_role_arn
  private_subnet_ids    = module.vpc.private_subnet_ids
  alb_arn               = module.alb.alb_arn
}

variable "environment"       { type = string }
variable "certificate_arn"   { type = string }
variable "backend_image_url" { type = string }
variable "worker_image_url"  { type = string }

variable "aws_region" {
  type    = string
  default = "ap-south-1"
}
