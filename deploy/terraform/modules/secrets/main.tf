# Secrets Manager Module for MAXIFY
# Creates secrets for database credentials and API keys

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

# MongoDB Secret
resource "aws_secretsmanager_secret" "mongodb" {
  name_prefix             = "${local.name_prefix}-mongodb-"
  description             = "MongoDB credentials for ${var.environment}"
  recovery_window_in_days = 7

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-mongodb-secret"
  })
}

resource "aws_secretsmanager_secret_version" "mongodb" {
  secret_id     = aws_secretsmanager_secret.mongodb.id
  secret_string = jsonencode({
    username = var.mongodb_username
    password = var.mongodb_password
    host     = var.mongodb_host
    port     = 27017
    database = var.mongodb_database
  })
}

# MySQL Secret
resource "aws_secretsmanager_secret" "mysql" {
  name_prefix             = "${local.name_prefix}-mysql-"
  description             = "MySQL credentials for ${var.environment}"
  recovery_window_in_days = 7

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-mysql-secret"
  })
}

resource "aws_secretsmanager_secret_version" "mysql" {
  secret_id     = aws_secretsmanager_secret.mysql.id
  secret_string = jsonencode({
    username = var.mysql_username
    password = var.mysql_password
    host     = var.mysql_host
    port     = 3306
    database = var.mysql_database
  })
}

# Redis Secret
resource "aws_secretsmanager_secret" "redis" {
  name_prefix             = "${local.name_prefix}-redis-"
  description             = "Redis credentials for ${var.environment}"
  recovery_window_in_days = 7

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-redis-secret"
  })
}

resource "aws_secretsmanager_secret_version" "redis" {
  secret_id     = aws_secretsmanager_secret.redis.id
  secret_string = jsonencode({
    host = var.redis_host
    port = 6379
    auth_token = var.redis_auth_token
  })
}

# JWT Secret
resource "aws_secretsmanager_secret" "jwt" {
  name_prefix             = "${local.name_prefix}-jwt-"
  description             = "JWT secret for ${var.environment}"
  recovery_window_in_days = 7

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-jwt-secret"
  })
}

resource "aws_secretsmanager_secret_version" "jwt" {
  secret_id     = aws_secretsmanager_secret.jwt.id
  secret_string = jsonencode({
    secret = var.jwt_secret
  })
}

# Payment Gateway API Key
resource "aws_secretsmanager_secret" "payment_gateway" {
  name_prefix             = "${local.name_prefix}-payment-"
  description             = "Payment gateway API key for ${var.environment}"
  recovery_window_in_days = 7

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-payment-secret"
  })
}

resource "aws_secretsmanager_secret_version" "payment_gateway" {
  secret_id     = aws_secretsmanager_secret.payment_gateway.id
  secret_string = jsonencode({
    api_key = var.payment_gateway_api_key
  })
}

# AI Provider API Key
resource "aws_secretsmanager_secret" "ai_provider" {
  name_prefix             = "${local.name_prefix}-ai-"
  description             = "AI provider API key for ${var.environment}"
  recovery_window_in_days = 7

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-ai-secret"
  })
}

resource "aws_secretsmanager_secret_version" "ai_provider" {
  secret_id     = aws_secretsmanager_secret.ai_provider.id
  secret_string = jsonencode({
    api_key = var.ai_provider_api_key
  })
}
