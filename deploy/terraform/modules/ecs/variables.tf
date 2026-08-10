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

variable "vpc_id" {
  description = "ID of the VPC"
  type        = string
}

variable "private_subnet_ids" {
  description = "IDs of private subnets"
  type        = list(string)
}

variable "app_security_group_id" {
  description = "ID of the application security group"
  type        = string
}

variable "services" {
  description = "List of ECS services"
  type        = list(string)
  default     = ["frontend", "catalogue", "user", "cart", "shipping", "payment", "concierge"]
}

variable "service_configs" {
  description = "Configuration for each ECS service"
  type = map(object({
    cpu = number
    memory = number
    port = number
    image = string
    desired_count = number
    environment = list(object({
      name = string
      value = string
    }))
    secrets = list(object({
      name = string
      valueFrom = string
    }))
    health_check = optional(object({
      command = list(string)
      interval = number
      timeout = number
      retries = number
      start_period = number
    }))
    health_check_path = string
    container_cpu = number
    container_memory = number
    volumes = optional(list(object({
      name = string
      efs_config = optional(object({
        file_system_id = string
        root_directory = string
        transit_encryption = bool
        transit_encryption_port = number
      }))
    })))
    autoscaling_min = number
    autoscaling_max = number
  }))
  default = {}
}

variable "enable_container_insights" {
  description = "Enable CloudWatch Container Insights"
  type        = bool
  default     = true
}

variable "log_retention_days" {
  description = "CloudWatch log retention in days"
  type        = number
  default     = 30
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}

variable "target_group_arns" {
  description = "Map of service names to ALB target group ARNs"
  type        = map(string)
  default     = {}
}
