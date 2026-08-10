output "cluster_id" {
  description = "ID of the ECS cluster"
  value       = aws_ecs_cluster.main.id
}

output "cluster_arn" {
  description = "ARN of the ECS cluster"
  value       = aws_ecs_cluster.main.arn
}

output "cluster_name" {
  description = "Name of the ECS cluster"
  value       = aws_ecs_cluster.main.name
}

output "task_execution_role_arn" {
  description = "ARN of the ECS task execution role"
  value       = aws_iam_role.ecs_task_execution.arn
}

output "task_role_arn" {
  description = "ARN of the ECS task role"
  value       = aws_iam_role.ecs_task.arn
}

output "service_names" {
  description = "Names of all ECS services"
  value       = { for k, v in aws_ecs_service.services : k => v.name }
}

output "service_arns" {
  description = "ARNs of all ECS services"
  value       = { for k, v in aws_ecs_service.services : k => v.arn }
}

output "task_definition_arns" {
  description = "ARNs of all ECS task definitions"
  value       = { for k, v in aws_ecs_task_definition.services : k => v.arn }
}

output "log_group_names" {
  description = "Names of all CloudWatch log groups"
  value       = { for k, v in aws_cloudwatch_log_group.ecs : k => v.name }
}
