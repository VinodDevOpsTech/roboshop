output "alb_certificate_arn" {
  description = "ARN of the ALB ACM certificate"
  value       = aws_acm_certificate.alb.arn
}

output "alb_certificate_id" {
  description = "ID of the ALB ACM certificate"
  value       = aws_acm_certificate.alb.id
}

output "alb_certificate_domain_validation_options" {
  description = "Domain validation options for ALB certificate"
  value       = aws_acm_certificate.alb.domain_validation_options
}
 
