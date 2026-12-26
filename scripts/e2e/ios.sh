#!/usr/bin/env bash
# Build the E2E release app for the iOS simulator and run the suite.
# Rust xcframeworks are not in git. When they are missing, those two pods are
# left out of this build and the app uses its pure-JS crypto path. A checkout
# that has the frameworks links them, same as a normal iOS build.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
# shellcheck disable=SC1091
source "$ROOT/scripts/e2e/env.sh"

if ! command -v xcrun >/dev/null 2>&1; then
  echo "xcrun is not available. This script runs on macOS with Xcode." >&2
  exit 1
fi

restore_pkg() {
  if [[ -f "$ROOT/package.json.e2e-bak" ]]; then
    mv "$ROOT/package.json.e2e-bak" "$ROOT/package.json"
  fi
}
trap restore_pkg EXIT

ENGINE="$ROOT/packages/react-native-engine-native/ios/EngineNative.xcframework"
SECP="$ROOT/packages/react-native-secp-native/ios/SecpNative.xcframework"
if [[ ! -d "$ENGINE" || ! -d "$SECP" ]]; then
  echo "Rust xcframeworks are not in this checkout."
  echo "The E2E iOS binary will use the pure-JS crypto path (index.js already falls back)."
  echo "To link the native engines, copy the xcframeworks as the README describes and re-run."
  cp "$ROOT/package.json" "$ROOT/package.json.e2e-bak"
  node -e '
    const fs = require("fs");
    const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
    p.expo = p.expo || {};
    p.expo.autolinking = p.expo.autolinking || {};
    const exclude = new Set([...(p.expo.autolinking.exclude || []), "react-native-engine-native", "react-native-secp-native"]);
    p.expo.autolinking.exclude = [...exclude];
    fs.writeFileSync("package.json", JSON.stringify(p, null, 2) + "\n");
  '
fi

UDID="${E2E_IOS_UDID:-}"
if [[ -z "$UDID" ]]; then
  UDID="$(xcrun simctl list devices available -j | node -e '
    const data = JSON.parse(require("fs").readFileSync(0, "utf8"));
    const devices = Object.values(data.devices || {}).flat();
    const phones = devices.filter(d => d.isAvailable && /^iPhone /.test(d.name));
    if (!phones.length) {
      console.error("No available iPhone simulator. Install a runtime in Xcode.");
      process.exit(1);
    }
    const preferred = phones.find(d => d.name === "iPhone 16") || phones[phones.length - 1];
    process.stdout.write(preferred.udid);
  ')"
fi
echo "E2E iOS simulator: $UDID"

if [[ "${E2E_IOS_ERASE:-}" == "1" ]]; then
  xcrun simctl shutdown "$UDID" || true
  xcrun simctl erase "$UDID"
fi
xcrun simctl boot "$UDID" || true
xcrun simctl bootstatus "$UDID" -b

# Expo's device scan writes ~/.expo/devicectl-exists. On a fresh runner that
# directory does not exist, and the write throws ENOENT before the build.
# --device generic builds the Release .app and returns. Launching through
# `expo run:ios --device <udid>` opens the dev-client Metro URL and then
# waits until the job times out, even though the JS bundle is already embedded.
mkdir -p "${HOME}/.expo" "$ROOT/.expo" "$ROOT/e2e/artifacts" "$ROOT/.expo/ios-app"
set +e
npx expo run:ios --configuration Release --device generic --no-bundler --output "$ROOT/.expo/ios-app"
build_code=$?
# xcpretty reports "0 error(s)" and GitHub truncates the streamed log before
# the real xcodebuild line. The full logs are what the next failure needs.
cp "$ROOT/.expo/xcodebuild.log" "$ROOT/.expo/xcodebuild-error.log" "$ROOT/e2e/artifacts/" 2>/dev/null || true
if [[ "$build_code" -ne 0 ]]; then
  # Expo reprints stdout into the thrown error, and GitHub then cuts the step
  # log before the real xcodebuild line. Print the short part here.
  echo "----- xcodebuild error lines -----"
  grep -n "error:" "$ROOT/.expo/xcodebuild-error.log" 2>/dev/null | head -n 40 || true
  echo "----- xcodebuild-error.log (tail) -----"
  tail -n 80 "$ROOT/.expo/xcodebuild-error.log" 2>/dev/null || true
  exit "$build_code"
fi
set -e

shopt -s nullglob
built=("$ROOT/.expo/ios-app/"*.app)
if [[ ${#built[@]} -ne 1 ]]; then
  echo "Expected one Release .app under $ROOT/.expo/ios-app" >&2
  ls -la "$ROOT/.expo/ios-app" >&2 || true
  exit 1
fi
echo "Installing ${built[0]}"
xcrun simctl install "$UDID" "${built[0]}"

export MAESTRO_DEVICE="$UDID"
set +e
bash "$ROOT/scripts/e2e/maestro.sh"
code=$?
mkdir -p "$ROOT/e2e/artifacts/maestro"
if [[ -d "${HOME}/.maestro/tests" ]]; then
  cp -R "${HOME}/.maestro/tests/." "$ROOT/e2e/artifacts/maestro/" || true
fi
if [[ "$code" -ne 0 ]]; then
  xcrun simctl spawn "$UDID" log show --last 5m > "$ROOT/e2e/artifacts/simulator.log" || true
fi
exit "$code"
