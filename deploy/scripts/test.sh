#!/usr/bin/env bash
# MAXIFY test helper
# Runs application-level validation. Local validation only.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> Validating docker-compose.dev.yml"
docker compose -f docker-compose/docker-compose.dev.yml config --quiet

echo "==> Tests passed (configuration valid)."
