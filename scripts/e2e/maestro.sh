#!/usr/bin/env bash
# Run the CI journeys against a booted emulator or simulator.
# Build and install first (scripts/e2e/android.sh or ios.sh). The app under
# test must be the E2E release binary, not a Metro dev client.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

if ! command -v maestro >/dev/null 2>&1; then
  echo "maestro is not on PATH. Install: curl -fsSL https://get.maestro.mobile.dev | bash" >&2
  exit 1
fi

OUT="${MAESTRO_DEBUG_OUTPUT:-$ROOT/e2e/artifacts}"
mkdir -p "$OUT"

DEVICE_ARGS=()
if [[ -n "${MAESTRO_DEVICE:-}" ]]; then
  DEVICE_ARGS=(--device "$MAESTRO_DEVICE")
fi

maestro "${DEVICE_ARGS[@]}" test --debug-output "$OUT" \
  e2e/ci/create-journey.yaml \
  e2e/ci/restore-journey.yaml \
  e2e/ci/activity-sample.yaml
