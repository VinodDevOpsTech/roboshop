output "repository_urls" {
  description = "Map of service names to ECR repository URLs"
  value       = { for k, v in aws_ecr_repository.services : k => v.repository_url }
}

output "repository_arns" {
  description = "Map of service names to ECR repository ARNs"
  value       = { for k, v in aws_ecr_repository.services : k => v.arn }
}

output "frontend_repository_url" {
  description = "URL of the frontend ECR repository"
  value       = aws_ecr_repository.services["frontend"].repository_url
}

output "catalogue_repository_url" {
  description = "URL of the catalogue ECR repository"
  value       = aws_ecr_repository.services["catalogue"].repository_url
}

output "user_repository_url" {
  description = "URL of the user ECR repository"
  value       = aws_ecr_repository.services["user"].repository_url
}

output "cart_repository_url" {
  description = "URL of the cart ECR repository"
  value       = aws_ecr_repository.services["cart"].repository_url
}

output "shipping_repository_url" {
  description = "URL of the shipping ECR repository"
  value       = aws_ecr_repository.services["shipping"].repository_url
}

output "payment_repository_url" {
  description = "URL of the payment ECR repository"
  value       = aws_ecr_repository.services["payment"].repository_url
}

output "concierge_repository_url" {
  description = "URL of the concierge ECR repository"
  value       = aws_ecr_repository.services["concierge"].repository_url
}
