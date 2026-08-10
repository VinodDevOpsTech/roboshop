#!/usr/bin/env bash
# MAXIFY health check helper
# Curls the frontend and API health endpoints. Requires a running stack.
set -euo pipefail

BASE_URL="${1:-http://localhost}"

echo "==> Checking $BASE_URL (frontend)"
curl -fsS -o /dev/null "$BASE_URL/" && echo "    OK"

for path in /api/catalogue/health /api/cart/health /health; do
  if curl -fsS -o /dev/null "${BASE_URL}${path}" 2>/dev/null; then
    echo "    OK ${path}"
  else
    echo "    (no endpoint at ${path})"
  fi
done

echo "==> Health check complete."
