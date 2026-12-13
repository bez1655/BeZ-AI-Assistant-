#!/usr/bin/env bash
# Runs only on the fresh, offline AVD allocated by the Android smoke workflow.
set -euo pipefail

[[ "${GITHUB_ACTIONS:-}" == true && "${BEZ_TEST_AVD:-}" == bez-smoke-* ]] || exit 2
apk=${1:?Pass the x86_64 TEST APK}
pkg=com.bez.ai.assistant
port=5556
serial="emulator-${port}"
sdk=${ANDROID_HOME:?Android SDK not found}
image='system-images;android-35;google_apis;x86_64'

export ANDROID_AVD_HOME
ANDROID_AVD_HOME=$(mktemp -d)
printf 'no\n' | avdmanager create avd -n "$BEZ_TEST_AVD" -k "$image" --device pixel_6
"$sdk/emulator/emulator" -avd "$BEZ_TEST_AVD" -port "$port" -no-window -no-audio -no-snapshot-load -no-boot-anim \
  > "$ANDROID_AVD_HOME/emulator.log" 2>&1 &
emu_pid=$!
trap 'kill "$emu_pid" 2>/dev/null || true' EXIT

adb=(adb -s "$serial")
timeout 120 "${adb[@]}" wait-for-device
for attempt in {1..120}; do
  [[ "$("${adb[@]}" shell getprop sys.boot_completed | tr -d '\r')" != 1 ]] || break
  kill -0 "$emu_pid"
  sleep 2
done
[[ "$("${adb[@]}" shell getprop sys.boot_completed | tr -d '\r')" == 1 ]]
[[ "$("${adb[@]}" emu avd name | head -n1 | tr -d '\r')" == "$BEZ_TEST_AVD" ]]
[[ "$("${adb[@]}" shell getprop ro.kernel.qemu | tr -d '\r')" == 1 ]]
[[ "$("${adb[@]}" shell getprop ro.product.cpu.abi | tr -d '\r')" == x86_64 ]]
[[ -z "$("${adb[@]}" shell pm path "$pkg" | tr -d '\r')" ]]

"${adb[@]}" shell cmd connectivity airplane-mode enable
"${adb[@]}" shell svc wifi disable
"${adb[@]}" shell svc data disable
[[ "$("${adb[@]}" shell settings get global airplane_mode_on | tr -d '\r')" == 1 ]]
"$sdk/build-tools/35.0.0/apksigner" verify "$apk"
badging=$("$sdk/build-tools/35.0.0/aapt" dump badging "$apk")
grep -Fq "package: name='$pkg'" <<< "$badging"
grep -Eq "^native-code:.*'x86_64'" <<< "$badging"
"${adb[@]}" install "$apk"
activity=$("${adb[@]}" shell cmd package resolve-activity --brief -a android.intent.action.MAIN \
  -c android.intent.category.LAUNCHER "$pkg" | tr -d '\r' | tail -n1)
[[ "$activity" == "$pkg/"* ]]
result=$("${adb[@]}" shell am start -W -n "$activity")
grep -Fq 'Status: ok' <<< "$result"
sleep 25
"${adb[@]}" shell pidof "$pkg" > /dev/null
state=$("${adb[@]}" shell dumpsys activity activities)
grep -E 'topResumedActivity|mResumedActivity' <<< "$state" | grep -F "$pkg/" > /dev/null
crashes=$("${adb[@]}" logcat -b crash -d)
if grep -Fq "Process: $pkg," <<< "$crashes"; then
  echo 'TEST application crashed on the fresh AVD' >&2
  exit 1
fi

echo 'PASS: fresh x86_64 Android 35 AVD, launch offline, foreground alive, no recorded app crash.'
