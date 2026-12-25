#!/usr/bin/env bash
# Downloads third-party dependencies that are NOT committed to this repo
# (large binaries / WASM). Run once before ./build.sh
set -euo pipefail
cd "$(dirname "$0")"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT

echo "== Monaco Editor 0.52.2 (assets/monaco)"
if [ ! -d assets/monaco/vs ]; then
  curl -fL "https://registry.npmjs.org/monaco-editor/-/monaco-editor-0.52.2.tgz" -o "$TMP/monaco.tgz"
  tar -xzf "$TMP/monaco.tgz" -C "$TMP"
  mkdir -p assets/monaco
  cp -r "$TMP/package/min/vs" assets/monaco/vs
  cp "$TMP/package/LICENSE" assets/monaco/LICENSE 2>/dev/null || true
fi

echo "== JSch 2.28.10 (libs/jsch.jar)"
mkdir -p libs
if [ ! -f libs/jsch.jar ]; then
  curl -fL "https://repo1.maven.org/maven2/com/github/mwiede/jsch/2.28.10/jsch-2.28.10.jar" -o libs/jsch.jar
fi

echo "== Launcher icons (res/mipmap-*/ic_launcher.png)"
python3 - <<'PY'
import os, struct, zlib
def png(size):
    # VS Code-blue square with a white </> -ish mark, drawn pixel by pixel
    raw = b""
    for y in range(size):
        raw += b"\x00"
        for x in range(size):
            u, v = x / size, y / size
            white = (abs(v - 0.5) < 0.28 and abs(u - (0.30 + abs(v - 0.5) * 0.45)) < 0.045) or \
                    (abs(v - 0.5) < 0.28 and abs(u - (0.70 - abs(v - 0.5) * 0.45)) < 0.045) or \
                    (0.30 < v < 0.70 and abs(u - (0.56 - (v - 0.30) * 0.30)) < 0.035)
            raw += b"\xff\xff\xff\xff" if white else b"\x00\x7a\xcc\xff"
    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw))
            + chunk(b"IEND", b""))
for folder, size in [("mdpi",48),("hdpi",72),("xhdpi",96),("xxhdpi",144),("xxxhdpi",192)]:
    d = f"res/mipmap-{folder}"; os.makedirs(d, exist_ok=True)
    p = os.path.join(d, "ic_launcher.png")
    if not os.path.exists(p):
        open(p, "wb").write(png(size))
print("icons ready")
PY

cat <<'EOF'

== Manual steps (exact upstream versions were not pinned in the original build,
   so this script does not guess URLs for these):

1. Pyodide -> assets/pyodide/
   Original bundle: CPython 3.14.2 (abi 2026_0). Download a Pyodide release
   from https://github.com/pyodide/pyodide/releases and copy these files:
     pyodide.js  pyodide.asm.mjs  pyodide.asm.wasm
     python_stdlib.zip  pyodide-lock.json

2. php-wasm (@php-wasm/web, PHP 8.3) -> assets/php/
   npm package: https://www.npmjs.com/package/@php-wasm/web
   Copy the web build files so assets/php contains:
     PhpBase.mjs  OutputBuffer.mjs  _Event.mjs  fsOps.mjs
     resolveDependencies.mjs  php8.3-web.mjs  <hash>.wasm  LICENSE

3. xterm.js -> assets/xterm/
   npm package: https://www.npmjs.com/package/@xterm/xterm
   Copy lib/xterm.js and css/xterm.css to assets/xterm/ (+ LICENSE).

4. Java toolchain dexes -> libs/ecj.dex , libs/d8.dex , assets/java-stub.jar
   Console-Java execution uses ECJ (Eclipse compiler, 3.26) + D8 dexed into
   the APK as classes2.dex/classes3.dex, AIDE-style. To recreate:
     - download ecj jar: org.eclipse.jdt:ecj:3.26.0 from Maven Central
     - dex it:  $ANDROID_HOME/build-tools/<ver>/d8 --output libs/ ecj.jar
       then rename the resulting classes.dex to libs/ecj.dex
     - same for D8 itself (com.android.tools:r8 / d8 jar from the Android SDK
       build-tools lib) -> libs/d8.dex
     - assets/java-stub.jar is a small stub android.jar used at compile time.
   Without these three files the app still builds and runs; only in-app
   Java execution is unavailable.

Then run:  ./build.sh
EOF
echo "fetch-deps done (manual steps above still apply)"
