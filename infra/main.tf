# Root Terraform config — composes all modules
# TODO (Team 10): fill backend block with real S3 bucket + DynamoDB table from bootstrap

terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  backend "s3" {
    # TODO: bucket, key, region, dynamodb_table from bootstrap outputs
    bucket         = "<state-bucket-name>"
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
  source = "./modules/vpc"
  env    = var.env
}

module "ecr" {
  source = "./modules/ecr"
  env    = var.env
}

module "alb" {
  source            = "./modules/alb"
  env               = var.env
  vpc_id            = module.vpc.vpc_id
  public_subnet_ids = module.vpc.public_subnet_ids
  certificate_arn   = var.certificate_arn
}

module "iam_core" {
  source = "./modules/iam_core"
  env    = var.env
}

module "ecs_fargate" {
  source               = "./modules/ecs_fargate"
  env                  = var.env
  api_image            = var.api_image
  worker_image         = var.worker_image
  execution_role_arn   = module.iam_core.execution_role_arn
  private_subnet_ids   = module.vpc.private_subnet_ids
  alb_arn              = module.alb.alb_arn
}

variable "env"             { type = string }
variable "aws_region"      { type = string; default = "ap-south-1" }
variable "certificate_arn" { type = string }
variable "api_image"       { type = string }
variable "worker_image"    { type = string }
