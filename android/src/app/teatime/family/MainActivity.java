package app.teatime.family;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;

/** Shows the same pages as the website, from files inside the app, and adds the phone's own voice and dialler. */
public class MainActivity extends Activity {
    private static final String HOST = "app.teatime.local";
    private static final int PICK = 1;
    private WebView web;
    private TextToSpeech voice;
    private volatile boolean voiceReady;
    private ValueCallback<Uri[]> picking;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        voice = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(int status) {
                voiceReady = status == TextToSpeech.SUCCESS;
                if (voiceReady) voice.setSpeechRate(0.85f);
            }
        });
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // photos and videos the person picks
        s.setTextZoom(100);            // the pages are already large
        web.addJavascriptInterface(new Phone(), "AndroidApp");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Picker());
        if (saved == null || web.restoreState(saved) == null) web.loadUrl("https://" + HOST + "/index.html");
    }

    /** What the pages may ask the phone to do. */
    private class Phone {
        @JavascriptInterface
        public boolean speak(String text, String lang) {
            if (!voiceReady) return false;
            int ok = voice.setLanguage("zh".equals(lang) ? Locale.SIMPLIFIED_CHINESE : Locale.UK);
            if (ok == TextToSpeech.LANG_MISSING_DATA || ok == TextToSpeech.LANG_NOT_SUPPORTED) return false;
            return voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, "tea") == TextToSpeech.SUCCESS;
        }

        @JavascriptInterface
        public void hush() {
            if (voiceReady) voice.stop();
        }
    }

    private class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String p = u.getPath() == null || u.getPath().length() < 2 ? "index.html" : u.getPath().substring(1);
            try {
                return new WebResourceResponse(type(p), p.endsWith(".woff2") ? null : "utf-8", getAssets().open("www/" + p));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (HOST.equals(u.getHost())) return false;
            if ("tel".equals(u.getScheme())) open(new Intent(Intent.ACTION_DIAL, u));
            return true;
        }
    }

    private static String type(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    private class Picker extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams params) {
            if (picking != null) picking.onReceiveValue(null);
            picking = done;
            if (open(params.createIntent())) return true;
            picking = null;
            return false;
        }
    }

    private boolean open(Intent i) {
        try {
            if (Intent.ACTION_DIAL.equals(i.getAction())) startActivity(i);
            else startActivityForResult(i, PICK);
            return true;
        } catch (ActivityNotFoundException e) {
            return false;
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK || picking == null) return;
        picking.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        picking = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (voiceReady) voice.stop();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        voice.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
