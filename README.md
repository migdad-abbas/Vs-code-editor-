# VS Code Editor for Android — by Migdad Abbas

**Download the APK:** [VSCode-Editor.apk (v1.8)](https://github.com/migdad-abbas/Vs-code-editor-/releases/download/v1.8/VSCode-Editor.apk) · [All releases](https://github.com/migdad-abbas/Vs-code-editor-/releases)

A free VS Code-style code editor app for Android phones: Monaco editor, IntelliSense suggestions, run Python and PHP offline inside the app, downloadable language packs for C/C++, Java and Go, integrated browser, CodeSnap, SSH terminal and templates. Code anywhere — no laptop needed.

**Keywords:** VS Code for Android, VS Code APK, Android code editor, mobile IDE, Monaco editor Android, Python IDE Android, PHP editor Android, C/C++ compiler Android, Java IDE Android, code editor APK download.

## بالعربي

محرر أكواد للتلفون بواجهة VS Code (Dark Modern) بالإنجليزي، بيشتغل **بدون نت** بعد التثبيت.

### المميزات
- محرر Monaco (نفس محرك VS Code) مع اقتراحات IntelliSense: اكتب `h` تظهر `h1`–`h6`، واقتراحات Bootstrap وLaravel/Blade وPHP وJavaScript وPython وCSS وSQL وJava.
- Explorer وملفات ومجلدات محفوظة في التلفون، تبويبات، بحث، قوالب جاهزة (Laravel وBootstrap وغيرها)، وتنزيل المشروع ZIP.
- قوائم VS Code كاملة: File · Edit · Selection · View · Go · Run · Terminal · Help.
- تحديد الكود: زر **Select All**، ووضع **✂ Select** للتحديد الجزئي باللمس مع شريط Copy/Cut/Paste.
- **Fullscreen** نضيف: الكود وشريط Run بس، بدون شريط جانبي.
- **CodeSnap**: بيصوّر الكود المحدد بس (ما الملف كلو) صورة جميلة جاهزة للمشاركة.
- تنفيذ جوة التطبيق وبدون نت: **Python** (Pyodide) و**PHP** (php-wasm) وHTML/CSS/JS مع معاينة.
- متصفح مدمج (Browser): بيعرض نتيجة PHP وHTML، وبيفتح روابط خارجية.
- اتصال **SSH** (زي Remote-SSH) مع ترمنال حقيقي، وبصمة مفتاح المضيف، وكلمات السر ما بتتخزن.
- حزم لغات بتتنزل مرة واحدة وبعدها بتشتغل بدون نت: C/C++ وJava وGo وSQL وLua وTypeScript، ولغات تانية تنفيذها أونلاين (C# وRust وKotlin وRuby).

### البناء
المكتبات التقيلة (Monaco وPyodide وphp-wasm وxterm وJSch وأيقونات وملفات dex) **ما موجودة في الريبو** لأنها ملفات ثنائية كبيرة.
1. شغّل `./fetch-deps.sh` — بينزّل Monaco وJSch وبيولّد الأيقونات، وبيطبع خطوات يدوية لباقي المكتبات.
2. محتاج JDK 17 وAndroid SDK (platform android-34 وbuild-tools). اضبط `JAVA_HOME` و`ANDROID_HOME` لو لزم.
3. شغّل `./build.sh` — بيبني `VSCode-Editor.apk` في جذر المشروع وبيولّد مفتاح توقيع debug لو ما موجود (المفتاح ما بيترفع للريبو أبداً).

### حدود صريحة
- Laravel الكامل وMySQL ما بيشتغلوا جوة التطبيق (ملفات Laravel للتحرير والتصدير بس)؛ PHP العادي بيتنفذ.
- Java تنفيذها كونسول بس (ما بناء تطبيقات أندرويد)، وC/C++ وGo ملف واحد وبطيئة أول مرة.
- التنفيذ الأونلاين بيعتمد على خدمات خارجية وممكن يفشل أو يبطأ.
- دي نسخة شخصية، ما منتج رسمي من Microsoft؛ VS Code وMonaco علامات لأصحابها.

---

## English

A VS Code-style (Dark Modern, English UI) code editor for Android that works **fully offline** after install.

### Features
- Monaco editor with IntelliSense (type `h` → `h1`–`h6`; Bootstrap, Laravel/Blade, PHP, JavaScript, Python, CSS, SQL and Java completions).
- Explorer with projects/files stored on-device, tabs, search, templates (Laravel, Bootstrap, …), project ZIP export.
- Full VS Code menus: File · Edit · Selection · View · Go · Run · Terminal · Help.
- **Select All** button and touch **✂ Select** mode with Copy/Cut/Paste toolbar.
- Clean **fullscreen**: code + Run bar only, no sidebar.
- **CodeSnap**: snapshots only the selected code, ready to share.
- In-app offline execution: **Python** (Pyodide), **PHP** (php-wasm), HTML/CSS/JS preview.
- Integrated **Browser** showing PHP/HTML results and external URLs.
- **SSH** client (Remote-SSH style) with a real terminal, host-key fingerprint check, and no stored passwords.
- Downloadable language packs (offline after one download): C/C++, Java, Go, SQL, Lua, TypeScript; C#/Rust/Kotlin/Ruby run online.

### Build
Heavy third-party binaries (Monaco, Pyodide, php-wasm, xterm, JSch, icons, dex files) are **not committed** to this repo.
1. Run `./fetch-deps.sh` — downloads Monaco + JSch, generates launcher icons, and prints manual steps for the remaining deps.
2. Requires JDK 17 and the Android SDK (platform android-34, build-tools). Set `JAVA_HOME` / `ANDROID_HOME` if needed.
3. Run `./build.sh` — produces `VSCode-Editor.apk` in the project root and generates a debug keystore if missing (never committed).

### Honest limits
- Full Laravel/MySQL do not run in-app (Laravel files are edit/export only); plain PHP executes.
- Java is console-only (no Android app building); C/C++/Go are single-file and slow on first compile.
- Online execution depends on external services and may fail or be slow.
- Personal project, not an official Microsoft product; VS Code and Monaco belong to their owners.

Package: `com.migdad.vscodeeditor` · minSdk 24 · targetSdk 34 · version 1.8
