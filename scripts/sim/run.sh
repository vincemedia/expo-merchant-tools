#!/usr/bin/env bash
# Install the simulator binary and walk the app with Maestro, then search the
# device log for crashes and JavaScript errors.
#
#   bash scripts/sim/run.sh <ios|android> [mock|live] [flow.yaml ...]
#
# SIM_OUTPUT_DIR      where scripts/sim/build.sh put the binary; results go
#                     to SIM_OUTPUT_DIR/sim-results/<platform>-<mode>.
# SIM_IOS_UDID        the simulator   (scripts/sim/devices.sh prints both)
# SIM_ANDROID_SERIAL  the emulator
# SIM_SKIP_INSTALL=1  keep the installed app and its wallet
# SIM_FLOW_ENV        values for the flows, e.g. "NETWORK=Teratest TO=@name"
#
# mock, no flows named: the CI journeys (a fresh wallet), then e2e/sim/*.yaml.
# live, no flows named: e2e/sim/live/*.yaml on the wallet that is already there.
# A fresh install clears this app's storage on this device only.
set -uo pipefail

PLATFORM="${1:-}"
MODE="${2:-mock}"
shift $(( $# > 2 ? 2 : $# ))
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
if [[ "$PLATFORM" != "ios" && "$PLATFORM" != "android" ]] || [[ "$MODE" != "mock" && "$MODE" != "live" ]]; then
  echo "usage: bash scripts/sim/run.sh <ios|android> [mock|live] [flow.yaml ...]" >&2
  exit 64
fi
OUT="${SIM_OUTPUT_DIR:?SIM_OUTPUT_DIR is not set}"
RESULTS="$OUT/sim-results/$PLATFORM-$MODE"
mkdir -p "$RESULTS"

if [[ "$PLATFORM" == "ios" ]]; then
  DEVICE="${SIM_IOS_UDID:?SIM_IOS_UDID is not set (bash scripts/sim/devices.sh)}"
  EXT=app
else
  DEVICE="${SIM_ANDROID_SERIAL:?SIM_ANDROID_SERIAL is not set (bash scripts/sim/devices.sh)}"
  EXT=apk
fi

if [[ "${SIM_SKIP_INSTALL:-}" != "1" ]]; then
  BIN="$(ls -d "$OUT"/bsv-wallet-sim-"$MODE"-*."$EXT" 2>/dev/null | sort | tail -n 1)"
  if [[ -z "$BIN" ]]; then
    echo "No $MODE binary in $OUT. Run scripts/sim/build.sh $PLATFORM $MODE first." >&2
    exit 1
  fi
  echo "Install: $BIN"
  if [[ "$PLATFORM" == "ios" ]]; then
    xcrun simctl install "$DEVICE" "$BIN" || exit 1
  else
    adb -s "$DEVICE" install -r "$BIN" > /dev/null || exit 1
  fi
fi

FLOWS=("$@")
if [[ ${#FLOWS[@]} -eq 0 ]]; then
  if [[ "$MODE" == "mock" ]]; then
    FLOWS=(e2e/ci/restore-journey.yaml e2e/ci/activity-sample.yaml e2e/ci/create-journey.yaml e2e/sim/[0-9]*.yaml)
  else
    FLOWS=(e2e/sim/live/[0-9]*.yaml)
  fi
fi

ENV_ARGS=()
for pair in ${SIM_FLOW_ENV:-}; do ENV_ARGS+=(-e "$pair"); done

START="$(date '+%Y-%m-%d %H:%M:%S')"
[[ "$PLATFORM" == "android" ]] && adb -s "$DEVICE" logcat -c
# One flow at a time: a failure in one screen must not hide the next.
FAILED=()
SECOND_RUN=()
for flow in "${FLOWS[@]}"; do
  name="$(basename "$flow" .yaml)"
  echo "== $flow"
  run_flow() {
    (cd "$RESULTS" && maestro --device "$DEVICE" test ${ENV_ARGS[@]+"${ENV_ARGS[@]}"} --debug-output "$RESULTS/$name" "$ROOT/$flow" > "$RESULTS/$name.log" 2>&1)
  }
  ok=1
  run_flow || ok=0
  # The emulator's adb link can drop for a moment. That is not a result of
  # the app: the flow gets one more run, and the output says so.
  newest="$(ls -td "$RESULTS/$name"/.maestro/tests/*/ 2>/dev/null | head -n 1)"
  if [[ $ok -eq 0 && "$PLATFORM" == "android" ]] && grep -qE "device offline|Device server died|device '[^']*' not found" "$RESULTS/$name.log" "${newest}maestro.log" 2>/dev/null; then
    echo "   adb link dropped: second run (first run: $name.first.log)"
    cp "$RESULTS/$name.log" "$RESULTS/$name.first.log"
    SECOND_RUN+=("$flow")
    adb -s "$DEVICE" wait-for-device
    ok=1
    run_flow || ok=0
  fi
  if [[ $ok -eq 0 ]]; then
    FAILED+=("$flow")
    grep -E "FAILED|Assertion|not found|Element" "$RESULTS/$name.log" | tail -n 4
  fi
done

# The device's own account of the run.
if [[ "$PLATFORM" == "ios" ]]; then
  xcrun simctl spawn "$DEVICE" log show --start "$START" --style compact \
    --predicate 'processImagePath CONTAINS "BSVWallet" OR process == "ReportCrash"' > "$RESULTS/device.log" 2>/dev/null
  ls "$HOME/Library/Logs/DiagnosticReports" 2>/dev/null | grep -i "bsv" > "$RESULTS/crash-reports.txt" || true
else
  adb -s "$DEVICE" logcat -d > "$RESULTS/device.log"
fi
grep -nE "FATAL EXCEPTION|ReactNativeJS.*(Error|Unhandled|Warning: )|Unhandled (JS|promise)|JavaScript error|TypeError|ReferenceError|Invariant Violation|SIGABRT|SIGSEGV|ANR in org\.bsvblockchain" \
  "$RESULTS/device.log" | cut -c1-400 > "$RESULTS/log-findings.txt"

echo
echo "Results: $RESULTS"
echo "Log lines to review: $(wc -l < "$RESULTS/log-findings.txt" | tr -d ' ') ($RESULTS/log-findings.txt)"
if [[ ${#FAILED[@]} -gt 0 ]]; then
  echo "Failed flows (${#FAILED[@]} of ${#FLOWS[@]}):"
  printf '  %s\n' "${FAILED[@]}"
  exit 1
fi
echo "All ${#FLOWS[@]} flows passed."
if [[ ${#SECOND_RUN[@]} -gt 0 ]]; then
  echo "Passed on the second run, after a dropped adb link:"
  printf '  %s\n' "${SECOND_RUN[@]}"
fi
