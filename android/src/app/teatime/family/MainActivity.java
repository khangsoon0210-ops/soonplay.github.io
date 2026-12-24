package app.teatime.family;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** Shows the same pages as the website, from files inside the app, and adds the phone's own voice and dialler. */
public class MainActivity extends Activity {
    private static final String HOST = "app.teatime.local";
    private static final int PICK = 1;
    private static final int SAVE = 2;
    private String saving;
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
        overLock(getIntent());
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

        @JavascriptInterface
        public void remind(String plan) {
            Reminders.save(getApplicationContext(), plan);
        }

        @JavascriptInterface
        public boolean canNotify() {
            return getSystemService(NotificationManager.class).areNotificationsEnabled();
        }

        @JavascriptInterface
        public void askNotify() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    // The system asks once or twice at most; after that only its settings page can turn it on.
                    if (Build.VERSION.SDK_INT >= 33 && !asked) requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 3);
                    else open(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
                    asked = true;
                }
            });
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    open(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null));
                }
            });
        }

        @JavascriptInterface
        public void save(final String name, final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    saving = text;
                    open(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name));
                }
            });
        }
    }

    private boolean asked;

    /** The third reminder may show over the lock screen; nothing else does. */
    private void overLock(Intent i) {
        if (Build.VERSION.SDK_INT < 27) return;
        boolean ring = i != null && i.getBooleanExtra(Reminders.RING, false);
        setShowWhenLocked(ring);
        setTurnScreenOn(ring);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        overLock(i);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] got) {
        super.onRequestPermissionsResult(code, names, got);
        if (code == 4) {
            if (mic != null && got.length > 0 && got[0] == PackageManager.PERMISSION_GRANTED) mic.grant(mic.getResources());
            else if (mic != null) mic.deny();
            mic = null;
            return;
        }
        web.evaluateJavascript("dispatchEvent(new HashChangeEvent('hashchange'))", null); // redraw without the "allow" box
    }

    private class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return online(u) ? null : new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", null, new ByteArrayInputStream(new byte[0]));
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

    /** The linking service is the only place the pages may talk to. data: and blob: never leave the phone. */
    private static boolean online(Uri u) {
        String h = u.getHost();
        if (h == null) return true;
        return "https".equals(u.getScheme()) && (h.equals("identitytoolkit.googleapis.com") || h.equals("securetoken.googleapis.com") || h.endsWith(".firebasedatabase.app") || h.endsWith(".firebaseio.com"));
    }

    private static String type(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    private PermissionRequest mic;

    private class Picker extends WebChromeClient {
        /** Only the microphone, only for our own pages, and only after the person says yes. */
        @Override
        public void onPermissionRequest(PermissionRequest r) {
            boolean ours = HOST.equals(r.getOrigin().getHost());
            for (String k : r.getResources()) ours &= PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(k);
            if (!ours) {
                r.deny();
                return;
            }
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                r.grant(r.getResources());
                return;
            }
            mic = r;
            requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, 4);
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams params) {
            if (picking != null) picking.onReceiveValue(null);
            picking = done;
            try {
                startActivityForResult(params.createIntent(), PICK);
                return true;
            } catch (ActivityNotFoundException e) {
                picking = null;
                return false;
            }
        }
    }

    private boolean open(Intent i) {
        try {
            if (Intent.ACTION_CREATE_DOCUMENT.equals(i.getAction())) startActivityForResult(i, SAVE);
            else startActivity(i);
            return true;
        } catch (ActivityNotFoundException e) {
            return false;
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == SAVE) {
            if (result == RESULT_OK && data != null && data.getData() != null && saving != null) write(data.getData());
            saving = null;
            return;
        }
        if (request != PICK || picking == null) return;
        picking.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        picking = null;
    }

    private void write(Uri to) {
        try (OutputStream o = getContentResolver().openOutputStream(to, "wt")) {
            o.write(saving.getBytes(StandardCharsets.UTF_8));
            Toast.makeText(this, R.string.saved, Toast.LENGTH_LONG).show();
        } catch (IOException e) {
            Toast.makeText(this, R.string.not_saved, Toast.LENGTH_LONG).show();
        }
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
