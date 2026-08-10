#!/usr/bin/env bash
# MAXIFY Terraform validate helper
# Runs init-less validation. Does NOT apply anything.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_DIR="${1:-$ROOT_DIR/terraform/environments/dev}"

echo "==> Validating environment: $ENV_DIR"
cd "$ENV_DIR"
terraform validate

echo "==> Validate complete."
