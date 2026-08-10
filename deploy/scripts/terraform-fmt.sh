#!/usr/bin/env bash
# MAXIFY Terraform format helper
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_DIR="${1:-$ROOT_DIR/terraform/environments/dev}"

echo "==> Formatting modules"
find "$ROOT_DIR/terraform/modules" -name '*.tf' -exec terraform fmt {} \;

echo "==> Formatting environment"
terraform fmt -recursive "$ENV_DIR"

echo "==> Formatting complete."
