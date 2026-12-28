#!/usr/bin/env bash
# Manual APK build (no Gradle): aapt2 + javac + d8 + zipalign + apksigner
set -euo pipefail
cd "$(dirname "$0")"
SRC="$PWD"
OUT_DIR="$SRC"

# Use JAVA_HOME/ANDROID_HOME from the environment; fall back to local tool dirs if present
[ -z "${JAVA_HOME:-}" ] && [ -d "$HOME/workspace/tools/jdk-17.0.21.1+2" ] && export JAVA_HOME="$HOME/workspace/tools/jdk-17.0.21.1+2"
[ -z "${ANDROID_HOME:-}" ] && [ -d "$HOME/workspace/tools/android-sdk" ] && export ANDROID_HOME="$HOME/workspace/tools/android-sdk"
: "${ANDROID_HOME:?Set ANDROID_HOME to your Android SDK path}"
export PATH="$JAVA_HOME/bin:$PATH"
BT="$(ls -d "$ANDROID_HOME"/build-tools/*/ 2>/dev/null | sort -V | tail -1)"
BT="${BT%/}"
[ -n "$BT" ] || { echo "No build-tools found under $ANDROID_HOME"; exit 1; }
ANDROID_JAR="$ANDROID_HOME/platforms/android-34/android.jar"
BUILD="$SRC/build"
rm -rf "$BUILD"
mkdir -p "$BUILD/compiled" "$BUILD/classes" "$BUILD/dex" "$BUILD/gen"

echo "== aapt2 compile"
"$BT/aapt2" compile --dir "$SRC/res" -o "$BUILD/compiled/res.zip"

echo "== aapt2 link"
"$BT/aapt2" link \
  -o "$BUILD/unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$SRC/AndroidManifest.xml" \
  -A "$SRC/assets" \
  -R "$BUILD/compiled/res.zip" \
  --java "$BUILD/gen" \
  --auto-add-overlay \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  --version-code 12 \
  --version-name 2.1

echo "== javac"
find "$SRC/src" -name '*.java' > "$BUILD/sources.txt"
javac -encoding UTF-8 -source 8 -target 8 -nowarn \
  -cp "$ANDROID_JAR:$SRC/libs/jsch.jar" \
  -d "$BUILD/classes" @"$BUILD/sources.txt"

echo "== d8"
"$BT/d8" --lib "$ANDROID_JAR" --min-api 24 --output "$BUILD/dex" \
  $(find "$BUILD/classes" -name '*.class') "$SRC/libs/jsch.jar"

echo "== add dex"
python3 - "$BUILD/unsigned.apk" "$BUILD/dex/classes.dex" <<'PY'
import sys, zipfile
apk, dex = sys.argv[1], sys.argv[2]
import os
src = os.path.dirname(os.path.dirname(apk)) if False else None
with zipfile.ZipFile(apk, 'a', zipfile.ZIP_DEFLATED) as z:
    z.write(dex, 'classes.dex')
    # Bundled native Java toolchain (ECJ compiler + D8 dexer, AIDE-style)
    base = os.path.join(os.path.dirname(os.path.abspath(apk)), '..')
    for name, arc in [('libs/ecj.dex', 'classes2.dex'), ('libs/d8.dex', 'classes3.dex')]:
        path = os.path.normpath(os.path.join(base, name))
        if os.path.exists(path):
            z.write(path, arc)
PY

echo "== zipalign"
"$BT/zipalign" -f -p 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"

if [ ! -f "$SRC/debug.keystore" ]; then
  echo "== generating debug keystore"
  keytool -genkeypair -keystore "$SRC/debug.keystore" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=VS Code Editor Debug,O=Migdad,C=SD"
fi

echo "== apksigner"
"$BT/apksigner" sign --ks "$SRC/debug.keystore" --ks-pass pass:android --key-pass pass:android \
  --out "$OUT_DIR/VSCode-Editor.apk" "$BUILD/aligned.apk"

echo "== verify"
"$BT/apksigner" verify --verbose "$OUT_DIR/VSCode-Editor.apk"
"$BT/aapt2" dump badging "$OUT_DIR/VSCode-Editor.apk" | sed -n "1,8p"
ls -lh "$OUT_DIR/VSCode-Editor.apk"
echo "DONE: $OUT_DIR/VSCode-Editor.apk"
