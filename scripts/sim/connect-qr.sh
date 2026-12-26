#!/usr/bin/env bash
# Give a website's sign-in QR code to the wallet on a simulator or an emulator.
# Neither has a camera that can see the Mac's screen, so the code's link is
# read on the Mac and opened on the device, as the phone's own camera would.
#
#   bash scripts/sim/connect-qr.sh [ios|android|both] [<image> | <link>]
#
# No second argument: the Mac's screen is captured and searched for the code.
# (macOS asks once for Screen Recording access for the terminal.)
# SIM_IOS_UDID       the simulator (default: booted)
# SIM_ANDROID_SERIAL the emulator (default: the only one attached)
#
# Only a wallet sign-in link is passed on. Its expiry is short: have the
# wallet open on Home before the website shows the code.
set -euo pipefail

TARGET="${1:-both}"
SOURCE="${2:-}"
HERE="$(cd "$(dirname "$0")" && pwd)"
PAIR='^bsv-(wallet|browser)://pair\?[A-Za-z0-9%._~&=+:/-]+$'

if [[ "$TARGET" != "ios" && "$TARGET" != "android" && "$TARGET" != "both" ]]; then
  echo "usage: bash scripts/sim/connect-qr.sh [ios|android|both] [<image> | <link>]" >&2
  exit 64
fi

if [[ "$SOURCE" =~ ^bsv- ]]; then
  LINK="$SOURCE"
else
  IMAGE="$SOURCE"
  if [[ -z "$IMAGE" ]]; then
    IMAGE="$(mktemp -t sim-qr).png"
    trap 'rm -f "$IMAGE"' EXIT
    screencapture -x "$IMAGE"
  fi
  FOUND="$(swift "$HERE/decode-qr.swift" "$IMAGE" || true)"
  LINK="$(echo "$FOUND" | grep -E '^bsv-(wallet|browser)://pair' | head -n 1 || true)"
fi

if [[ -z "${LINK:-}" ]] || ! [[ "$LINK" =~ $PAIR ]]; then
  echo "No wallet sign-in code was found. Nothing was opened." >&2
  if [[ -n "${FOUND:-}" ]]; then
    echo "QR codes in the image that are not a sign-in code:" >&2
    echo "$FOUND" | cut -c 1-200 >&2
  fi
  exit 1
fi
echo "Sign-in code for: $(node -e 'console.log(new URL(process.argv[1]).searchParams.get("origin") || "(no origin)")' "$LINK")"

if [[ "$TARGET" == "ios" || "$TARGET" == "both" ]]; then
  xcrun simctl openurl "${SIM_IOS_UDID:-booted}" "$LINK"
  echo "Opened on the iOS simulator. Confirm \"Open\" if iOS asks."
fi
if [[ "$TARGET" == "android" || "$TARGET" == "both" ]]; then
  SERIAL=()
  [[ -n "${SIM_ANDROID_SERIAL:-}" ]] && SERIAL=(-s "$SIM_ANDROID_SERIAL")
  # The inner quotes keep the device shell from splitting the link on `&`.
  adb ${SERIAL[@]+"${SERIAL[@]}"} shell "am start -a android.intent.action.VIEW -d '$LINK' org.bsvblockchain.wallet" > /dev/null
  echo "Opened on the Android emulator."
fi
