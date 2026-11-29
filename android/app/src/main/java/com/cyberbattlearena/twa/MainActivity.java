package com.cyberbattlearena.twa;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.appcompat.app.AppCompatActivity;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

/**
 * Cyber Battle Arena - Universal Native Android & Play Store Launcher
 * High-performance 60 FPS hybrid launcher with Chrome Custom Tabs / TWA
 * and accelerated hardware WebView fallback.
 */
public class MainActivity extends AppCompatActivity {

    private WebView fallbackWebView;
    private static final String DEFAULT_GAME_URL = "https://cyber-battle-arena.vercel.app/";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Enforce full-screen edge-to-edge landscape gaming
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(
                WindowManager.LayoutParams.FLAG_FULLSCREEN,
                WindowManager.LayoutParams.FLAG_FULLSCREEN
        );
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        setImmersiveMode();

        String gameUrl = getString(R.string.game_url);
        if (gameUrl == null || gameUrl.isEmpty()) {
            gameUrl = DEFAULT_GAME_URL;
        }

        // Attempt launching in high-performance Chrome Custom Tabs / TWA first
        boolean customTabsLaunched = tryLaunchCustomTabs(gameUrl);

        if (!customTabsLaunched) {
            setupAcceleratedWebView(gameUrl);
        }
    }

    private void setImmersiveMode() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.hide(WindowInsetsCompat.Type.systemBars());
        controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            setImmersiveMode();
        }
    }

    private boolean tryLaunchCustomTabs(String url) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            PackageManager pm = getPackageManager();
            if (intent.resolveActivity(pm) == null) {
                return false;
            }

            CustomTabColorSchemeParams darkParams = new CustomTabColorSchemeParams.Builder()
                    .setToolbarColor(Color.parseColor("#080B12"))
                    .setNavigationBarColor(Color.parseColor("#080B12"))
                    .setSecondaryToolbarColor(Color.parseColor("#080B12"))
                    .build();

            CustomTabsIntent customTabsIntent = new CustomTabsIntent.Builder()
                    .setDefaultColorSchemeParams(darkParams)
                    .setShowTitle(false)
                    .setUrlBarHidingEnabled(true)
                    .build();

            // Open in TWA / Custom Tabs
            customTabsIntent.launchUrl(this, Uri.parse(url));
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void setupAcceleratedWebView(String url) {
        fallbackWebView = new WebView(this);
        setContentView(fallbackWebView);

        fallbackWebView.setBackgroundColor(Color.parseColor("#080B12"));

        WebSettings settings = fallbackWebView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setAllowFileAccess(true);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(false);
        }

        fallbackWebView.setWebChromeClient(new WebChromeClient());
        fallbackWebView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String targetUrl) {
                view.loadUrl(targetUrl);
                return true;
            }
        });

        fallbackWebView.loadUrl(url);
    }

    @Override
    public void onBackPressed() {
        if (fallbackWebView != null && fallbackWebView.canGoBack()) {
            fallbackWebView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
