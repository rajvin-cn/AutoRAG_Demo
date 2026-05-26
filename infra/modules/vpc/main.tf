# Module: vpc — VPC, public/private subnets, NAT gateway
# TODO (Team 10): implement — Spec: .claude/specs/aws-infrastructure.md § VPC

variable "env"        { type = string }
variable "vpc_cidr"   { type = string; default = "10.0.0.0/16" }

resource "aws_vpc" "main" {
  # TODO: cidr_block, enable_dns_hostnames, enable_dns_support, tags
  cidr_block = var.vpc_cidr
}

# TODO: aws_subnet (public x2 AZ, private x2 AZ)
# TODO: aws_internet_gateway, aws_nat_gateway (1 per AZ)
# TODO: aws_route_table, aws_route_table_association

output "vpc_id"             { value = aws_vpc.main.id }
output "private_subnet_ids" { value = [] }  # TODO: real subnet IDs
output "public_subnet_ids"  { value = [] }
