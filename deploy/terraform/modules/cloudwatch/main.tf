# CloudWatch Module for MAXIFY
# Creates CloudWatch alarms and dashboards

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
}

# CloudWatch Dashboard
resource "aws_cloudwatch_dashboard" "main" {
  dashboard_name = "${local.name_prefix}-dashboard"

  dashboard_body = jsonencode({
    widgets = [
      {
        type   = "metric"
        x      = 0
        y      = 0
        width  = 12
        height = 6
        properties = {
          metrics = var.dashboard_metrics
          period  = 300
          stat    = "Average"
          region  = var.aws_region
          title   = "ECS Service Metrics"
        }
      },
      {
        type   = "metric"
        x      = 12
        y      = 0
        width  = 12
        height = 6
        properties = {
          metrics = [
            ["AWS/RDS", "CPUUtilization", "DBInstanceIdentifier", var.rds_instance_id],
            [".", "DatabaseConnections", ".", "."],
            [".", "FreeStorageSpace", ".", "."]
          ]
          period  = 300
          stat    = "Average"
          region  = var.aws_region
          title   = "RDS Metrics"
        }
      },
      {
        type   = "metric"
        x      = 0
        y      = 6
        width  = 12
        height = 6
        properties = {
          metrics = [
            ["AWS/ElastiCache", "CPUUtilization", "CacheClusterId", var.redis_cluster_id],
            [".", "EngineCPUUtilization", ".", "."],
            [".", "CacheHits", ".", "."],
            [".", "CacheMisses", ".", "."]
          ]
          period  = 300
          stat    = "Average"
          region  = var.aws_region
          title   = "Redis Metrics"
        }
      }
    ]
  })
}

# CloudWatch Alarm for ECS CPU Utilization
resource "aws_cloudwatch_metric_alarm" "ecs_cpu_high" {
  count               = length(var.ecs_service_names)
  alarm_name          = "${local.name_prefix}-${var.ecs_service_names[count.index]}-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "ECS service ${var.ecs_service_names[count.index]} CPU utilization is too high"
  alarm_actions       = var.alarm_sns_topic_arns

  dimensions = {
    ServiceName = "${local.name_prefix}-${var.ecs_service_names[count.index]}"
    ClusterName = "${local.name_prefix}-cluster"
  }
}

# CloudWatch Alarm for ECS Memory Utilization
resource "aws_cloudwatch_metric_alarm" "ecs_memory_high" {
  count               = length(var.ecs_service_names)
  alarm_name          = "${local.name_prefix}-${var.ecs_service_names[count.index]}-memory-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "MemoryUtilization"
  namespace           = "AWS/ECS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "ECS service ${var.ecs_service_names[count.index]} memory utilization is too high"
  alarm_actions       = var.alarm_sns_topic_arns

  dimensions = {
    ServiceName = "${local.name_prefix}-${var.ecs_service_names[count.index]}"
    ClusterName = "${local.name_prefix}-cluster"
  }
}

# CloudWatch Alarm for ALB 5XX Errors
resource "aws_cloudwatch_metric_alarm" "alb_5xx_errors" {
  count               = var.enable_alb_alarms ? 1 : 0
  alarm_name          = "${local.name_prefix}-alb-5xx-errors"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "HTTPCode_ELB_5XX_Count"
  namespace           = "AWS/ApplicationELB"
  period              = 300
  statistic           = "Sum"
  threshold           = 10
  alarm_description   = "ALB is returning too many 5XX errors"
  alarm_actions       = var.alarm_sns_topic_arns

  dimensions = {
    LoadBalancer = aws_lb.main.arn_suffix
  }
}

# CloudWatch Alarm for RDS Connections
resource "aws_cloudwatch_metric_alarm" "rds_connections_high" {
  count               = var.enable_rds_alarms ? 1 : 0
  alarm_name          = "${local.name_prefix}-rds-connections-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "DatabaseConnections"
  namespace           = "AWS/RDS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "RDS database connections are too high"
  alarm_actions       = var.alarm_sns_topic_arns

  dimensions = {
    DBInstanceIdentifier = var.rds_instance_id
  }
}
