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

variable "alb_ingress_ports" {
  description = "Ingress ports for ALB security group"
  type        = list(number)
  default     = [80, 443]
}

variable "db_ingress_ports" {
  description = "Ingress ports for database security group"
  type        = list(number)
  default     = [3306, 5432, 27017, 6379]
}

variable "redis_port" {
  description = "Redis port"
  type        = number
  default     = 6379
}

variable "mongodb_port" {
  description = "MongoDB port"
  type        = number
  default     = 27017
}

variable "enable_bastion" {
  description = "Enable bastion host"
  type        = bool
  default     = false
}

variable "bastion_ssh_cidr_blocks" {
  description = "CIDR blocks allowed to SSH to bastion"
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "enable_openvpn" {
  description = "Enable OpenVPN server"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}
