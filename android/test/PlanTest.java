package app.teatime.family;

import java.util.Calendar;
import java.util.List;

/** Run with android/test/run.sh ANDROID_JAR */
public class PlanTest {
    static int n;

    static long at(int day, int h, int m) {
        Calendar c = Calendar.getInstance();
        c.clear();
        c.set(2026, Calendar.DECEMBER, day, h, m); // the 23rd is a Wednesday
        return c.getTimeInMillis();
    }

    static String plan(boolean played, boolean done) {
        return "{\"day\":\"2026-12-23\",\"played\":" + played + ",\"text\":\"tea\",\"times\":[\"10:00\"],\"gap\":10,\"steps\":3,\"tasks\":["
                + "{\"id\":\"a\",\"time\":\"08:00\",\"days\":[],\"date\":\"\",\"text\":\"pill\",\"done\":" + done + "},"
                + "{\"id\":\"b\",\"time\":\"17:00\",\"days\":[1,4],\"date\":\"\",\"text\":\"walk\",\"done\":false},"
                + "{\"id\":\"c\",\"time\":\"09:30\",\"days\":[],\"date\":\"2026-12-25\",\"text\":\"doctor\",\"done\":false},"
                + "{\"id\":\"d\",\"time\":\"99:99\",\"text\":\"bad\"}]}";
    }

    static void is(String want, List<Plan.Ring> got) {
        StringBuilder s = new StringBuilder();
        for (Plan.Ring r : got) {
            Calendar c = Calendar.getInstance();
            c.setTimeInMillis(r.at);
            s.append(String.format("%d %02d:%02d %s%d ", c.get(Calendar.DAY_OF_MONTH), c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE), r.key, r.step));
        }
        if (!s.toString().trim().equals(want)) throw new AssertionError("wanted [" + want + "] got [" + s.toString().trim() + "]");
        n++;
    }

    public static void main(String[] a) {
        long d = at(23, 0, 0), e = at(24, 0, 0);
        is("23 08:00 a0 23 10:00 play1 23 10:10 play2 23 10:20 play3", Plan.between(plan(false, false), d, e));
        is("23 08:00 a0", Plan.between(plan(true, false), d, e));                       // played: no more reminders today
        is("23 10:00 play1 23 10:10 play2 23 10:20 play3", Plan.between(plan(false, true), d, e)); // taken: no second ring
        is("24 08:00 a0 24 10:00 play1 24 10:10 play2 24 10:20 play3 24 17:00 b0", Plan.between(plan(true, true), e, at(25, 0, 0))); // tomorrow starts fresh
        is("25 08:00 a0 25 09:30 c0", Plan.between(plan(true, true), at(25, 0, 0), at(25, 10, 0))); // one date only
        is("23 10:10 play2", Plan.between(plan(false, false), at(23, 10, 0) + 1, at(23, 10, 10) + 1)); // each ring once
        is("", Plan.between("{}", d, e));
        is("", Plan.between("not a plan", d, e));
        is("24 00:05 play2", Plan.between(plan(false, true).replace("10:00", "23:55"), e, at(24, 0, 10))); // over midnight
        System.out.println("plan ok: " + n + " checks");
    }
}
