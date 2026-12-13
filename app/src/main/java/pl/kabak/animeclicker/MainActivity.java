package pl.kabak.animeclicker;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;

/** Private, offline WebView origin. No network permission or native JavaScript bridge. */
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://game.invalid/";
    private WebView game;

    @Override @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        game.setBackgroundColor(0xff100f20);
        game.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith(ORIGIN)) {
                    String name = url.substring(ORIGIN.length());
                    if (name.matches("[a-z0-9_-]+[.](html|js|css|webp)")) {
                        try {
                            InputStream stream = getAssets().open(name);
                            String mime = name.endsWith(".webp") ? "image/webp" :
                                    name.endsWith(".js") ? "application/javascript" :
                                    name.endsWith(".css") ? "text/css" : "text/html";
                            return new WebResourceResponse(mime, name.endsWith(".webp") ? null : "UTF-8", stream);
                        } catch (IOException ignored) {
                            // Fail closed on missing assets.
                        }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Missing", Collections.emptyMap(), null);
            }
        });
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().getDecorView().setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(game);
        game.loadUrl(ORIGIN + "index.html");
    }

    @Override protected void onPause() {
        game.evaluateJavascript("window.sleepGame && window.sleepGame()", null);
        game.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        game.evaluateJavascript("window.wakeGame && window.wakeGame()", null);
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript("window.backGame && window.backGame()", handled -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }

    @Override protected void onDestroy() {
        game.destroy();
        super.onDestroy();
    }
}
