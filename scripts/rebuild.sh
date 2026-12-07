#!/usr/bin/env bash
# Build, then stop whatever serves :3100 so a fresh `next start` can take the port.
set -e
cd "$(dirname "$0")/.."
npm run build 2>&1 | grep -E "Failed|rror|✓ Compiled" || true
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3100 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id \$_.OwningProcess -Force }"
