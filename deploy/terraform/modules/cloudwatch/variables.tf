variable "project_name" {
  description = "Project name for resource naming"
  type        = string
  default     = "maxify"
}

variable "environment" {
  description = "Environment name (dev/staging/prod)"
  type        = string
}

variable "aws_region" {
  description = "AWS region"
  type        = string
}

variable "ecs_service_names" {
  description = "List of ECS service names"
  type        = list(string)
  default     = ["frontend", "catalogue", "user", "cart", "shipping", "payment", "concierge"]
}

variable "dashboard_metrics" {
  description = "Metrics for CloudWatch dashboard"
  type        = list(any)
  default     = []
}

variable "rds_instance_id" {
  description = "RDS instance identifier"
  type        = string
  default     = ""
}

variable "redis_cluster_id" {
  description = "Redis cluster ID"
  type        = string
  default     = ""
}

variable "enable_alb_alarms" {
  description = "Enable ALB alarms"
  type        = bool
  default     = true
}

variable "enable_rds_alarms" {
  description = "Enable RDS alarms"
  type        = bool
  default     = true
}

variable "alarm_sns_topic_arns" {
  description = "SNS topic ARNs for alarm notifications"
  type        = list(string)
  default     = []
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}
