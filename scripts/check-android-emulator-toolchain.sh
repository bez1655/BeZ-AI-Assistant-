#!/usr/bin/env bash
# SDK Manager installs official side-by-side packages and validates archive checksums.
set -euo pipefail

sdk=${ANDROID_HOME:?Missing Android SDK root}
ndk="$sdk/ndk/27.0.12077973"
cmake="$sdk/cmake/3.22.1"
toolchain="$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin"

test -r "$ndk/source.properties"
test -r "$cmake/source.properties"
grep -Eq '^Pkg\.Revision[[:blank:]]*=[[:blank:]]*27\.0\.12077973[[:blank:]]*$' "$ndk/source.properties"
grep -Eq '^Pkg\.Revision[[:blank:]]*=[[:blank:]]*3\.22\.1[[:blank:]]*$' "$cmake/source.properties"
test -x "$toolchain/x86_64-linux-android24-clang"
test -x "$cmake/bin/cmake"
"$toolchain/x86_64-linux-android24-clang" --version
"$cmake/bin/cmake" --version
echo 'Verified Android NDK 27.0.12077973 and CMake 3.22.1 for x86_64 TEST.'
