#!/usr/bin/env bash
# MAXIFY build helper
# Builds all deployable services (frontend + backend). Local validation only.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> Building Docker images"
for svc in frontend user product cart order payment concierge; do
  if [ -f "docker/$svc/Dockerfile" ]; then
    echo "    - building $svc"
    docker build -t "maxify-${svc}:dev" -f "docker/$svc/Dockerfile" .
  fi
done

echo "==> Build complete. Images tagged maxify-<service>:dev"
