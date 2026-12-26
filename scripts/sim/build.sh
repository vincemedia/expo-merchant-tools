#!/usr/bin/env bash
# Build the E2E release binary for a simulator or an emulator, in a copy of
# the checkout on a volume with room for it.
#
#   SIM_WORK_DIR=<folder> bash scripts/sim/build.sh <ios|android> [mock|live]
#
# SIM_WORK_DIR    Required. The copy, node_modules, the native projects and
#                 every build product go here. Nothing is built in the checkout.
# SIM_OUTPUT_DIR  Where the binary and the build log go. Default: SIM_WORK_DIR/out.
#
# mock (default)  The CI binary: payments are recorded, nothing is broadcast.
# live            The two-device binary: the pay rails are called, on testnet
#                 or teratestnet only (src/e2e/flags.ts, e2eRailsAllowed).
set -euo pipefail

PLATFORM="${1:-}"
MODE="${2:-mock}"
if [[ "$PLATFORM" != "ios" && "$PLATFORM" != "android" ]] || [[ "$MODE" != "mock" && "$MODE" != "live" ]]; then
  echo "usage: SIM_WORK_DIR=<folder> bash scripts/sim/build.sh <ios|android> [mock|live]" >&2
  exit 64
fi
if [[ -z "${SIM_WORK_DIR:-}" ]]; then
  echo "SIM_WORK_DIR is not set. Point it at a folder with about 40 GB free." >&2
  exit 64
fi
# A path on an external volume that is not mounted must stop here, not fill
# the start-up disk through a folder of the same name.
if [[ "$SIM_WORK_DIR" == /Volumes/* ]]; then
  volume="/Volumes/$(echo "$SIM_WORK_DIR" | cut -d/ -f3)"
  if ! mount | grep -q " on $volume "; then
    echo "$volume is not mounted. Nothing was built." >&2
    exit 1
  fi
fi

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="$SIM_WORK_DIR/src"
OUT="${SIM_OUTPUT_DIR:-$SIM_WORK_DIR/out}"
DAY="$(date +%F)"
LOG="$OUT/$PLATFORM-local-$DAY-sim-$MODE.log"
mkdir -p "$WORK" "$OUT"

echo "Copy: $ROOT -> $WORK"
# The xcframeworks are not in git. A copy that has them keeps them. A local
# package's Gradle output stays too: the other platform's build can be in it.
rsync -a --delete \
  --exclude node_modules --exclude /ios --exclude /android --exclude .git \
  --exclude .expo --exclude e2e/artifacts --exclude .claude --exclude "/.sim-tmp-*" --exclude '*.xcframework' \
  --exclude '/packages/*/android/build' --exclude '/packages/*/android/.cxx' \
  "$ROOT/" "$WORK/"
cd "$WORK"

if [[ ! -d node_modules ]] || ! cmp -s package-lock.json node_modules/.sim-lock; then
  echo "npm ci (log: $OUT/npm-ci-$DAY-sim.log)"
  npm ci > "$OUT/npm-ci-$DAY-sim.log" 2>&1
  cp package-lock.json node_modules/.sim-lock
fi

# shellcheck disable=SC1091
source "$WORK/scripts/e2e/env.sh"
if [[ "$MODE" == "live" ]]; then
  export EXPO_PUBLIC_E2E_MOCK_BROADCAST=0
  export EXPO_PUBLIC_E2E_LIVE_TESTNET=1
fi
# Metro does not key its cache on EXPO_PUBLIC_ values. A mock bundle must not
# be served to a live build.
rm -rf "$WORK/.sim-tmp-$PLATFORM"
export TMPDIR="$WORK/.sim-tmp-$PLATFORM/"
mkdir -p "$TMPDIR"

# The native project changes only with these files. With the same ones as
# the last build, prebuild is left out, and Xcode or Gradle then rebuilds
# only the JavaScript bundle: minutes, not the half hour of a full build.
STAMP="$(cat package-lock.json app.config.js legacy-app.json plugins/* 2>/dev/null | shasum | cut -d' ' -f1)"
STAMP_FILE="$WORK/.sim-prebuild-$PLATFORM"
prebuild() {
  if [[ -d "$WORK/$PLATFORM" && "$(cat "$STAMP_FILE" 2>/dev/null)" == "$STAMP" ]]; then
    echo "Native project is current: prebuild skipped."
    return 0
  fi
  npx expo prebuild --platform "$PLATFORM" "$@" && echo "$STAMP" > "$STAMP_FILE"
}

if [[ "$PLATFORM" == "ios" ]]; then
  ENGINE="packages/react-native-engine-native/ios/EngineNative.xcframework"
  SECP="packages/react-native-secp-native/ios/SecpNative.xcframework"
  if [[ ! -d "$ENGINE" || ! -d "$SECP" ]]; then
    echo "Rust xcframeworks are not in $WORK. The binary uses the pure-JS crypto path."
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
  # CocoaPods stops on a path it cannot normalise when the locale is not UTF-8.
  export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
  # `set -e` does not apply inside a group that is followed by `||`.
  {
    prebuild &&
    workspace="$(ls -d ios/*.xcworkspace | head -n 1)" &&
    scheme="$(basename "$workspace" .xcworkspace)" &&
    xcodebuild -workspace "$workspace" -scheme "$scheme" -configuration Release \
      -sdk iphonesimulator -destination "generic/platform=iOS Simulator" \
      -derivedDataPath "$SIM_WORK_DIR/derived-ios" build
  } > "$LOG" 2>&1 || { echo "iOS build failed. Last lines of $LOG:" >&2; grep -n "error:" "$LOG" | tail -n 30 >&2; tail -n 30 "$LOG" >&2; exit 1; }
  shopt -s nullglob
  built=("$SIM_WORK_DIR/derived-ios/Build/Products/Release-iphonesimulator/"*.app)
  if [[ ${#built[@]} -ne 1 ]]; then
    echo "Expected one Release .app, found ${#built[@]}." >&2
    exit 1
  fi
  BIN="$OUT/bsv-wallet-sim-$MODE-$DAY.app"
  rm -rf "$BIN"
  cp -R "${built[0]}" "$BIN"
else
  if [[ -z "${ANDROID_HOME:-}${ANDROID_SDK_ROOT:-}" ]]; then
    echo "ANDROID_HOME is not set." >&2
    exit 1
  fi
  case "$(uname -m)" in
    arm64|aarch64) ARCH="${E2E_ANDROID_ARCH:-arm64-v8a}" ;;
    *) ARCH="${E2E_ANDROID_ARCH:-x86_64}" ;;
  esac
  {
    prebuild --no-install &&
    {
      echo "reactNativeArchitectures=$ARCH"
      # The same reason as scripts/e2e/android-build.sh: still a release
      # build with the bundle embedded, without the R8 pass.
      echo "android.enableMinifyInReleaseBuilds=false"
      echo "android.enableShrinkResourcesInReleaseBuilds=false"
      echo "org.gradle.jvmargs=-Xmx8g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8"
    } >> android/gradle.properties &&
    (cd android && ./gradlew :app:assembleRelease --no-daemon)
  } > "$LOG" 2>&1 || { echo "Android build failed. Last lines of $LOG:" >&2; tail -n 40 "$LOG" >&2; exit 1; }
  BIN="$OUT/bsv-wallet-sim-$MODE-$DAY.apk"
  cp android/app/build/outputs/apk/release/app-release.apk "$BIN"
fi

echo "Built: $BIN"
echo "Log:   $LOG"
