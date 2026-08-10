#!/usr/bin/env bash
# MAXIFY rollback TEMPLATE
# This is a documented template ONLY. It is never executed automatically.
# You must fill in the exact image tags / commit before use, then run manually.
set -euo pipefail

echo "WARNING: This is a manual rollback template. Do not run unattended."
echo "Set TARGET_IMAGE before executing, e.g.:"
echo '  TARGET_IMAGE=<account>.dkr.ecr.<region>.amazonaws.com/maxify-frontend:<previous-tag>'

TARGET_IMAGE="${TARGET_IMAGE:-}"

if [ -z "$TARGET_IMAGE" ]; then
  echo "TARGET_IMAGE not set. Aborting." >&2
  exit 1
fi

echo "==> ROLLBACK PREVIEW"
echo "    Would update service 'frontend' to: $TARGET_IMAGE"
echo "    (No changes applied - manual rollback only.)"
