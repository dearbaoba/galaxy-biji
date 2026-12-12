package app.biji;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int REQ_FILE = 41;
    private static final int REQ_CAMERA = 42;

    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private int appliedImePad = -1;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setDecorFitsSystemWindows(false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        WindowInsetsController controller = getWindow().getInsetsController();
        if (controller != null) {
            controller.setSystemBarsAppearance(
                    0,
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                            | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#121212"));
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setTextZoom(Math.round(getResources().getConfiguration().fontScale * 100f));
        if (Build.VERSION.SDK_INT >= 33) {
            settings.setAlgorithmicDarkeningAllowed(false);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return intercept(request);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                applyInsets(view.getRootWindowInsets());
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                if (params.isCaptureEnabled()) {
                    if (!launchCamera()) openPicker(params);
                } else {
                    openPicker(params);
                }
                return true;
            }
        });
        webView.setOnApplyWindowInsetsListener((view, insets) -> {
            applyInsets(insets);
            return insets;
        });

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    () -> {
                        if (webView != null && webView.canGoBack()) webView.goBack();
                        else finish();
                    });
        }

        setContentView(webView);
        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl("https://" + HOST + "/");
        }
        webView.requestApplyInsets();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.getSettings().setTextZoom(Math.round(getResources().getConfiguration().fontScale * 100f));
            webView.onResume();
        }
    }

    @Override
    protected void onDestroy() {
        if (fileCallback != null) {
            fileCallback.onReceiveValue(null);
            fileCallback = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    @Override
    @Deprecated
    public void onBackPressed() {
        if (Build.VERSION.SDK_INT >= 33) {
            super.onBackPressed();
            return;
        }
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode != REQ_FILE && requestCode != REQ_CAMERA) {
            super.onActivityResult(requestCode, resultCode, data);
            return;
        }
        Uri[] result = null;
        if (resultCode == RESULT_OK) {
            if (requestCode == REQ_CAMERA) {
                result = new Uri[] {Uri.parse("content://" + PhotoProvider.AUTH + "/shot.jpg")};
            } else {
                result = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            }
        }
        if (fileCallback != null) {
            fileCallback.onReceiveValue(result);
            fileCallback = null;
        }
    }

    private void openPicker(WebChromeClient.FileChooserParams params) {
        try {
            startActivityForResult(params.createIntent(), REQ_FILE);
        } catch (ActivityNotFoundException e) {
            if (fileCallback != null) {
                fileCallback.onReceiveValue(null);
                fileCallback = null;
            }
        }
    }

    private boolean launchCamera() {
        File photo = PhotoProvider.photoFile(this);
        File parent = photo.getParentFile();
        if (parent != null && !parent.exists()) parent.mkdirs();
        try {
            if (photo.exists() && !photo.delete()) return false;
            if (!photo.createNewFile()) return false;
        } catch (IOException e) {
            return false;
        }
        Uri uri = Uri.parse("content://" + PhotoProvider.AUTH + "/shot.jpg");
        Intent camera = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
        camera.putExtra(android.provider.MediaStore.EXTRA_OUTPUT, uri);
        camera.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        List<ResolveInfo> handlers = getPackageManager().queryIntentActivities(camera, PackageManager.MATCH_DEFAULT_ONLY);
        if (handlers.isEmpty()) return false;
        for (ResolveInfo info : handlers) {
            grantUriPermission(
                    info.activityInfo.packageName,
                    uri,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        }
        try {
            startActivityForResult(camera, REQ_CAMERA);
            return true;
        } catch (ActivityNotFoundException e) {
            return false;
        }
    }

    private void applyInsets(WindowInsets insets) {
        if (webView == null || insets == null) return;
        android.graphics.Insets cut = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
        android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
        if (ime.bottom != appliedImePad) {
            appliedImePad = ime.bottom;
            webView.setPadding(0, 0, 0, ime.bottom);
        }
        float density = getResources().getDisplayMetrics().density;
        int bottom = ime.bottom > 0 ? 0 : cut.bottom;
        String js = "document.documentElement.dataset.shell='android';"
                + "document.documentElement.style.setProperty('--inset-top','" + px(cut.top, density) + "');"
                + "document.documentElement.style.setProperty('--inset-bottom','" + px(bottom, density) + "');"
                + "document.documentElement.style.setProperty('--inset-left','" + px(cut.left, density) + "');"
                + "document.documentElement.style.setProperty('--inset-right','" + px(cut.right, density) + "');";
        webView.evaluateJavascript(js, null);
    }

    private static String px(int physical, float density) {
        return String.format(Locale.US, "%.2fpx", physical / density);
    }

    private WebResourceResponse intercept(WebResourceRequest request) {
        if (request == null || request.getUrl() == null) return null;
        Uri uri = request.getUrl();
        if (!HOST.equals(uri.getHost())) return null;
        String path = uri.getPath();
        if (path == null || path.isEmpty() || "/".equals(path)) path = "/index.html";
        String rel = path.startsWith("/") ? path.substring(1) : path;
        if (rel.contains("..") || rel.contains("\\")) return empty(404);
        WebResourceResponse found = openAsset(rel);
        if (found != null) return found;
        int slash = rel.lastIndexOf('/');
        String last = slash >= 0 ? rel.substring(slash + 1) : rel;
        if (!last.contains(".")) return openAsset("index.html");
        return empty(404);
    }

    private WebResourceResponse openAsset(String rel) {
        try {
            InputStream in = getAssets().open(rel);
            return new WebResourceResponse(mime(rel), encoding(rel), in);
        } catch (IOException e) {
            return null;
        }
    }

    private static WebResourceResponse empty(int code) {
        WebResourceResponse response = new WebResourceResponse(
                "text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        response.setStatusCodeAndReasonPhrase(code, code == 404 ? "Not Found" : "Error");
        return response;
    }

    private static String encoding(String path) {
        String mime = mime(path);
        if (mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.endsWith("+xml")) {
            return "utf-8";
        }
        return null;
    }

    private static String mime(String path) {
        String p = path.toLowerCase(Locale.US);
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js") || p.endsWith(".mjs")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".gif")) return "image/gif";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".woff")) return "font/woff";
        if (p.endsWith(".ico")) return "image/x-icon";
        if (p.endsWith(".wasm")) return "application/wasm";
        return "application/octet-stream";
    }
}
