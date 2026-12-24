#!/usr/bin/env bash
# Builds a test APK from the web pages in this repository.
# Needs: apt-get install aapt apksigner zipalign dalvik-exchange, and a JDK.
# Usage: android/build.sh ANDROID_JAR KEYSTORE OUT_DIR VERSION_CODE
#   ANDROID_JAR  the Android 14 framework jar (android.jar from the SDK, or org.robolectric:android-all)
#   KEYSTORE     made on first use. Keep it: updates install over the old app only with the same key.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")
jar=$(realpath "$1")
key=$(realpath -m "$2")
mkdir -p "$3"
out=$(realpath "$3")
code=${4:-1}
work=$(mktemp -d)
echo "working in $work"

mkdir -p "$work/assets/www" "$work/gen" "$work/classes"
grep -qE "\[(YOUR NAME|PRIVACY EMAIL|SERVER LOCATION)" "$root/privacy.html" && echo "NOTE: privacy.html still has places to fill in. Do not release this build."
cp -r "$root/index.html" "$root/privacy.html" "$root/css" "$root/js" "$work/assets/www/"

aapt package -f -m -J "$work/gen" -M "$here/AndroidManifest.xml" -S "$here/res" -I "$jar"
javac -nowarn --release 8 -cp "$jar" -d "$work/classes" "$work"/gen/app/teatime/family/*.java "$here"/src/app/teatime/family/*.java
dalvik-exchange --dex --min-sdk-version=26 --output="$work/classes.dex" "$work/classes"

aapt package -f -M "$here/AndroidManifest.xml" -S "$here/res" -A "$work/assets" -I "$jar" \
  --min-sdk-version 26 --target-sdk-version 34 --version-code "$code" --version-name "0.$code" -F "$work/raw.apk"
(cd "$work" && aapt add raw.apk classes.dex)
zipalign -f 4 "$work/raw.apk" "$work/aligned.apk"

if [ ! -f "$key" ]; then
  keytool -genkeypair -keystore "$key" -storepass teatime -keypass teatime -alias tea -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Tea time test"
fi
apksigner sign --ks "$key" --ks-pass pass:teatime --out "$out/tea-time.apk" "$work/aligned.apk"
apksigner verify --verbose "$out/tea-time.apk"
