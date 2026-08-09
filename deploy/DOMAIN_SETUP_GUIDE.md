# MAXIFY Domain Setup Guide - maxdevopstech.online

## Domain Configuration for MAXIFY

Your domain: **maxdevopstech.online**

---

## 1. Docker Compose Files

### File: deploy/docker-compose/.env.example

Add these lines at the top:
```bash
# ==========================================================================
# Domain Configuration
# ==========================================================================
DOMAIN=maxdevopstech.online
FRONTEND_URL=https://www.maxdevopstech.online
API_URL=https://api.maxdevopstech.online

# Service URLs
CATALOGUE_URL=http://catalogue:8080
USER_URL=http://user:8080
CART_URL=http://cart:8080
ORDER_URL=http://order:8080
SHIPPING_URL=http://shipping:8080
PAYMENT_URL=http://payment:8080
CONCIERGE_URL=http://concierge:8080

---

## 2. Terraform Files

### File: deploy/terraform/environments/dev/terraform.tfvars

Add these variables:
```bash
# Domain Configuration
domain_name = "maxdevopstech.online"
subdomain = "www"
api_subdomain = "api"

# CloudFront
cloudfront_price_class = "PriceClass_100"

# SSL Certificate
certificate_domain = "maxdevopstech.online"
certificate_subdomains = ["*.maxdevopstech.online", "maxdevopstech.online", "www.maxdevopstech.online", "api.maxdevopstech.online"]
```

### File: deploy/terraform/environments/dev/variables.tf

Add these variables:
```hcl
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
```

### File: deploy/terraform/environments/dev/main.tf

Add these modules:
```hcl
# ACM Certificate
module "acm" {
  source = "../../modules/acm"
  project_name = var.project_name
  environment  = var.environment
  domain_name  = var.domain_name
  subdomain    = var.subdomain
  tags        = var.tags
}

# CloudFront CDN
module "cloudfront" {
  source = "../../modules/cloudfront"
  project_name = var.project_name
  environment  = var.environment
  s3_bucket_id = module.s3.frontend_bucket_id
  s3_bucket_arn = module.s3.frontend_bucket_arn
  certificate_arn = module.acm.alb_certificate_arn
  domain_name = var.domain_name
  tags        = var.tags
}

# Route53 DNS
module "route53" {
  source = "../../modules/route53"
  project_name = var.project_name
  environment  = var.environment
  domain_name  = var.domain_name
  subdomain    = var.api_subdomain
  alb_dns_name = module.alb.alb_dns_name
  alb_zone_id  = module.alb.alb_zone_id
  cloudfront_domain_name = module.cloudfront.cloudfront_domain_name
  cloudfront_zone_id     = module.cloudfront.cloudfront_zone_id
  tags        = var.tags
}
```

```

### File: deploy/docker-compose/docker-compose.dev.yml

Update each service to add domain environment variables:

**For catalogue service, add:**
```yaml
environment:
  - MONGO_URL=${CATALOGUE_MONGO_URL}
  - NODE_ENV=${NODE_ENV:-development}
  - PORT=8080
  - BASE_URL=https://api.maxdevopstech.online/catalogue
  - FRONTEND_URL=https://www.maxdevopstech.online
```

**Repeat for all services with their respective URLs.**
