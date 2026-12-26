#!/usr/bin/env bash
# Prebuild and assemble a release APK with the E2E flags inlined.
# The APK is signed with the debug keystore (Expo's local release default).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
# shellcheck disable=SC1091
source "$ROOT/scripts/e2e/env.sh"

if [[ -z "${ANDROID_HOME:-}${ANDROID_SDK_ROOT:-}" ]]; then
  echo "ANDROID_HOME is not set. Install the Android SDK and point ANDROID_HOME at it." >&2
  echo "See TESTING.md." >&2
  exit 1
fi

if [[ -z "${E2E_ANDROID_ARCH:-}" ]]; then
  case "$(uname -m)" in
    arm64|aarch64) E2E_ANDROID_ARCH=arm64-v8a ;;
    *) E2E_ANDROID_ARCH=x86_64 ;;
  esac
fi

echo "E2E Android ABI: $E2E_ANDROID_ARCH"

npx expo prebuild --platform android --no-install

PROPS="$ROOT/android/gradle.properties"
touch "$PROPS"
# R8 on this app runs out of heap on a GitHub-hosted runner
# (minifyReleaseWithR8: Java heap space). The E2E binary is still a release
# build with the JS bundle embedded. Store builds keep minify: EAS does not
# run this script.
python3 - "$PROPS" "$E2E_ANDROID_ARCH" << 'PY'
import re, sys
path, arch = sys.argv[1], sys.argv[2]
text = open(path).read()
def setprop(text, key, value):
    line = f"{key}={value}"
    if re.search(rf"^{re.escape(key)}=", text, flags=re.M):
        return re.sub(rf"^{re.escape(key)}=.*$", line, text, flags=re.M)
    if text and not text.endswith("\n"):
        text += "\n"
    return text + line + "\n"
text = setprop(text, "reactNativeArchitectures", arch)
text = setprop(text, "android.enableMinifyInReleaseBuilds", "false")
text = setprop(text, "android.enableShrinkResourcesInReleaseBuilds", "false")
text = setprop(text, "org.gradle.jvmargs", "-Xmx4g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8")
text = setprop(text, "org.gradle.workers.max", "2")
open(path, "w").write(text)
PY

cd "$ROOT/android"
./gradlew :app:assembleRelease --no-daemon

APK="$ROOT/android/app/build/outputs/apk/release/app-release.apk"
if [[ ! -f "$APK" ]]; then
  echo "Release APK was not produced at $APK" >&2
  exit 1
fi
echo "E2E APK: $APK"
