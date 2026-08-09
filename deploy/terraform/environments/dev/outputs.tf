output "vpc_id" {
  description = "VPC ID"
  value       = module.vpc.vpc_id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = module.vpc.public_subnet_ids
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = module.vpc.private_subnet_ids
}

output "database_subnet_ids" {
  description = "Database subnet IDs"
  value       = module.vpc.database_subnet_ids
}

output "alb_dns_name" {
  description = "ALB DNS name"
  value       = module.alb.alb_dns_name
}

output "ecs_cluster_name" {
  description = "ECS cluster name"
  value       = module.ecs.cluster_name
}

output "rds_endpoint" {
  description = "RDS endpoint"
  value       = module.rds.rds_endpoint
}

output "redis_endpoint" {
  description = "Redis endpoint"
  value       = module.redis.redis_endpoint
}

output "mongodb_secret_arn" {
  description = "MongoDB secret ARN"
  value       = module.secrets.mongodb_secret_arn
}

output "mysql_secret_arn" {
  description = "MySQL secret ARN"
  value       = module.secrets.mysql_secret_arn
}

output "ecr_repository_urls" {
  description = "ECR repository URLs"
  value       = module.ecr.repository_urls
}

output "s3_bucket_name" {
  description = "S3 bucket name for frontend"
  value       = module.s3.frontend_bucket_id
}

output "domain_name" {
  description = "Domain name"
  value       = var.domain_name
}

output "frontend_url" {
  description = "Frontend URL"
  value       = "https://www.${var.domain_name}"
}

output "api_url" {
  description = "API URL"
  value       = "https://api.${var.domain_name}"
}

output "cloudfront_domain_name" {
  description = "CloudFront domain name"
  value       = module.cloudfront.cloudfront_domain_name
}

output "alb_dns_name" {
  description = "ALB DNS name"
  value       = module.alb.alb_dns_name
}

output "certificate_arn" {
  description = "ACM Certificate ARN"
  value       = module.acm.alb_certificate_arn
}
