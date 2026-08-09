variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "maxify"
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "dev"
}

variable "db_master_username" {
  description = "Database master username"
  type        = string
  sensitive   = true
}

variable "db_master_password" {
  description = "Database master password"
  type        = string
  sensitive   = true
}

variable "redis_auth_token" {
  description = "Redis auth token"
  type        = string
  sensitive   = true
}

variable "mongodb_username" {
  description = "MongoDB username"
  type        = string
  sensitive   = true
}

variable "mongodb_password" {
  description = "MongoDB password"
  type        = string
  sensitive   = true
}

variable "jwt_secret" {
  description = "JWT secret"
  type        = string
  sensitive   = true
}

variable "payment_gateway_api_key" {
  description = "Payment gateway API key"
  type        = string
  sensitive   = true
}

variable "ai_provider_api_key" {
  description = "AI provider API key"
  type        = string
  sensitive   = true
}

variable "alarm_email" {
  description = "Email address for alarm notifications"
  type        = string
  default     = ""
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {
    Project     = "MAXIFY"
    Environment = "dev"
    ManagedBy   = "Terraform"
variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {
    Project     = "MAXIFY"
    Environment = "dev"
    ManagedBy   = "Terraform"
    Domain      = "maxdevopstech.online"
  }
}

# ==========================================================================
# Domain Configuration
# ==========================================================================
variable "domain_name" {
  description = "Domain name for the application"
  type        = string
  default     = "maxdevopstech.online"
}

variable "subdomain" {
  description = "Subdomain for frontend"
  type        = string
  default     = "www"
}

variable "api_subdomain" {
  description = "Subdomain for API"
  type        = string
  default     = "api"
}

variable "cloudfront_price_class" {
  description = "CloudFront price class"
  type        = string
  default     = "PriceClass_100"
}

  }
}
