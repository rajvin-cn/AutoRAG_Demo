# Module: alb — Application Load Balancer + HTTPS listener + WAF
# TODO (Team 10): implement — Spec: .claude/specs/aws-infrastructure.md § ALB

variable "env"              { type = string }
variable "vpc_id"           { type = string }
variable "public_subnet_ids" { type = list(string) }
variable "certificate_arn"  { type = string }

resource "aws_lb" "main" {
  # TODO: name, internal=false, load_balancer_type=application, subnets, security_groups
  name               = "autorag-alb-${var.env}"
  internal           = false
  load_balancer_type = "application"
  subnets            = var.public_subnet_ids
}

# TODO: aws_lb_listener (80 → redirect to 443; 443 → forward to target group)
# TODO: aws_wafv2_web_acl association

output "alb_dns_name" { value = aws_lb.main.dns_name }
output "alb_arn"      { value = aws_lb.main.arn }
