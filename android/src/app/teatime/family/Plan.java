package app.teatime.family;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Works out when the phone should ring, from the plan the pages hand over (see js/system/phone.js).
 * No Android screens or services here, so it can be tested on a computer: android/test/PlanTest.java
 */
final class Plan {
    /** One ring. step 0 is a daily task; 1 to 3 are the reminders to play, each a little louder. */
    static final class Ring implements Comparable<Ring> {
        final long at;
        final int step;
        final String key;
        final String text;

        Ring(long at, int step, String key, String text) {
            this.at = at;
            this.step = step;
            this.key = key;
            this.text = text;
        }

        @Override
        public int compareTo(Ring o) {
            return Long.compare(at, o.at);
        }
    }

    private static final long TASK_LATE = 89 * 60000L; // the pages call a task "now" for 90 minutes
    private static final long PLAY_LATE = 30 * 60000L; // an older call to play only confuses

    private Plan() {}

    /** What to ring for now: everything due since the last ring, also when the phone was off or Android was late. */
    static List<Ring> due(String json, long rung, long now) {
        long last = rung > now ? 0 : rung; // the clock was turned back
        List<Ring> out = new ArrayList<Ring>();
        Ring play = null;
        for (Ring r : between(json, Math.max(last + 1, now - TASK_LATE), now + 1)) {
            if (r.step == 0) out.add(r);
            else if (r.at >= now - PLAY_LATE) play = r; // only the newest step
        }
        if (play != null) out.add(play);
        return out;
    }

    /** Every ring in [from, to), leaving out what is already done or played today. */
    static List<Ring> between(String json, long from, long to) {
        List<Ring> out = new ArrayList<Ring>();
        try {
            JSONObject p = new JSONObject(json);
            String day = p.optString("day");
            boolean played = p.optBoolean("played");
            int gap = Math.max(1, p.optInt("gap", 10));
            int steps = Math.min(3, Math.max(1, p.optInt("steps", 1)));
            JSONArray times = p.optJSONArray("times");
            JSONArray tasks = p.optJSONArray("tasks");
            Calendar c = Calendar.getInstance();
            c.setTimeInMillis(from);
            c.add(Calendar.DAY_OF_MONTH, -1); // a reminder near midnight can carry on into the next day
            for (int i = 0; i < 10; i++, c.add(Calendar.DAY_OF_MONTH, 1)) {
                String d = date(c);
                boolean today = d.equals(day);
                for (int t = 0; times != null && t < times.length(); t++) {
                    long at = at(c, times.optString(t));
                    if (at < 0 || today && played) continue;
                    for (int s = 0; s < steps; s++) add(out, new Ring(at + s * gap * 60000L, s + 1, "play", p.optString("text")), from, to);
                }
                for (int t = 0; tasks != null && t < tasks.length(); t++) {
                    JSONObject k = tasks.getJSONObject(t);
                    long at = at(c, k.optString("time"));
                    if (at < 0 || today && k.optBoolean("done") || !onDay(k, d, c.get(Calendar.DAY_OF_WEEK) - 1)) continue;
                    add(out, new Ring(at, 0, k.optString("id"), k.optString("text")), from, to);
                }
            }
        } catch (JSONException e) {
            return new ArrayList<Ring>();
        }
        Collections.sort(out);
        return out;
    }

    private static void add(List<Ring> out, Ring r, long from, long to) {
        if (r.at >= from && r.at < to) out.add(r);
    }

    private static boolean onDay(JSONObject k, String date, int weekday) {
        String only = k.optString("date");
        if (only.length() > 0) return only.equals(date);
        JSONArray days = k.optJSONArray("days");
        if (days == null || days.length() == 0) return true;
        for (int i = 0; i < days.length(); i++) if (days.optInt(i, -1) == weekday) return true;
        return false;
    }

    private static long at(Calendar day, String hhmm) {
        if (hhmm == null || !hhmm.matches("[0-2]\\d:[0-5]\\d")) return -1;
        Calendar c = (Calendar) day.clone();
        c.set(Calendar.HOUR_OF_DAY, Integer.parseInt(hhmm.substring(0, 2)));
        c.set(Calendar.MINUTE, Integer.parseInt(hhmm.substring(3)));
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        return c.getTimeInMillis();
    }

    private static String date(Calendar c) {
        return String.format(java.util.Locale.ROOT, "%04d-%02d-%02d", c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH));
    }
}
