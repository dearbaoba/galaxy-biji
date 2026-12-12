#!/bin/sh
set -eu
SDK=/opt/android-sdk
BT="$SDK/build-tools/35.0.0"
JAR="$SDK/platforms/android-35/android.jar"
ROOT=/workspace/android
APP="$ROOT/app/src/main"
BUILD="$ROOT/build"
OUT=/workspace/artifacts/笔记.apk
CLIENT=/workspace/dist/client

if [ -f "$CLIENT/_shell.html" ]; then
  rm -rf "$APP/assets"
  mkdir -p "$APP/assets"
  cp -a "$CLIENT/." "$APP/assets/"
  css=$(find "$APP/assets/assets" -maxdepth 1 -name 'styles-*.css' -printf '%f\n' | head -n 1)
  if [ -n "$css" ]; then
    sed -i "s|styles-[A-Za-z0-9_-]*\\.css|$css|g" "$APP/assets/_shell.html"
  fi
  cp "$APP/assets/_shell.html" "$APP/assets/index.html"
fi

rm -rf "$BUILD"
mkdir -p "$BUILD/gen" "$BUILD/classes" "$BUILD/dex" "$(dirname "$OUT")"

"$BT/aapt2" compile --dir "$APP/res" -o "$BUILD/res.zip"
"$BT/aapt2" link -o "$BUILD/unsigned.apk" \
  -I "$JAR" \
  --manifest "$APP/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  --min-sdk-version 34 \
  --target-sdk-version 35 \
  -A "$APP/assets" \
  "$BUILD/res.zip"

find "$APP/java" "$BUILD/gen" -name '*.java' > "$BUILD/sources.list"
javac --release 17 -encoding UTF-8 -classpath "$JAR" -d "$BUILD/classes" @"$BUILD/sources.list"
"$BT/d8" --min-api 34 --lib "$JAR" --output "$BUILD/dex" $(find "$BUILD/classes" -name '*.class')
jar uf "$BUILD/unsigned.apk" -C "$BUILD/dex" classes.dex
"$BT/zipalign" -p -f 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"

KS="$ROOT/release.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -storepass biji-local -keypass biji-local \
    -alias biji -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Biji, OU=Local, O=DigitalLog, L=Dongguan, ST=Guangdong, C=CN"
fi
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:biji-local --key-pass pass:biji-local \
  --ks-key-alias biji --out "$OUT" "$BUILD/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT"
ls -lh "$OUT"
