# Tea time 喝茶时间

Short daily thinking games for an older person, and a family page that shows whether they played and sends gentle, step-by-step reminders. Chinese and English.

## Two separate parts

| Part | Folder | What it does |
|---|---|---|
| Content | `js/content/` | The games. Plain functions that return questions; they know nothing about reminders or storage. |
| System | `js/system/` | Player, reminders, saved data, voice, the two screens. |

**Add a game:** write a function that returns a round (see `js/content/words.js`), then list it in `GAMES` in `js/content/index.js`.

**Add an outing** (a themed sitting such as "Off to the market"): add one entry to `TRIPS` in the same file.

**Add an animated story:** a function in `js/content/scenes2.js` or `scenes3.js` that returns a `draw(t)` picture and its stops; helpers are in `draw.js`. **Jigsaw, memory cards, stretching and the drum** are in `js/content/play.js`. **Tunes, papers to read and festival questions** are in `js/content/extra.js`; use only tunes that are out of copyright.

**Add questions about a hobby or an old job:** one line each in `js/content/know.js`. Who can play, hobbies and jobs are listed in `js/content/who.js`.

**The Back button** (`self.back` in `js/app.js`): the Android app asks it first. It goes one small step back, asks before leaving a game, and never leads from a game into the family's side.

**Privacy** (`privacy.html`, `js/system/privacy.js`): the policy in English, Malay and Chinese, and the agreement asked for before anything is saved. If the app starts to keep or send something new, change the policy and raise `POLICY`. Three marked places must be filled in before release.

**What the phone still needs** (`js/system/care.js`): boxes that ask for a missing voice, notifications, or ringing on time, and go away once that is done.

**Reminder steps** (`js/system/nudge.js`): banner, family photo and message, full-screen ring, family is told to call, stay-here time. Every reminder ends by itself. Stay-here time stays off until a family number and an emergency number are filled in.

**Where data lives** (`js/system/store.js`): on the phone, one entry per record (`disk.js`), so a photo that does not fit can never stop a medicine tick from being saved. Before telling anyone that something is done, ask `S.saved(path)`. When two phones are linked, `js/system/link.js` keeps them the same through an online service that only ever holds encrypted text (`seal.js`). Linking is off until `js/config.js` is filled in: see [docs/linking.md](docs/linking.md). Never put real family names, photos or phone numbers in this repository.

**Feedback from testers** (`js/system/feedback.js`): the button at the bottom of set-up and the family pages opens a filled-in GitHub issue, or shares the same text by chat. The app itself sends nothing.

**Look** (`css/app.css`): the player's screens are a coloured top (`.hd`, colours per journey in `LOOK` in `art.js`) with a cream sheet over it (`.bd`). Titles use Baloo 2 for English and the handwritten font for Chinese. App icons are in `icons/`.

**Pictures** (`js/content/pics.js`): write an emoji in the content and `picture.js` shows our drawing of it, the same on every phone. Rarer ones come from Fluent Emoji (MIT, `pics-more.js`); draw one in `pics.js` to replace it. A test fails if an emoji has no drawing.

**Movement**: `enter()` in `ui.js` lets a new screen settle in; redraws in place never move. The teacup on the "you did it" panel fills a little each round. Everything stops when the phone is set to reduce motion.

**Chess and 象棋** (`js/boards/`): rules in `chess.js` and `xiangqi.js` (checked against published move counts), one computer player for both in `brain.js`, the screen in `js/system/board.js`. It is our own code and works offline. Chess on Hard asks Stockfish (`js/engines/stockfish/`, a separate GPL v3 program: keep its licence with it), limited to `ELO` in `js/system/stockfish.js`; Chinese chess on Hard is still our own player. The unfinished game stays on the phone; the family sees that a game was played, never who won.

**Playing with a person** (`js/system/online.js`, `people.js`): codes for friends, a waiting place for strangers, a talking bar and player cards. Hidden until `js/config.js` is filled in: see [docs/online-play.md](docs/online-play.md).

## Run and test

    npm start    # http://localhost:8080
    npm test

## Android test app

`android/build.sh` packs these pages into an APK. It can reach only the linking service, and only when a family links phones; everything else stays on that phone unless a person shares it. It adds the phone's own voice, notifications that ring while the app is closed (`Reminders.java`, timing in `Plan.java`), sharing and backup files. Test the timing with `android/test/run.sh`. Keep the signing key out of this repository.

## Limits for now

- Reminders reach the other phone only while the app is open there.
- The web version cannot ring while it is closed; the Android app can. It rings on time only after "Alarms & reminders" is allowed (Android 14 and newer), and some phones still hold it back to save battery.
- Nothing locks the phone. The family PIN stops accidents; it is not strong protection.
- Recorded voices play inside the app; the closed-app notification uses the phone's own sounds.
- A ticked medicine means the button was pressed, not that it was taken. It can be ticked from an hour early; undoing it takes two taps.
- It is not a medical test or treatment.
