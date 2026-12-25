package com.migdad.vscodeeditor;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.JsPromptResult;
import android.webkit.JsResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.Toast;

import com.jcraft.jsch.ChannelShell;
import com.jcraft.jsch.HostKey;
import com.jcraft.jsch.HostKeyRepository;
import com.jcraft.jsch.JSch;
import com.jcraft.jsch.Session;
import com.jcraft.jsch.UserInfo;

import java.util.HashMap;
import java.util.Map;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Iterator;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

public class MainActivity extends Activity {
    private static final String ORIGIN_HOST = "vscode.local";
    private static final int FILE_CHOOSER_REQUEST = 1001;

    private WebView webView;
    private volatile boolean immersiveOn = false;
    private ValueCallback<Uri[]> filePathCallback;

    // SSH state (credentials kept in memory only)
    private Session sshSession;
    private ChannelShell sshChannel;
    private OutputStream sshOut;
    private volatile boolean sshRunning = false;
    private CountDownLatch hostKeyLatch;
    private volatile boolean hostKeyAccepted = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);

        webView = new WebView(this);
        webView.setBackgroundColor(0xFF1E1E1E);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportZoom(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);

        webView.addJavascriptInterface(new Bridge(), "Android");
        webView.setWebViewClient(new AssetClient());
        webView.setWebChromeClient(new ChromeClient());
        webView.loadUrl("https://" + ORIGIN_HOST + "/index.html?v=13");
    }

    /** Bundled assets must never be HTTP-cached: a stale app.js mixed with a
        new index.html after an APK update leaves buttons visible but dead. */
    private static Map<String, String> noStoreHeaders() {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store, no-cache, must-revalidate");
        h.put("Pragma", "no-cache");
        return h;
    }

    /** Serves bundled assets over a fake https origin so fetch/workers/WASM behave like a real site. */
    private class AssetClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!ORIGIN_HOST.equals(uri.getHost())) {
                return null; // let real network requests (e.g. Bootstrap CDN) go through
            }
            String path = uri.getPath();
            if (path == null || path.equals("/")) path = "/index.html";
            String assetPath = path.substring(1);
            if (assetPath.startsWith("packs/")) {
                try {
                    File packFile = new File(getFilesDir(), assetPath);
                    String canonical = packFile.getCanonicalPath();
                    if (!canonical.startsWith(new File(getFilesDir(), "packs").getCanonicalPath())
                            || !packFile.isFile()) {
                        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                                noStoreHeaders(), new java.io.ByteArrayInputStream(new byte[0]));
                    }
                    return new WebResourceResponse(mimeFor(assetPath), "UTF-8", 200, "OK",
                            noStoreHeaders(), new FileInputStream(packFile));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                            noStoreHeaders(), new java.io.ByteArrayInputStream(new byte[0]));
                }
            }
            try {
                InputStream in = getAssets().open(assetPath);
                return new WebResourceResponse(mimeFor(assetPath), "UTF-8", 200, "OK",
                        noStoreHeaders(), in);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        noStoreHeaders(), new java.io.ByteArrayInputStream(new byte[0]));
            }
        }

        private String mimeFor(String path) {
            String p = path.toLowerCase();
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js") || p.endsWith(".mjs")) return "text/javascript";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".json")) return "application/json";
            if (p.endsWith(".wasm")) return "application/wasm";
            if (p.endsWith(".zip")) return "application/zip";
            if (p.endsWith(".ttf")) return "font/ttf";
            if (p.endsWith(".woff")) return "font/woff";
            if (p.endsWith(".woff2")) return "font/woff2";
            if (p.endsWith(".png")) return "image/png";
            if (p.endsWith(".svg")) return "image/svg+xml";
            if (p.endsWith(".md")) return "text/markdown";
            return "application/octet-stream";
        }
    }

    private class ChromeClient extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                         FileChooserParams params) {
            if (filePathCallback != null) filePathCallback.onReceiveValue(null);
            filePathCallback = callback;
            Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.setType("*/*");
            intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try {
                startActivityForResult(Intent.createChooser(intent, "Open file"), FILE_CHOOSER_REQUEST);
            } catch (Exception e) {
                filePathCallback = null;
                Toast.makeText(MainActivity.this, "No file picker found", Toast.LENGTH_SHORT).show();
                return false;
            }
            return true;
        }

        @Override
        public boolean onJsPrompt(WebView view, String url, String message, String defaultValue,
                                  JsPromptResult result) {
            final EditText input = new EditText(MainActivity.this);
            input.setText(defaultValue == null ? "" : defaultValue);
            new AlertDialog.Builder(MainActivity.this)
                    .setTitle("Input")
                    .setMessage(message)
                    .setView(input)
                    .setPositiveButton("OK", (d, w) -> result.confirm(input.getText().toString()))
                    .setNegativeButton("Cancel", (d, w) -> result.cancel())
                    .setOnCancelListener(d -> result.cancel())
                    .show();
            return true;
        }

        @Override
        public boolean onJsAlert(WebView view, String url, String message, JsResult result) {
            new AlertDialog.Builder(MainActivity.this)
                    .setMessage(message)
                    .setPositiveButton("OK", (d, w) -> result.confirm())
                    .setOnCancelListener(d -> result.cancel())
                    .show();
            return true;
        }

        @Override
        public boolean onJsConfirm(WebView view, String url, String message, JsResult result) {
            new AlertDialog.Builder(MainActivity.this)
                    .setMessage(message)
                    .setPositiveButton("OK", (d, w) -> result.confirm())
                    .setNegativeButton("Cancel", (d, w) -> result.cancel())
                    .setOnCancelListener(d -> result.cancel())
                    .show();
            return true;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST) {
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int count = data.getClipData().getItemCount();
                    results = new Uri[count];
                    for (int i = 0; i < count; i++) {
                        results[i] = data.getClipData().getItemAt(i).getUri();
                    }
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            if (filePathCallback != null) {
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
        }
    }

    @Override
    public void onBackPressed() {
        webView.evaluateJavascript("window.__onBack ? window.__onBack() : false", value -> {
            if (!"true".equals(value)) {
                finish();
            }
        });
    }

    @Override
    protected void onDestroy() {
        disconnectSsh(false);
        if (webView != null) webView.destroy();
        super.onDestroy();
    }

    private void js(String script) {
        runOnUiThread(() -> webView.evaluateJavascript(script, null));
    }

    private void toast(String message) {
        runOnUiThread(() -> Toast.makeText(this, message, Toast.LENGTH_LONG).show());
        js("window.__toast && window.__toast(" + JSONObject.quote(message) + ")");
    }

    // ---------- Save / export ----------
    private OutputStream openDownload(String fileName, String mime) throws IOException {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
            values.put(MediaStore.Downloads.MIME_TYPE, mime);
            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new IOException("Could not create file in Downloads");
            OutputStream out = getContentResolver().openOutputStream(uri);
            if (out == null) throw new IOException("Could not open Downloads file");
            return out;
        }
        File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
        if (!dir.exists()) dir.mkdirs();
        return new FileOutputStream(new File(dir, fileName));
    }


    /** Immersive mode: hide Android status + navigation bars (minSdk 24 safe). */
    private void applyImmersive(boolean on) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(!on);
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                if (on) {
                    controller.setSystemBarsBehavior(
                            WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    controller.hide(WindowInsets.Type.statusBars()
                            | WindowInsets.Type.navigationBars());
                } else {
                    controller.show(WindowInsets.Type.statusBars()
                            | WindowInsets.Type.navigationBars());
                }
            }
        } else {
            View decor = getWindow().getDecorView();
            if (on) {
                decor.setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                                | View.SYSTEM_UI_FLAG_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
            } else {
                decor.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
            }
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && immersiveOn) applyImmersive(true);
    }

    public class Bridge {

        @JavascriptInterface
        public void setFullscreen(boolean on) {
            immersiveOn = on;
            runOnUiThread(() -> applyImmersive(on));
        }
        @JavascriptInterface
        public void saveFile(String name, String content) {
            new Thread(() -> {
                try (OutputStream out = openDownload(name, "text/plain")) {
                    out.write(content.getBytes(StandardCharsets.UTF_8));
                    toast("Saved to Downloads/" + name);
                } catch (Exception e) {
                    toast("Save failed: " + e.getMessage());
                }
            }).start();
        }

        @JavascriptInterface
        public void exportZip(String filesJson) {
            new Thread(() -> {
                try {
                    JSONObject files = new JSONObject(filesJson);
                    try (OutputStream out = openDownload("vscode-project.zip", "application/zip");
                         ZipOutputStream zip = new ZipOutputStream(out)) {
                        Iterator<String> keys = files.keys();
                        while (keys.hasNext()) {
                            String path = keys.next();
                            zip.putNextEntry(new ZipEntry(path));
                            zip.write(files.optString(path, "").getBytes(StandardCharsets.UTF_8));
                            zip.closeEntry();
                        }
                    }
                    toast("Project exported to Downloads/vscode-project.zip");
                } catch (Exception e) {
                    toast("Export failed: " + e.getMessage());
                }
            }).start();
        }

        @JavascriptInterface
        public void openExternal(String url) {
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                startActivity(intent);
            } catch (Exception e) {
                toast("No browser found for " + url);
            }
        }

        @JavascriptInterface
        public void savePng(String base64, String name) {
            new Thread(() -> {
                try {
                    Uri uri = savePngToGallery(base64, name);
                    toast("CodeSnap saved to Pictures/" + name);
                } catch (Exception e) {
                    toast("Save failed: " + e.getMessage());
                }
            }).start();
        }

        @JavascriptInterface
        public void sharePng(String base64, String name) {
            new Thread(() -> {
                try {
                    Uri uri = savePngToGallery(base64, name);
                    Intent share = new Intent(Intent.ACTION_SEND);
                    share.setType("image/png");
                    share.putExtra(Intent.EXTRA_STREAM, uri);
                    share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    runOnUiThread(() -> startActivity(Intent.createChooser(share, "Share CodeSnap")));
                } catch (Exception e) {
                    toast("Share failed: " + e.getMessage());
                }
            }).start();
        }

        // ---------- Language packs ----------
        @JavascriptInterface
        public void downloadPack(String packId, String filesJson) {
            new Thread(() -> downloadPackFiles(packId, filesJson)).start();
        }

        @JavascriptInterface
        public void removePack(String packId) {
            new Thread(() -> {
                deleteRecursively(new File(new File(getFilesDir(), "packs"), packId));
                sendPacksState();
                toast("Language pack removed");
            }).start();
        }

        @JavascriptInterface
        public void listPacks() {
            new Thread(MainActivity.this::sendPacksState).start();
        }

        @JavascriptInterface
        public void runJava(String fileName, String code, String stdin) {
            new Thread(() -> runJavaProgram(fileName, code, stdin)).start();
        }

        // ---------- SSH ----------
        @JavascriptInterface
        public void sshConnect(String host, int port, String user, String auth,
                               String password, String privateKey, String passphrase) {
            new Thread(() -> connectSsh(host, port, user, auth, password, privateKey, passphrase)).start();
        }

        @JavascriptInterface
        public void sshSend(String base64) {
            try {
                if (sshOut != null) {
                    sshOut.write(Base64.decode(base64, Base64.DEFAULT));
                    sshOut.flush();
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void sshResize(int cols, int rows) {
            try {
                if (sshChannel != null && sshChannel.isConnected()) {
                    sshChannel.setPtySize(cols, rows, cols * 8, rows * 16);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void sshDisconnect() {
            disconnectSsh(true);
        }

        @JavascriptInterface
        public void sshHostKeyDecision(boolean accepted) {
            hostKeyAccepted = accepted;
            CountDownLatch latch = hostKeyLatch;
            if (latch != null) latch.countDown();
        }
    }

    private Uri savePngToGallery(String base64, String name) throws IOException {
        byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Images.Media.DISPLAY_NAME, name);
            values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
            values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES);
            Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new IOException("Could not create image");
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out == null) throw new IOException("Could not open image");
                out.write(bytes);
            }
            return uri;
        }
        File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES);
        if (!dir.exists()) dir.mkdirs();
        File file = new File(dir, name);
        try (OutputStream out = new FileOutputStream(file)) {
            out.write(bytes);
        }
        return Uri.fromFile(file);
    }

    // ---------- Language pack storage ----------
    private long dirSize(File dir) {
        long total = 0;
        File[] files = dir.listFiles();
        if (files == null) return 0;
        for (File f : files) total += f.isDirectory() ? dirSize(f) : f.length();
        return total;
    }

    private void deleteRecursively(File file) {
        if (file.isDirectory()) {
            File[] children = file.listFiles();
            if (children != null) for (File c : children) deleteRecursively(c);
        }
        file.delete();
    }

    private void sendPacksState() {
        try {
            JSONObject state = new JSONObject();
            File packsDir = new File(getFilesDir(), "packs");
            File[] packs = packsDir.listFiles();
            if (packs != null) {
                for (File pack : packs) {
                    if (pack.isDirectory() && new File(pack, ".installed").exists()) {
                        JSONObject info = new JSONObject();
                        info.put("installed", true);
                        info.put("size", dirSize(pack));
                        state.put(pack.getName(), info);
                    }
                }
            }
            js("window.__packsState && window.__packsState("
                    + JSONObject.quote(state.toString()) + ")");
        } catch (Exception ignored) {
        }
    }

    private void downloadPackFiles(String packId, String filesJson) {
        File packDir = new File(new File(getFilesDir(), "packs"), packId);
        try {
            JSONArray files = new JSONArray(filesJson);
            deleteRecursively(packDir);
            if (!packDir.mkdirs() && !packDir.isDirectory()) {
                throw new IOException("Could not create pack folder");
            }
            long totalExpected = 0;
            for (int i = 0; i < files.length(); i++) {
                totalExpected += files.getJSONObject(i).optLong("size", 0);
            }
            long totalDone = 0;
            for (int i = 0; i < files.length(); i++) {
                JSONObject entry = files.getJSONObject(i);
                String url = entry.getString("url");
                String relPath = entry.getString("path");
                File dest = new File(packDir, relPath);
                if (!dest.getCanonicalPath().startsWith(packDir.getCanonicalPath())) {
                    throw new IOException("Bad pack path");
                }
                if (dest.getParentFile() != null) dest.getParentFile().mkdirs();
                File tmp = new File(dest.getParentFile(), dest.getName() + ".part");
                java.net.HttpURLConnection conn =
                        (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
                conn.setConnectTimeout(20000);
                conn.setReadTimeout(60000);
                conn.setInstanceFollowRedirects(true);
                conn.setRequestProperty("User-Agent", "VSCodeEditor-Android");
                int code = conn.getResponseCode();
                if (code < 200 || code >= 300) {
                    throw new IOException("Download failed (HTTP " + code + ") for " + relPath);
                }
                long expected = conn.getContentLengthLong();
                long written = 0;
                try (InputStream in = conn.getInputStream();
                     OutputStream out = new FileOutputStream(tmp)) {
                    byte[] buffer = new byte[65536];
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        out.write(buffer, 0, read);
                        written += read;
                        if (totalExpected > 0) {
                            int pct = (int) Math.min(99, (totalDone + written) * 100 / totalExpected);
                            js("window.__packProgress && window.__packProgress("
                                    + JSONObject.quote(packId) + "," + pct + ")");
                        }
                    }
                } finally {
                    conn.disconnect();
                }
                if (expected > 0 && written != expected) {
                    throw new IOException("Incomplete download for " + relPath
                            + " (" + written + "/" + expected + " bytes)");
                }
                if (written == 0) throw new IOException("Empty download for " + relPath);
                if (!tmp.renameTo(dest)) throw new IOException("Could not save " + relPath);
                totalDone += written;
                String unzipEntry = entry.optString("unzip", "");
                if (!unzipEntry.isEmpty()) {
                    String extractTo = entry.optString("extractTo", "extracted");
                    File outFile = new File(packDir, extractTo);
                    boolean found = false;
                    try (java.util.zip.ZipInputStream zin =
                                 new java.util.zip.ZipInputStream(new FileInputStream(dest))) {
                        java.util.zip.ZipEntry ze;
                        byte[] buf = new byte[65536];
                        while ((ze = zin.getNextEntry()) != null) {
                            if (ze.getName().equals(unzipEntry)) {
                                try (OutputStream fos = new FileOutputStream(outFile)) {
                                    int r;
                                    while ((r = zin.read(buf)) != -1) fos.write(buf, 0, r);
                                }
                                found = true;
                                break;
                            }
                        }
                    }
                    if (!found) throw new IOException("Entry " + unzipEntry + " not found in archive");
                    dest.delete();
                }
            }
            new FileOutputStream(new File(packDir, ".installed")).close();
            js("window.__packProgress && window.__packProgress("
                    + JSONObject.quote(packId) + ",100)");
            js("window.__packDone && window.__packDone(" + JSONObject.quote(packId)
                    + ",true," + JSONObject.quote("Installed. Works offline now.") + ")");
            sendPacksState();
        } catch (Exception e) {
            deleteRecursively(packDir);
            String message = e.getMessage() == null ? e.toString() : e.getMessage();
            js("window.__packDone && window.__packDone(" + JSONObject.quote(packId)
                    + ",false," + JSONObject.quote(message) + ")");
            sendPacksState();
        }
    }

    // ---------- Native Java execution (ECJ + D8 + ART, AIDE-style) ----------
    private void javaOut(String text, boolean error) {
        js("window.__javaOutput && window.__javaOutput("
                + JSONObject.quote(text) + "," + error + ")");
    }

    private void runJavaProgram(String fileName, String code, String stdin) {
        java.io.PrintStream oldOut = System.out;
        java.io.PrintStream oldErr = System.err;
        java.io.InputStream oldIn = System.in;
        try {
            File androidJar = new File(new File(new File(getFilesDir(), "packs"), "java"), "android.jar");
            if (!androidJar.isFile()) {
                javaOut("Java pack is not downloaded yet. Open Extensions / Languages and download the Java pack once.\n", true);
                js("window.__javaDone && window.__javaDone(false)");
                return;
            }
            File work = new File(getFilesDir(), "java-run");
            deleteRecursively(work);
            File srcDir = new File(work, "src");
            File classesDir = new File(work, "classes");
            File dexDir = new File(work, "dex");
            srcDir.mkdirs(); classesDir.mkdirs(); dexDir.mkdirs();

            String pkg = "";
            java.util.regex.Matcher m = java.util.regex.Pattern
                    .compile("(?m)^\\s*package\\s+([\\w.]+)\\s*;").matcher(code);
            if (m.find()) pkg = m.group(1);
            String simpleName = fileName.replaceAll("\\.java$", "");
            File srcFile = pkg.isEmpty()
                    ? new File(srcDir, simpleName + ".java")
                    : new File(new File(srcDir, pkg.replace('.', '/')), simpleName + ".java");
            if (srcFile.getParentFile() != null) srcFile.getParentFile().mkdirs();
            try (OutputStream fos = new FileOutputStream(srcFile)) {
                fos.write(code.getBytes(StandardCharsets.UTF_8));
            }
            File stubJar = new File(work, "java-stub.jar");
            try (InputStream in = getAssets().open("java-stub.jar");
                 OutputStream fos = new FileOutputStream(stubJar)) {
                byte[] buf = new byte[8192]; int r;
                while ((r = in.read(buf)) != -1) fos.write(buf, 0, r);
            }

            javaOut("$ javac " + fileName + "\n", false);
            String[] ecjArgs = new String[]{
                    "-1.8",
                    "-bootclasspath", androidJar.getAbsolutePath() + ":" + stubJar.getAbsolutePath(),
                    "-d", classesDir.getAbsolutePath(),
                    srcFile.getAbsolutePath()
            };
            java.io.StringWriter ecjOut = new java.io.StringWriter();
            java.io.StringWriter ecjErr = new java.io.StringWriter();
            Class<?> batchCompiler = Class.forName("org.eclipse.jdt.core.compiler.batch.BatchCompiler");
            java.lang.reflect.Method compile = batchCompiler.getMethod("compile",
                    String[].class, java.io.PrintWriter.class, java.io.PrintWriter.class,
                    Class.forName("org.eclipse.jdt.core.compiler.CompilationProgress"));
            Boolean ok = (Boolean) compile.invoke(null, ecjArgs,
                    new java.io.PrintWriter(ecjOut), new java.io.PrintWriter(ecjErr), null);
            String compilerLog = (ecjOut.toString() + ecjErr.toString()).trim();
            if (!compilerLog.isEmpty()) javaOut(compilerLog + "\n", !Boolean.TRUE.equals(ok));
            if (!Boolean.TRUE.equals(ok)) {
                js("window.__javaDone && window.__javaDone(false)");
                return;
            }

            java.util.List<String> classFiles = new java.util.ArrayList<>();
            collectClassFiles(classesDir, classFiles);
            java.util.List<String> d8Args = new java.util.ArrayList<>();
            d8Args.add("--lib"); d8Args.add(androidJar.getAbsolutePath());
            d8Args.add("--min-api"); d8Args.add("24");
            d8Args.add("--output"); d8Args.add(dexDir.getAbsolutePath());
            d8Args.addAll(classFiles);
            Class<?> originCls = Class.forName("com.android.tools.r8.origin.Origin");
            Object root = originCls.getMethod("root").invoke(null);
            Class<?> cmdCls = Class.forName("com.android.tools.r8.D8Command");
            Object builder = cmdCls.getMethod("parse", String[].class, originCls)
                    .invoke(null, d8Args.toArray(new String[0]), root);
            Object command = builder.getClass().getMethod("build").invoke(builder);
            Class.forName("com.android.tools.r8.D8").getMethod("run", cmdCls).invoke(null, command);

            File dexFile = new File(dexDir, "classes.dex");
            if (!dexFile.isFile()) throw new IOException("Dexing produced no classes.dex");
            // Android 14+ requires dex files loaded via DexClassLoader to be read-only
            dexFile.setReadOnly();

            String fqcn = pkg.isEmpty() ? simpleName : pkg + "." + simpleName;
            javaOut("$ java " + fqcn + "\n", false);
            dalvik.system.DexClassLoader loader = new dalvik.system.DexClassLoader(
                    dexFile.getAbsolutePath(), dexDir.getAbsolutePath(), null,
                    getClassLoader());
            Class<?> mainClass = Class.forName(fqcn, true, loader);

            java.io.ByteArrayOutputStream capture = new java.io.ByteArrayOutputStream();
            java.io.PrintStream captureStream = new java.io.PrintStream(capture, true, "UTF-8");
            System.setOut(captureStream);
            System.setErr(captureStream);
            System.setIn(new java.io.ByteArrayInputStream(
                    (stdin == null ? "" : stdin).getBytes(StandardCharsets.UTF_8)));
            try {
                java.lang.reflect.Method main = mainClass.getMethod("main", String[].class);
                main.invoke(null, (Object) new String[0]);
            } finally {
                System.setOut(oldOut);
                System.setErr(oldErr);
                System.setIn(oldIn);
            }
            String output = capture.toString("UTF-8");
            if (!output.isEmpty()) javaOut(output, false);
            js("window.__javaDone && window.__javaDone(true)");
        } catch (java.lang.reflect.InvocationTargetException e) {
            System.setOut(oldOut); System.setErr(oldErr); System.setIn(oldIn);
            Throwable cause = e.getCause() == null ? e : e.getCause();
            javaOut("Java error: " + cause + "\n", true);
            js("window.__javaDone && window.__javaDone(false)");
        } catch (Throwable e) {
            System.setOut(oldOut); System.setErr(oldErr); System.setIn(oldIn);
            javaOut("Java error: " + e + "\n", true);
            js("window.__javaDone && window.__javaDone(false)");
        }
    }

    private void collectClassFiles(File dir, java.util.List<String> out) {
        File[] files = dir.listFiles();
        if (files == null) return;
        for (File f : files) {
            if (f.isDirectory()) collectClassFiles(f, out);
            else if (f.getName().endsWith(".class")) out.add(f.getAbsolutePath());
        }
    }

    private String fingerprint(byte[] key) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(key);
            return "SHA256:" + Base64.encodeToString(digest, Base64.NO_WRAP).replaceAll("=+$", "");
        } catch (Exception e) {
            return "unknown";
        }
    }

    private class FingerprintRepository implements HostKeyRepository {
        private final String hostLabel;
        private final SharedPreferences prefs;

        FingerprintRepository(String host, int port) {
            this.hostLabel = host + ":" + port;
            this.prefs = getSharedPreferences("ssh_hostkeys", MODE_PRIVATE);
        }

        @Override
        public int check(String host, byte[] key) {
            String fp = fingerprint(key);
            String stored = prefs.getString(hostLabel, null);
            if (fp.equals(stored)) return OK;
            boolean changed = stored != null;
            hostKeyAccepted = false;
            hostKeyLatch = new CountDownLatch(1);
            js("window.__sshHostKey && window.__sshHostKey("
                    + JSONObject.quote(hostLabel) + ","
                    + JSONObject.quote(fp) + ","
                    + changed + ")");
            try {
                if (!hostKeyLatch.await(120, TimeUnit.SECONDS)) return NOT_INCLUDED;
            } catch (InterruptedException e) {
                return NOT_INCLUDED;
            }
            if (hostKeyAccepted) {
                prefs.edit().putString(hostLabel, fp).apply();
                return OK;
            }
            return NOT_INCLUDED;
        }

        @Override
        public void add(HostKey hostkey, UserInfo ui) {
        }

        @Override
        public void remove(String host, String type) {
        }

        @Override
        public void remove(String host, String type, byte[] key) {
        }

        @Override
        public String getKnownHostsRepositoryID() {
            return "vscode-editor";
        }

        @Override
        public HostKey[] getHostKey() {
            return new HostKey[0];
        }

        @Override
        public HostKey[] getHostKey(String host, String type) {
            return new HostKey[0];
        }
    }

    private void connectSsh(String host, int port, String user, String auth,
                            String password, String privateKey, String passphrase) {
        disconnectSsh(false);
        try {
            js("window.__sshStatus && window.__sshStatus('connecting',"
                    + JSONObject.quote("Connecting to " + user + "@" + host + ":" + port + " …") + ")");
            JSch jsch = new JSch();
            jsch.setHostKeyRepository(new FingerprintRepository(host, port));
            if ("key".equals(auth)) {
                byte[] keyBytes = privateKey.getBytes(StandardCharsets.UTF_8);
                byte[] passBytes = (passphrase == null || passphrase.isEmpty())
                        ? null : passphrase.getBytes(StandardCharsets.UTF_8);
                jsch.addIdentity("vscode-key", keyBytes, null, passBytes);
            }
            Session session = jsch.getSession(user, host, port);
            if ("password".equals(auth)) {
                session.setPassword(password);
            }
            session.setUserInfo(new UserInfo() {
                @Override public String getPassphrase() { return passphrase; }
                @Override public String getPassword() { return password; }
                @Override public boolean promptPassword(String message) { return true; }
                @Override public boolean promptPassphrase(String message) { return true; }
                @Override public boolean promptYesNo(String message) { return true; }
                @Override public void showMessage(String message) { }
            });
            session.setConfig("StrictHostKeyChecking", "yes");
            session.setConfig("PreferredAuthentications", "publickey,password,keyboard-interactive");
            session.setTimeout(20000);
            session.connect(20000);
            sshSession = session;

            ChannelShell channel = (ChannelShell) session.openChannel("shell");
            channel.setPtyType("xterm-256color", 80, 24, 640, 384);
            InputStream in = channel.getInputStream();
            sshOut = channel.getOutputStream();
            channel.connect(15000);
            sshChannel = channel;
            sshRunning = true;

            js("window.__sshStatus && window.__sshStatus('connected',"
                    + JSONObject.quote(user + "@" + host) + ")");

            byte[] buffer = new byte[8192];
            int read;
            while (sshRunning && (read = in.read(buffer)) != -1) {
                String b64 = Base64.encodeToString(buffer, 0, read, Base64.NO_WRAP);
                js("window.__sshData && window.__sshData(" + JSONObject.quote(b64) + ")");
            }
            if (sshRunning) {
                js("window.__sshStatus && window.__sshStatus('disconnected','Connection closed by server.')");
            }
        } catch (Exception e) {
            String message = plainSshError(e);
            js("window.__sshStatus && window.__sshStatus('error'," + JSONObject.quote(message) + ")");
        } finally {
            sshRunning = false;
            closeSshQuietly();
        }
    }

    private String plainSshError(Exception e) {
        String m = e.getMessage() == null ? e.toString() : e.getMessage();
        String lower = m.toLowerCase();
        if (lower.contains("auth fail") || lower.contains("authentication")) {
            return "Authentication failed — check username and password/key.";
        }
        if (lower.contains("hostkey") || lower.contains("host key") || lower.contains("reject")) {
            return "Host key was rejected, so the connection was stopped.";
        }
        if (lower.contains("timeout") || lower.contains("timed out")) {
            return "Connection timed out — check the host, port and your internet.";
        }
        if (lower.contains("unknownhost") || lower.contains("unknown host") || lower.contains("no address")) {
            return "Host not found — check the host name or IP address.";
        }
        if (lower.contains("connection refused")) {
            return "Connection refused — SSH may not be running on that port.";
        }
        if (lower.contains("network is unreachable") || lower.contains("no route")) {
            return "Network unreachable — check your internet connection.";
        }
        return m;
    }

    private void closeSshQuietly() {
        try { if (sshChannel != null) sshChannel.disconnect(); } catch (Exception ignored) { }
        try { if (sshSession != null) sshSession.disconnect(); } catch (Exception ignored) { }
        sshChannel = null;
        sshSession = null;
        sshOut = null;
    }

    private void disconnectSsh(boolean notify) {
        boolean wasRunning = sshRunning;
        sshRunning = false;
        closeSshQuietly();
        if (notify && wasRunning) {
            js("window.__sshStatus && window.__sshStatus('disconnected','Disconnected.')");
        }
    }
}
