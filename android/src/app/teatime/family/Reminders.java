package app.teatime.family;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import java.util.List;
import org.json.JSONException;
import org.json.JSONObject;

/** Rings while the app is closed. Keeps one alarm set, for the next ring in the plan. */
public class Reminders extends BroadcastReceiver {
    static final String RING = "ring";
    private static final String GENTLE = "gentle";
    private static final String LOUD = "loud";
    private static final int PLAY_ID = 1;
    private static final long LATE = 30 * 60000L; // older than this is not worth ringing for

    static void save(Context c, String json) {
        prefs(c).edit().putString("plan", json).apply();
        try {
            JSONObject p = new JSONObject(json);
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (p.optBoolean("played")) nm.cancel(PLAY_ID);
            for (int i = 0; i < p.getJSONArray("tasks").length(); i++) {
                JSONObject t = p.getJSONArray("tasks").getJSONObject(i);
                if (t.optBoolean("done")) nm.cancel(t.optString("id"), 2);
            }
        } catch (JSONException e) {
            return;
        }
        next(c);
    }

    /** Also runs after a restart, an update, or a change of clock or time zone. */
    @Override
    public void onReceive(Context c, Intent i) {
        long now = System.currentTimeMillis();
        SharedPreferences s = prefs(c);
        if (RING.equals(i.getAction())) {
            long from = Math.max(s.getLong("rung", 0) + 1, now - LATE);
            for (Plan.Ring r : Plan.between(s.getString("plan", "{}"), from, now + 1)) show(c, r);
            s.edit().putLong("rung", now).apply();
        }
        next(c);
    }

    private static void next(Context c) {
        long now = System.currentTimeMillis();
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 0, new Intent(c, Reminders.class).setAction(RING), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        List<Plan.Ring> rings = Plan.between(prefs(c).getString("plan", "{}"), now + 1, now + 8 * 86400000L);
        if (rings.isEmpty()) {
            am.cancel(pi);
            return;
        }
        long at = rings.get(0).at;
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); // Android may ring some minutes late
    }

    private static void show(Context c, Plan.Ring r) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        channels(c, nm);
        boolean loud = r.step >= 2;
        Intent open = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra(RING, r.step == 3);
        PendingIntent pi = PendingIntent.getActivity(c, r.step, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = new Notification.Builder(c, loud ? LOUD : GENTLE)
                .setSmallIcon(R.drawable.small)
                .setColor(0xFFC1281D)
                .setContentTitle(c.getString(r.step == 0 ? R.string.now : R.string.tea))
                .setContentText(r.text)
                .setStyle(new Notification.BigTextStyle().bigText(r.text))
                .setContentIntent(pi)
                .setAutoCancel(true)
                .setCategory(r.step == 0 ? Notification.CATEGORY_REMINDER : Notification.CATEGORY_ALARM);
        if (r.step == 3) b.setFullScreenIntent(pi, true);
        if (r.step == 0) nm.notify(r.key, 2, b.build());
        else nm.notify(PLAY_ID, b.build());
    }

    private static void channels(Context c, NotificationManager nm) {
        NotificationChannel g = new NotificationChannel(GENTLE, c.getString(R.string.gentle), NotificationManager.IMPORTANCE_HIGH);
        NotificationChannel l = new NotificationChannel(LOUD, c.getString(R.string.loud), NotificationManager.IMPORTANCE_HIGH);
        l.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        l.enableVibration(true);
        nm.createNotificationChannel(g);
        nm.createNotificationChannel(l);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("reminders", Context.MODE_PRIVATE);
    }
}
