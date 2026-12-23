# Tea time 喝茶时间

Short daily thinking games for an older person, and a family page that shows whether they played and sends gentle, step-by-step reminders. Chinese and English.

## Two separate parts

| Part | Folder | What it does |
|---|---|---|
| Content | `js/content/` | The games. Plain functions that return questions; they know nothing about reminders or storage. |
| System | `js/system/` | Player, reminders, saved data, voice, the two screens. |

**Add a game:** write a function that returns a round (see `js/content/words.js`), then list it in `GAMES` in `js/content/index.js`.

**Reminder steps** (`js/system/nudge.js`): banner, family photo and message, full-screen ring, family is told to call, stay-here time. Every reminder ends by itself. Stay-here time stays off until a family number and an emergency number are filled in.

**Where data lives** (`js/system/store.js`): a shared database when the host provides one, otherwise only this browser. Never put real family names, photos or phone numbers in this repository.

## Run and test

    npm start    # http://localhost:8080
    npm test

## Limits of the web version

- Reminders reach the other phone only while the app is open there.
- It cannot lock the phone. That needs an Android app; `js/content/` and `nudge.js` can be reused for it.
- It is not a medical test or treatment.
