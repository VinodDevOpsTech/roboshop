# MAXIFY Development Environment
# Deploys all infrastructure for development

terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# Configure AWS Provider
provider "aws" {
  region = var.aws_region
}

# Provider alias for ACM certificates (us-east-1 required for CloudFront)
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
}

# VPC Module
module "vpc" {
  source = "../../modules/vpc"

  project_name             = var.project_name
  environment              = var.environment
  vpc_cidr                 = "10.0.0.0/16"
  availability_zones_count = 2
  public_subnet_new_bits   = 8
  private_subnet_new_bits  = 8
  db_subnet_new_bits       = 8
  enable_dns_hostnames     = true
  enable_dns_support       = true
  map_public_ip_on_launch  = true
  enable_flow_logs         = false
  tags                     = var.tags
}

# Security Groups Module
module "security_groups" {
  source = "../../modules/security-groups"

  project_name      = var.project_name
  environment       = var.environment
  vpc_id            = module.vpc.vpc_id
  alb_ingress_ports = [80, 443]
  db_ingress_ports  = [3306, 5432, 27017, 6379]
  enable_bastion    = false
  enable_openvpn    = false
  tags              = var.tags
}

# ECR Module
module "ecr" {
  source = "../../modules/ecr"

  project_name = var.project_name
  environment  = var.environment
  tags         = var.tags
}

# RDS Module
module "rds" {
  source = "../../modules/rds"

  project_name                 = var.project_name
  environment                  = var.environment
  vpc_id                       = module.vpc.vpc_id
  database_subnet_ids          = module.vpc.database_subnet_ids
  app_security_group_id        = module.security_groups.app_security_group_id
  instance_class               = "db.t3.micro"
  allocated_storage            = 20
  max_allocated_storage        = 100
  database_name                = "roboshop"
  master_username              = var.db_master_username
  master_password              = var.db_master_password
  backup_retention_period      = 7
  backup_window                = "03:00-04:00"
  maintenance_window           = "sun:04:00-sun:05:00"
  monitoring_interval          = 60
  performance_insights_enabled = true
  deletion_protection          = false
  skip_final_snapshot          = true
  tags                         = var.tags
}

# Redis Module
module "redis" {
  source = "../../modules/redis"

  project_name               = var.project_name
  environment                = var.environment
  vpc_id                     = module.vpc.vpc_id
  private_subnet_ids         = module.vpc.private_subnet_ids
  app_security_group_id      = module.security_groups.app_security_group_id
  node_type                  = "cache.t3.micro"
  number_cache_nodes         = 1
  automatic_failover_enabled = false
  multi_az_enabled           = false
  auth_token                 = var.redis_auth_token
  snapshot_retention_limit   = 7
  tags                       = var.tags
}

# Secrets Manager Module
module "secrets" {
  source = "../../modules/secrets"

  project_name            = var.project_name
  environment             = var.environment
  mongodb_username        = var.mongodb_username
  mongodb_password        = var.mongodb_password
  mongodb_host            = module.rds.rds_endpoint
  mysql_username          = var.db_master_username
  mysql_password          = var.db_master_password
  mysql_host              = module.rds.rds_endpoint
  redis_host              = module.redis.redis_endpoint
  redis_auth_token        = var.redis_auth_token
  jwt_secret              = var.jwt_secret
  payment_gateway_api_key = var.payment_gateway_api_key
  ai_provider_api_key     = var.ai_provider_api_key
  tags                    = var.tags
}

# CloudWatch Module
module "cloudwatch" {
  source = "../../modules/cloudwatch"

  project_name         = var.project_name
  environment          = var.environment
  aws_region           = var.aws_region
  ecs_service_names    = ["frontend", "catalogue", "user", "cart", "shipping", "payment", "concierge"]
  rds_instance_id      = module.rds.rds_instance_id
  redis_cluster_id     = module.redis.redis_cluster_id
  enable_alb_alarms    = true
  enable_rds_alarms    = true
  alarm_sns_topic_arns = [aws_sns_topic.alarms.arn]
  tags                 = var.tags

  depends_on = [module.rds, module.redis]
}

# SNS Topic for Alarms
resource "aws_sns_topic" "alarms" {
  name = "${var.project_name}-${var.environment}-alarms"

  tags = merge(var.tags, {
    Name = "${var.project_name}-${var.environment}-alarms"
  })
}

resource "aws_sns_topic_subscription" "alarm_email" {
  count     = var.alarm_email != "" ? 1 : 0
  topic_arn = aws_sns_topic.alarms.arn
  protocol  = "email"
  endpoint  = var.alarm_email
}

# ==========================================================================
# Application Load Balancer
# ==========================================================================
module "alb" {
  source = "../../modules/alb"

  project_name          = var.project_name
  environment           = var.environment
  vpc_id                = module.vpc.vpc_id
  public_subnet_ids     = module.vpc.public_subnet_ids
  alb_security_group_id = module.security_groups.alb_security_group_id
  certificate_arn       = module.acm.alb_certificate_arn
  services              = ["frontend", "catalogue", "user", "cart", "shipping", "payment", "concierge"]
  tags                  = var.tags
}

# ==========================================================================
# ECS / Fargate (Primary Runtime)
# ==========================================================================
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

locals {
  ecr_base = "${data.aws_caller_identity.current.account_id}.dkr.ecr.${data.aws_region.current.name}.amazonaws.com"
}

module "ecs" {
  source = "../../modules/ecs"

  project_name          = var.project_name
  environment           = var.environment
  aws_region            = var.aws_region
  vpc_id                = module.vpc.vpc_id
  private_subnet_ids    = module.vpc.private_subnet_ids
  app_security_group_id = module.security_groups.app_security_group_id
  services              = ["frontend", "catalogue", "user", "cart", "shipping", "payment", "concierge"]
  service_configs = {
    frontend  = { cpu = 256, memory = 512, port = 80, image = "${local.ecr_base}/${var.project_name}-frontend:latest", desired_count = 1, environment = [], secrets = [], health_check_path = "/", container_cpu = 256, container_memory = 512, autoscaling_min = 1, autoscaling_max = 2 }
    catalogue = { cpu = 256, memory = 512, port = 8080, image = "${local.ecr_base}/${var.project_name}-catalogue:latest", desired_count = 1, environment = [], secrets = [], health_check_path = "/health", container_cpu = 256, container_memory = 512, autoscaling_min = 1, autoscaling_max = 2 }
    user      = { cpu = 256, memory = 512, port = 8081, image = "${local.ecr_base}/${var.project_name}-user:latest", desired_count = 1, environment = [], secrets = [], health_check_path = "/health", container_cpu = 256, container_memory = 512, autoscaling_min = 1, autoscaling_max = 2 }
    cart      = { cpu = 256, memory = 512, port = 8082, image = "${local.ecr_base}/${var.project_name}-cart:latest", desired_count = 1, environment = [], secrets = [], health_check_path = "/health", container_cpu = 256, container_memory = 512, autoscaling_min = 1, autoscaling_max = 2 }
    shipping  = { cpu = 256, memory = 512, port = 8080, image = "${local.ecr_base}/${var.project_name}-shipping:latest", desired_count = 1, environment = [], secrets = [], health_check_path = "/health", container_cpu = 256, container_memory = 512, autoscaling_min = 1, autoscaling_max = 2 }
    payment   = { cpu = 256, memory = 512, port = 8080, image = "${local.ecr_base}/${var.project_name}-payment:latest", desired_count = 1, environment = [], secrets = [], health_check_path = "/health", container_cpu = 256, container_memory = 512, autoscaling_min = 1, autoscaling_max = 2 }
    concierge = { cpu = 256, memory = 512, port = 8080, image = "${local.ecr_base}/${var.project_name}-concierge:latest", desired_count = 1, environment = [], secrets = [], health_check_path = "/health", container_cpu = 256, container_memory = 512, autoscaling_min = 1, autoscaling_max = 2 }
  }
  target_group_arns = module.alb.target_group_arns
  tags              = var.tags
}

# ==========================================================================
# Domain & CDN Configuration
# ==========================================================================

# S3 Module for Frontend
module "s3" {
  source = "../../modules/s3"

  project_name      = var.project_name
  environment       = var.environment
  enable_versioning = true
  tags              = var.tags
}

# ACM Certificate for SSL
module "acm" {
  source = "../../modules/acm"

  project_name = var.project_name
  environment  = var.environment
  domain_name  = var.domain_name
  subdomain    = var.subdomain
  tags         = var.tags
}

# CloudFront CDN
module "cloudfront" {
  source = "../../modules/cloudfront"

  project_name                   = var.project_name
  environment                    = var.environment
  s3_bucket_id                   = module.s3.frontend_bucket_id
  s3_bucket_arn                  = module.s3.frontend_bucket_arn
  s3_bucket_regional_domain_name = module.s3.frontend_bucket_regional_domain_name
  certificate_arn                = module.acm.alb_certificate_arn
  domain_name                    = var.domain_name
  price_class                    = var.cloudfront_price_class
  tags                           = var.tags
}

# Route53 DNS
module "route53" {
  source = "../../modules/route53"

  project_name           = var.project_name
  environment            = var.environment
  domain_name            = var.domain_name
  subdomain              = var.api_subdomain
  alb_dns_name           = module.alb.alb_dns_name
  alb_zone_id            = module.alb.alb_zone_id
  cloudfront_domain_name = module.cloudfront.cloudfront_domain_name
  cloudfront_zone_id     = module.cloudfront.cloudfront_zone_id
  tags                   = var.tags
}

