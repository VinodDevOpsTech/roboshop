#!/usr/bin/env bash
# MAXIFY Helm lint helper
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CHART_DIR="${1:-$ROOT_DIR/helm/maxify}"

echo "==> Linting chart: $CHART_DIR"
helm lint "$CHART_DIR"

echo "==> Helm lint complete."
