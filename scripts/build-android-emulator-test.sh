#!/usr/bin/env bash
# Called only from the Android QA reusable job with this run's Gradle cache.
set -euo pipefail

sdk=${ANDROID_HOME:?Missing Android SDK root}
ndk="$sdk/ndk/27.0.12077973"
test -x "$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/x86_64-linux-android24-clang"
grep -Eq '^Pkg\.Revision[[:blank:]]*=[[:blank:]]*27\.0\.12077973[[:blank:]]*$' "$ndk/source.properties"
script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)

export BEZ_OFFLINE_NDK_PATH="$ndk"

args=(
  --init-script "$script_dir/android-emulator-ndk.init.gradle"
  :app:assembleRelease
  -PreactNativeArchitectures=x86_64
  --no-daemon
  --max-workers=2
  --stacktrace
  '-Dorg.gradle.jvmargs=-Xmx3072m -XX:MaxMetaspaceSize=1536m -Dfile.encoding=UTF-8'
)
log=$(mktemp)

# Prefer local cached bytes. Some x86-only artifacts may need an official online resolution.
if ./gradlew "${args[@]}" --offline 2>&1 | tee "$log"; then
  exit 0
fi
if ! grep -Eq 'No cached (version|resource).*available for offline mode|is not available for offline mode' "$log"; then
  echo 'Offline build failed for a reason other than a missing dependency; not retrying.' >&2
  exit 1
fi

echo 'Dependency cache does not include an x86-specific input; making one bounded request to configured repositories.'
sleep 45
./gradlew "${args[@]}"
