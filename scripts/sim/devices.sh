#!/usr/bin/env bash
# Make and start the two devices the suite owns. It never touches another
# simulator or emulator: those can hold wallets a person still needs.
#
#   bash scripts/sim/devices.sh            # create if missing, boot both
#   eval "$(bash scripts/sim/devices.sh)"  # the same, and export the ids
#
# iOS      "BSV E2E iPhone": the newest iPhone Pro on the newest iOS runtime.
# Android  "BSV_E2E_Pixel_9": a copy of an existing API-level AVD's hardware
#          profile (SIM_ANDROID_TEMPLATE, default Pixel_9), with new, empty data.
# SIM_AVD_DIR  where the emulator's data goes. Default: ~/.android/avd.
set -euo pipefail

IOS_NAME="BSV E2E iPhone"
AVD_NAME="BSV_E2E_Pixel_9"
say() { echo "$@" >&2; }

# --- iOS ---------------------------------------------------------------------
UDID="$(xcrun simctl list devices available -j | node -e '
  const d = JSON.parse(require("fs").readFileSync(0, "utf8")).devices;
  const hit = Object.values(d).flat().find(x => x.name === process.argv[1]);
  process.stdout.write(hit ? hit.udid : "");' "$IOS_NAME")"
if [[ -z "$UDID" ]]; then
  RUNTIME="$(xcrun simctl list runtimes available -j | node -e '
    const r = JSON.parse(require("fs").readFileSync(0, "utf8")).runtimes.filter(x => x.platform === "iOS");
    r.sort((a, b) => a.version.localeCompare(b.version, undefined, { numeric: true }));
    process.stdout.write(JSON.stringify(r[r.length - 1]));')"
  TYPE="$(node -e '
    const r = JSON.parse(process.argv[1]);
    const pros = r.supportedDeviceTypes.filter(t => /^iPhone \d+ Pro$/.test(t.name));
    pros.sort((a, b) => parseInt(a.name.slice(7)) - parseInt(b.name.slice(7)));
    if (!pros.length) { console.error("No iPhone Pro device type for " + r.name); process.exit(1); }
    process.stdout.write(pros[pros.length - 1].identifier);' "$RUNTIME")"
  RUNTIME_ID="$(node -e 'process.stdout.write(JSON.parse(process.argv[1]).identifier)' "$RUNTIME")"
  UDID="$(xcrun simctl create "$IOS_NAME" "$TYPE" "$RUNTIME_ID")"
  say "Created $IOS_NAME ($TYPE, $RUNTIME_ID)"
fi
xcrun simctl boot "$UDID" 2>/dev/null || true
xcrun simctl bootstatus "$UDID" -b > /dev/null
say "iOS: $IOS_NAME $UDID"

# --- Android -----------------------------------------------------------------
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [[ -z "$SDK" ]]; then say "ANDROID_HOME is not set."; exit 1; fi
AVD_HOME="${ANDROID_AVD_HOME:-$HOME/.android/avd}"
if [[ ! -f "$AVD_HOME/$AVD_NAME.ini" ]]; then
  TEMPLATE="${SIM_ANDROID_TEMPLATE:-Pixel_9}"
  if [[ ! -f "$AVD_HOME/$TEMPLATE.avd/config.ini" ]]; then
    say "No AVD named $TEMPLATE to copy. Make one in Android Studio, or set SIM_ANDROID_TEMPLATE."
    exit 1
  fi
  DATA="${SIM_AVD_DIR:-$AVD_HOME}/$AVD_NAME.avd"
  mkdir -p "$DATA"
  sed -e "s/^AvdId=.*/AvdId=$AVD_NAME/" -e "s/^avd.ini.displayname=.*/avd.ini.displayname=BSV E2E Pixel/" \
    "$AVD_HOME/$TEMPLATE.avd/config.ini" > "$DATA/config.ini"
  TARGET="$(grep -E '^target=' "$AVD_HOME/$TEMPLATE.ini" || echo target=android-36)"
  printf 'avd.ini.encoding=UTF-8\npath=%s\n%s\n' "$DATA" "$TARGET" > "$AVD_HOME/$AVD_NAME.ini"
  say "Created $AVD_NAME from $TEMPLATE"
fi
SERIAL=""
for s in $(adb devices | awk 'NR>1 && $2=="device" {print $1}'); do
  if [[ "$(adb -s "$s" emu avd name 2>/dev/null | head -n 1 | tr -d '\r')" == "$AVD_NAME" ]]; then SERIAL="$s"; fi
done
if [[ -z "$SERIAL" ]]; then
  nohup "$SDK/emulator/emulator" -avd "$AVD_NAME" -no-snapshot-save -no-boot-anim > /dev/null 2>&1 &
  for _ in $(seq 1 90); do
    sleep 2
    for s in $(adb devices | awk 'NR>1 && $2=="device" {print $1}'); do
      if [[ "$(adb -s "$s" emu avd name 2>/dev/null | head -n 1 | tr -d '\r')" == "$AVD_NAME" ]]; then SERIAL="$s"; fi
    done
    [[ -n "$SERIAL" && "$(adb -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == "1" ]] && break
  done
fi
if [[ -z "$SERIAL" ]]; then say "The emulator did not start."; exit 1; fi
# The same settings as scripts/e2e/prepare-device.sh, on this device only.
adb -s "$SERIAL" shell settings put global window_animation_scale 0
adb -s "$SERIAL" shell settings put global transition_animation_scale 0
adb -s "$SERIAL" shell settings put global animator_duration_scale 0
adb -s "$SERIAL" shell settings put secure stylus_handwriting_enabled 0 || true
adb -s "$SERIAL" shell settings put secure show_ime_with_hard_keyboard 0 || true
say "Android: $AVD_NAME $SERIAL"

echo "export SIM_IOS_UDID=$UDID"
echo "export SIM_ANDROID_SERIAL=$SERIAL"
