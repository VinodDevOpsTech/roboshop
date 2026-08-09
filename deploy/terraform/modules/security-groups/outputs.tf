output "alb_security_group_id" {
  description = "ID of the ALB security group"
  value       = aws_security_group.alb.id
}

output "alb_security_group_arn" {
  description = "ARN of the ALB security group"
  value       = aws_security_group.alb.arn
}

output "app_security_group_id" {
  description = "ID of the application security group"
  value       = aws_security_group.application.id
}

output "app_security_group_arn" {
  description = "ARN of the application security group"
  value       = aws_security_group.application.arn
}

output "db_security_group_id" {
  description = "ID of the database security group"
  value       = aws_security_group.db.id
}

output "db_security_group_arn" {
  description = "ARN of the database security group"
  value       = aws_security_group.db.arn
}

output "redis_security_group_id" {
  description = "ID of the Redis security group"
  value       = aws_security_group.redis.id
}

output "redis_security_group_arn" {
  description = "ARN of the Redis security group"
  value       = aws_security_group.redis.arn
}

output "bastion_security_group_id" {
  description = "ID of the bastion security group"
  value       = var.enable_bastion ? aws_security_group.bastion[0].id : null
}

output "openvpn_security_group_id" {
  description = "ID of the OpenVPN security group"
  value       = var.enable_openvpn ? aws_security_group.openvpn[0].id : null
}

output "database_security_group_id" {
  description = "ID of the database security group"
  value       = aws_security_group.database.id
}

output "database_security_group_arn" {
  description = "ARN of the database security group"
  value       = aws_security_group.database.arn
}

output "redis_security_group_id" {
  description = "ID of the Redis security group"
  value       = aws_security_group.redis.id
}

output "redis_security_group_arn" {
  description = "ARN of the Redis security group"
  value       = aws_security_group.redis.arn
}

output "mongodb_security_group_id" {
  description = "ID of the MongoDB security group"
  value       = aws_security_group.mongodb.id
}

output "mongodb_security_group_arn" {
  description = "ARN of the MongoDB security group"
  value       = aws_security_group.mongodb.arn
}

output "bastion_security_group_id" {
  description = "ID of the bastion security group (if enabled)"
  value       = var.enable_bastion ? aws_security_group.bastion[0].id : null
}

output "openvpn_security_group_id" {
  description = "ID of the OpenVPN security group (if enabled)"
  value       = var.enable_openvpn ? aws_security_group.openvpn[0].id : null
}
