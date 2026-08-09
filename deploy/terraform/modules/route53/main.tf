# Route53 Module for MAXIFY
# Creates DNS records for services

terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

locals {
  name_prefix = "${var.project_name}-${var.environment}"
}

# Get hosted zone
data "aws_route53_zone" "main" {
  name         = var.domain_name
  private_zone = false
}

# ALB DNS Record
resource "aws_route53_record" "alb" {
  zone_id = data.aws_route53_zone.main.zone_id
  name    = var.subdomain != "" ? "${var.subdomain}.${var.domain_name}" : var.domain_name
  type    = "A"

  alias {
    name                   = var.alb_dns_name
    zone_id                = var.alb_zone_id
    evaluate_target_health = true
  }

  ttl = var.alias_ttl

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-alb-record"
  })
}

# CloudFront DNS Record
resource "aws_route53_record" "cloudfront" {
  count   = var.cloudfront_domain_name != "" ? 1 : 0
  zone_id = data.aws_route53_zone.main.zone_id
  name    = "www.${var.domain_name}"
  type    = "A"

  alias {
    name                   = var.cloudfront_domain_name
    zone_id                = var.cloudfront_zone_id
    evaluate_target_health = false
  }

  ttl = var.alias_ttl

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-cloudfront-record"
  })
}
