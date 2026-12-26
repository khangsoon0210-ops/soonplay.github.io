package app.teatime.family;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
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
import java.util.Collections;
import java.util.HashSet;
import java.util.Locale;
import java.util.MissingResourceException;
import java.util.Set;

/** Shows the same pages as the website, from files inside the app, and adds the phone's own voice and dialler. */
public class MainActivity extends Activity {
    private static final String HOST = "app.teatime.local";
    private static final int PICK = 1;
    private static final int SAVE = 2;
    private String saving;
    private WebView web;
    private volatile TextToSpeech voice;
    private volatile boolean voiceReady;
    private volatile boolean voiceTried;                 // the phone has answered, one way or the other
    private volatile boolean settingVoice;               // the person was sent to install a voice
    private final Set<String> silent = Collections.synchronizedSet(new HashSet<String>()); // languages that failed out loud
    private ValueCallback<Uri[]> picking;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        startVoice();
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

    private void startVoice() {
        voiceReady = voiceTried = false;
        silent.clear();
        voice = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(int status) {
                voiceReady = status == TextToSpeech.SUCCESS;
                voiceTried = true;
                if (voiceReady) {
                    voice.setSpeechRate(0.85f);
                    voice.setOnUtteranceProgressListener(new Heard());
                }
                changed();
            }
        });
    }

    /** The phone can accept a sentence and still stay silent, so listen for what really happened. The id is the language. */
    private class Heard extends UtteranceProgressListener {
        @Override
        public void onStart(String id) {}

        @Override
        public void onDone(String id) {
            if (silent.remove(id)) changed();
        }

        @Override
        public void onError(String id) {}

        @Override
        public void onError(String id, int why) {
            boolean absent = why == TextToSpeech.ERROR_NOT_INSTALLED_YET || why == TextToSpeech.ERROR_NETWORK || why == TextToSpeech.ERROR_NETWORK_TIMEOUT;
            if (absent && silent.add(id)) changed();
        }
    }

    /** Tells the pages that something they asked the phone about may be different now. */
    private void changed() {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (web != null) web.evaluateJavascript("dispatchEvent(new Event('phone'))", null);
            }
        });
    }

    private static Locale locale(String lang) {
        return "zh".equals(lang) ? Locale.SIMPLIFIED_CHINESE : Locale.UK;
    }

    /** Some phones list a language before its voice has been downloaded. */
    private boolean installed(Locale want) {
        int a = voice.isLanguageAvailable(want);
        if (a == TextToSpeech.LANG_MISSING_DATA || a == TextToSpeech.LANG_NOT_SUPPORTED) return false;
        boolean listed = false;
        try {
            Set<Voice> all = voice.getVoices();
            if (all == null) return true;
            for (Voice v : all) {
                if (v == null || v.getLocale() == null || !same(v.getLocale(), want)) continue;
                listed = true;
                if (v.getFeatures() == null || !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) return true;
            }
        } catch (RuntimeException e) {
            return true; // a few voice apps cannot list their voices; trust the first answer
        }
        return !listed;
    }

    private static boolean same(Locale a, Locale b) {
        if (a.getLanguage().equals(b.getLanguage())) return true;
        try {
            return a.getISO3Language().equals(b.getISO3Language());
        } catch (MissingResourceException e) {
            return false;
        }
    }

    /** What the pages may ask the phone to do. */
    private class Phone {
        @JavascriptInterface
        public boolean speak(String text, String lang) {
            if (!voiceReady) return false;
            int ok = voice.setLanguage(locale(lang));
            if (ok == TextToSpeech.LANG_MISSING_DATA || ok == TextToSpeech.LANG_NOT_SUPPORTED) return false;
            return voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, lang) == TextToSpeech.SUCCESS;
        }

        /** Can this phone read this language aloud? "ok", "missing", or "wait" while the phone is still getting ready. */
        @JavascriptInterface
        public String voice(String lang) {
            if (!voiceTried) return "wait";
            return voiceReady && !silent.contains(lang) && installed(locale(lang)) ? "ok" : "missing";
        }

        /** Opens the place where a voice can be added: its download page, else the phone's voice settings, else the store. */
        @JavascriptInterface
        public void askVoice() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    settingVoice = true;
                    String engine = voiceReady ? voice.getDefaultEngine() : null;
                    if (engine != null && open(new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA).setPackage(engine))) return;
                    if (engine != null && open(new Intent("com.android.settings.TTS_SETTINGS"))) return;
                    if (open(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.tts")))) return;
                    if (open(new Intent("com.android.settings.TTS_SETTINGS"))) return;
                    open(new Intent(Settings.ACTION_SETTINGS));
                }
            });
        }

        /** From Android 12 a person must allow alarms at an exact time; without it reminders can come late. */
        @JavascriptInterface
        public boolean canExact() {
            return Build.VERSION.SDK_INT < 31 || getSystemService(AlarmManager.class).canScheduleExactAlarms();
        }

        @JavascriptInterface
        public void askExact() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (Build.VERSION.SDK_INT < 31) return;
                    if (open(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getPackageName())))) return;
                    open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                }
            });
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
        changed(); // redraw without the "allow" box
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
            if ("mailto".equals(u.getScheme())) open(new Intent(Intent.ACTION_SENDTO, u));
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
        if (p.endsWith(".wasm")) return "application/wasm";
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
        } catch (ActivityNotFoundException | SecurityException e) {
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
        if (settingVoice) { // start again, so a voice or voice app that was just added is found
            settingVoice = false;
            voice.shutdown();
            startVoice();
        }
        changed(); // the person may be back from the phone's settings
    }

    @Override
    public void onBackPressed() {
        // The pages know what one small step back is (js/app.js). With nowhere to go, the app is put away, not closed.
        web.evaluateJavascript("!!(self.back && self.back())", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String did) {
                if (!"true".equals(did)) moveTaskToBack(true);
            }
        });
    }

    @Override
    protected void onDestroy() {
        voice.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
