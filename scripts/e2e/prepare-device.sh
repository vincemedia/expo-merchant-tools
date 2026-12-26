#!/usr/bin/env bash
# Animator scales and the stylus tutorial, which otherwise eats the first text entry.
set -euo pipefail

adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb shell settings put secure stylus_handwriting_enabled 0 || true
adb shell settings put secure show_ime_with_hard_keyboard 0 || true
