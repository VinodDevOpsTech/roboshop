#!/usr/bin/env bash
# MAXIFY Docker build helper
# Requires a domain/env. Does NOT push to ECR.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

SERVICE="${1:-}"
ENV_NAME="${ENV:-dev}"

if [ -z "$SERVICE" ]; then
  echo "Usage: $0 <service> [ENV=dev]" >&2
  exit 1
fi

DOCKERFILE="docker/$SERVICE/Dockerfile"
if [ ! -f "$DOCKERFILE" ]; then
  echo "No Dockerfile at $DOCKERFILE" >&2
  exit 1
fi

echo "==> Building $SERVICE ($ENV_NAME)"
docker build \
  --build-arg NODE_ENV=production \
  -t "maxify-${SERVICE}:${ENV_NAME}" \
  -f "$DOCKERFILE" .

echo "==> Done. Push to ECR manually when ready."
