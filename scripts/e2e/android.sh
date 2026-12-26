#!/usr/bin/env bash
# Build the E2E release APK, install it on a connected emulator, and run the suite.
# With no device attached, the APK is left in place and the script stops after the build.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
bash "$ROOT/scripts/e2e/android-build.sh"

APK="$ROOT/android/app/build/outputs/apk/release/app-release.apk"
if ! command -v adb >/dev/null 2>&1; then
  echo "adb is not on PATH. The APK is at $APK" >&2
  exit 1
fi

if ! adb devices | awk 'NR>1 && $2=="device" { found=1 } END { exit !found }'; then
  echo "No Android device is connected. Start an emulator, then:"
  echo "  adb install -r $APK"
  echo "  bash scripts/e2e/prepare-device.sh"
  echo "  bash scripts/e2e/maestro.sh"
  exit 2
fi

adb install -r "$APK"
bash "$ROOT/scripts/e2e/prepare-device.sh"
bash "$ROOT/scripts/e2e/maestro.sh"
