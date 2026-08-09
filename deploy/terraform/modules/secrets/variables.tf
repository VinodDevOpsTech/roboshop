variable "project_name" {
  description = "Project name for resource naming"
  type        = string
  default     = "maxify"
}

variable "environment" {
  description = "Environment name (dev/staging/prod)"
  type        = string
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

variable "mongodb_host" {
  description = "MongoDB host"
  type        = string
}

variable "mongodb_database" {
  description = "MongoDB database name"
  type        = string
  default     = "roboshop"
}

variable "mysql_username" {
  description = "MySQL username"
  type        = string
  sensitive   = true
}

variable "mysql_password" {
  description = "MySQL password"
  type        = string
  sensitive   = true
}

variable "mysql_host" {
  description = "MySQL host"
  type        = string
}

variable "mysql_database" {
  description = "MySQL database name"
  type        = string
  default     = "roboshop"
}

variable "redis_host" {
  description = "Redis host"
  type        = string
}

variable "redis_auth_token" {
  description = "Redis auth token"
  type        = string
  sensitive   = true
  default     = ""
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

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}
