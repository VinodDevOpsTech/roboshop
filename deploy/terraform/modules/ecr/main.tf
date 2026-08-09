# ECR Module for MAXIFY
# Creates ECR repositories for all services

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
  
  services = {
    frontend = {
      name = "frontend"
      tag  = "latest"
    }
    catalogue = {
      name = "catalogue"
      tag  = "latest"
    }
    user = {
      name = "user"
      tag  = "latest"
    }
    cart = {
      name = "cart"
      tag  = "latest"
    }
    shipping = {
      name = "shipping"
      tag  = "latest"
    }
    payment = {
      name = "payment"
      tag  = "latest"
    }
    concierge = {
      name = "concierge"
      tag  = "latest"
    }
  }
}

# ECR Repositories for all services
resource "aws_ecr_repository" "services" {
  for_each = local.services

  name                 = "${local.name_prefix}-${each.value.name}"
  image_tag_mutability = "IMMUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  encryption_configuration {
    encryption_type = "AES256"
  }

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-${each.value.name}-ecr"
    Service = each.key
  })
}

# Lifecycle policy to keep only last 10 images
resource "aws_ecr_lifecycle_policy" "services" {
  for_each = aws_ecr_repository.services

  repository = each.value.name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "Keep only last 10 images"
        selection = {
          tagStatus     = "tagged"
          tagPrefixList = ["v", "latest"]
          countType     = "imageCountMoreThan"
          countNumber   = 10
        }
        action = {
          type = "expire"
        }
      }
    ]
  })
}
