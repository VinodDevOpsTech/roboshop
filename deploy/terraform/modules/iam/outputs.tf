output "ecs_task_execution_role_arn" {
  description = "ARN of the ECS task execution role"
  value       = aws_iam_role.ecs_task_execution.arn
}

output "ecs_task_role_arn" {
  description = "ARN of the ECS task role"
  value       = aws_iam_role.ecs_task.arn
}

output "codebuild_role_arn" {
  description = "ARN of the CodeBuild role"
  value       = var.enable_codebuild ? aws_iam_role.codebuild[0].arn : null
}

# Outputs for iam 
