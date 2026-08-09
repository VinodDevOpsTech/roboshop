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
  description = "Domain name for Route53"
  type        = string
}

variable "subdomain" {
  description = "Subdomain (optional)"
  type        = string
  default     = ""
}

variable "alb_dns_name" {
  description = "ALB DNS name"
  type        = string
}

variable "alb_zone_id" {
  description = "ALB zone ID"
  type        = string
}

variable "cloudfront_domain_name" {
  description = "CloudFront domain name"
  type        = string
  default     = ""
}

variable "cloudfront_zone_id" {
  description = "CloudFront zone ID"
  type        = string
  default     = ""
}

variable "alias_ttl" {
  description = "TTL for alias records"
  type        = number
  default     = 300
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}
