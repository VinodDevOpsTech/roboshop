variable "project_name" {
  description = "Project name for resource naming"
  type        = string
  default     = "maxify"
}

variable "environment" {
  description = "Environment name (dev/staging/prod)"
  type        = string
}

variable "domain_name" {
  description = "Domain name for certificate"
  type        = string
}

variable "subdomain" {
  description = "Subdomain (optional)"
  type        = string
  default     = ""
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}
