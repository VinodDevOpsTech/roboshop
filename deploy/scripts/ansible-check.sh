#!/usr/bin/env bash
# MAXIFY Ansible syntax-check helper
# Does NOT configure any host.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR/ansible"

for playbook in playbooks/*.yml; do
  echo "==> Syntax check: $playbook"
  ansible-playbook --syntax-check -i inventory/hosts.ini "$playbook"
done

echo "==> Ansible syntax checks passed."
