variable "project_name" {
  description = "Project name for resource naming"
  type        = string
  default     = "maxify"
}

variable "environment" {
  description = "Environment name (dev/staging/prod)"
  type        = string
}

variable "vpc_id" {
  description = "ID of the VPC"
  type        = string
}

variable "public_subnet_ids" {
  description = "IDs of public subnets"
  type        = list(string)
}

variable "alb_security_group_id" {
  description = "ID of the ALB security group"
  type        = string
}

variable "certificate_arn" {
  description = "ARN of the SSL certificate"
  type        = string
}

variable "services" {
  description = "List of services"
  type        = list(string)
  default     = ["frontend", "catalogue", "user", "cart", "shipping", "payment", "concierge"]
}

variable "service_ports" {
  description = "Ports for each service"
  type        = map(number)
  default = {
    frontend   = 80
    catalogue  = 8080
    user       = 8081
    cart       = 8082
    shipping   = 8080
    payment    = 8080
    concierge  = 8080
  }
}

variable "service_paths" {
  description = "Path patterns for services"
  type = map(object({
    paths    = list(string)
    priority = number
  }))
  default = {
    catalogue = {
      paths    = ["/api/catalogue/*"]
      priority = 10
    }
    user = {
      paths    = ["/api/users/*"]
      priority = 20
    }
    cart = {
      paths    = ["/api/cart/*"]
      priority = 30
    }
    shipping = {
      paths    = ["/api/shipping/*"]
      priority = 40
    }
    payment = {
      paths    = ["/api/payment/*"]
      priority = 50
    }
    concierge = {
      paths    = ["/api/ai/*"]
      priority = 60
    }
  }
}

variable "enable_deletion_protection" {
  description = "Enable deletion protection for ALB"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}

variable "project_name" {
  description = "Project name for resource naming"
  type        = string
  default     = "maxify"
}

variable "environment" {
  description = "Environment name (dev/staging/prod)"
  type        = string
}

variable "vpc_id" {
  description = "ID of the VPC"
  type        = string
}

variable "public_subnet_ids" {
  description = "IDs of public subnets"
  type        = list(string)
}

variable "alb_security_group_id" {
  description = "ID of the ALB security group"
  type        = string
}

variable "certificate_arn" {
  description = "ARN of the SSL certificate"
  type        = string
}

variable "services" {
  description = "List of services"
  type        = list(string)
}

variable "service_ports" {
  description = "Ports for each service"
  type        = map(number)
}

variable "service_paths" {
  description = "Path patterns and priorities for each service"
  type = map(object({
    paths    = list(string)
    priority = number
  }))
  default = {}
}

variable "enable_deletion_protection" {
  description = "Enable deletion protection for ALB"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}
