#!/usr/bin/env bash
# MAXIFY Kubernetes manifest validator
# Requires kubectl + a cluster or --dry-run=client. Does NOT deploy.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR/kubernetes"

for f in $(find . -name '*.yaml' -o -name '*.yml'); do
  echo "==> Validating $f"
  kubectl apply --dry-run=client -f "$f"
done

echo "==> Kubernetes manifests validated (dry-run)."
