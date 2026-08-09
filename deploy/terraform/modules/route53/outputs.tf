output "alb_record_fqdn" {
  description = "FQDN for ALB"
  value       = aws_route53_record.alb.fqdn
}

output "cloudfront_record_fqdn" {
  description = "FQDN for CloudFront"
  value       = var.cloudfront_domain_name != "" ? aws_route53_record.cloudfront[0].fqdn : null
}

output "hosted_zone_id" {
  description = "Hosted zone ID"
  value       = data.aws_route53_zone.main.zone_id
}
 
