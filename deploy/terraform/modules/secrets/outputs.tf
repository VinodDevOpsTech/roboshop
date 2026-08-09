output "mongodb_secret_arn" {
  description = "ARN of the MongoDB secret"
  value       = aws_secretsmanager_secret.mongodb.arn
}

output "mysql_secret_arn" {
  description = "ARN of the MySQL secret"
  value       = aws_secretsmanager_secret.mysql.arn
}

output "redis_secret_arn" {
  description = "ARN of the Redis secret"
  value       = aws_secretsmanager_secret.redis.arn
}

output "jwt_secret_arn" {
  description = "ARN of the JWT secret"
  value       = aws_secretsmanager_secret.jwt.arn
}

output "payment_gateway_secret_arn" {
  description = "ARN of the payment gateway secret"
  value       = aws_secretsmanager_secret.payment_gateway.arn
}

output "ai_provider_secret_arn" {
  description = "ARN of the AI provider secret"
  value       = aws_secretsmanager_secret.ai_provider.arn
}

output "mongodb_secret_name" {
  description = "Name of the MongoDB secret"
  value       = aws_secretsmanager_secret.mongodb.name
}

output "mysql_secret_name" {
  description = "Name of the MySQL secret"
  value       = aws_secretsmanager_secret.mysql.name
}

output "redis_secret_name" {
  description = "Name of the Redis secret"
  value       = aws_secretsmanager_secret.redis.name
}

output "jwt_secret_name" {
  description = "Name of the JWT secret"
  value       = aws_secretsmanager_secret.jwt.name
}

# Outputs for secrets 
