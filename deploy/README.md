# MAXIFY AWS DevOps Deployment

Complete AWS deployment codebase for the MAXIFY premium e-commerce platform.

## Architecture Overview

MAXIFY is deployed on AWS using:
- **ECS Fargate** for container orchestration (primary)
- **Application Load Balancer** for traffic distribution
- **RDS** for MySQL (shipping, orders)
- **ElastiCache Redis** for session/cart data
- **MongoDB** on DocumentDB or self-managed
- **S3 + CloudFront** for frontend hosting
- **Secrets Manager** for sensitive configuration

## Directory Structure

```
deploy/
├── docker/                    # Dockerfiles for each service
│   ├── frontend/
│   ├── user/
│   ├── product/
│   ├── cart/
│   ├── order/
│   ├── payment/
│   └── concierge/
├── docker-compose/            # Local development
│   ├── docker-compose.dev.yml
│   └── .env.example
├── terraform/                 # Infrastructure as Code
│   ├── modules/               # Reusable Terraform modules
│   │   ├── vpc/
│   │   ├── security-groups/
│   │   ├── alb/
│   │   ├── ecs/
│   │   ├── ecr/
│   │   ├── rds/
│   │   ├── redis/
│   │   ├── s3/
│   │   ├── cloudfront/
│   │   ├── route53/
│   │   ├── acm/
│   │   ├── iam/
│   │   ├── secrets/
│   │   └── cloudwatch/
│   └── environments/          # Environment-specific configs
│       ├── dev/
│       ├── staging/
│       └── prod/
├── ansible/                   # Server configuration
│   ├── inventory/
│   ├── group_vars/
│   ├── host_vars/
│   ├── playbooks/
│   └── roles/
├── kubernetes/                # K8s manifests (secondary)
│   ├── namespace.yaml
│   ├── configmaps/
│   ├── secrets/
│   ├── deployments/
│   ├── services/
│   ├── ingress/
│   ├── hpa/
│   └── jobs/
├── helm/                      # Helm charts
│   └── maxify/
├── scripts/                   # Deployment scripts
│   ├── build.sh
│   ├── test.sh
│   ├── docker-build.sh
│   ├── terraform-fmt.sh
│   ├── terraform-validate.sh
│   ├── ansible-check.sh
│   ├── kubernetes-validate.sh
│   ├── helm-lint.sh
│   ├── health-check.sh
│   └── rollback.sh
├── ARCHITECTURE.md            # Detailed architecture diagrams
└── README.md                  # This file
```

## Prerequisites

### Required Tools
- Docker Desktop 20.10+
- Terraform 1.5+
- AWS CLI 2.0+
- kubectl (for Kubernetes deployment)
- Helm 3.0+ (for Helm deployment)
- Ansible 2.15+ (for bastion/VPN configuration)
- Node.js 20+ (for frontend build)
- Python 3.11+ (for Python services)

### AWS Account Setup
- AWS Account with appropriate permissions
- AWS CLI configured with credentials
- SSH key pair for bastion host
- Domain name registered in Route 53

## Deployment Options

### Option 1: ECS/Fargate (Recommended for Production)
```bash
cd deploy/terraform/environments/prod
terraform init
terraform plan
terraform apply
```

### Option 2: Kubernetes (Secondary)
```bash
cd deploy/helm/maxify
helm install maxify . -f values-prod.yaml
```

### Option 3: Docker Compose (Local Development)
```bash
cd deploy/docker-compose
docker compose -f docker-compose.dev.yml up
```

## Environment Variables

See `.env.example` for all required variables.

### Critical Variables
- `AWS_REGION` - AWS region (e.g., ap-south-1)
- `DOMAIN` - Primary domain (e.g., maxify.in)
- `API_DOMAIN` - API subdomain (e.g., api.maxify.in)
- `MONGO_URL` - MongoDB connection string
- `MYSQL_URL` - MySQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - JWT signing secret (use Secrets Manager)
- `PAYMENT_PROVIDER` - Payment gateway provider
- `AI_PROVIDER` - AI/concierge provider

## Security

### Never Commit
- AWS credentials
- Database passwords
- JWT secrets
- Payment gateway keys
- API keys
- Private certificates

### Use AWS Secrets Manager
All secrets should be stored in AWS Secrets Manager and referenced in Terraform.

## Manual Deployment Steps

1. **Prepare AWS Account**
   - Configure AWS CLI
   - Create SSH key pair
   - Register domain

2. **Build Docker Images**
   ```bash
   ./scripts/docker-build.sh
   ```

3. **Push to ECR**
   ```bash
   # Manual step - authenticate and push
   aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com
   docker tag maxify-frontend:latest $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/maxify-frontend:latest
   docker push $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/maxify-frontend:latest
   ```

4. **Deploy Infrastructure**
   ```bash
   cd deploy/terraform/environments/prod
   terraform init
   terraform plan -out=tfplan
   terraform apply tfplan
   ```

5. **Update ECS Services**
   ```bash
   # Force new deployment
   aws ecs update-service --cluster maxify-prod --service frontend --force-new-deployment
   ```

6. **Verify Health**
   ```bash
   ./scripts/health-check.sh
   ```

## Validation

Run validation scripts before deployment:
```bash
./scripts/terraform-validate.sh
./scripts/ansible-check.sh
./scripts/helm-lint.sh
```

## Rollback

If issues occur after deployment:
```bash
./scripts/rollback.sh
```

## Documentation

- `ARCHITECTURE.md` - Detailed architecture diagrams and explanations
- Service-specific READMEs in each service directory

## Support

For deployment issues:
1. Check CloudWatch logs
2. Review ECS task definitions
3. Verify security group rules
4. Check ALB target health
5. Review VPC flow logs

## License

MIT License - See LICENSE file