# Switching on phone linking

Linking needs a small online service. This uses Google Firebase. You set it up once, for everyone who uses the app.
Menu names can change a little over time.

## 1. Set up Firebase (about 10 minutes, no bank card)

1. Open https://console.firebase.google.com and sign in with a Google account.
2. **Create a project.** Any name, for example `tea-time`. Turn Google Analytics **off**: the app does not need it.
3. Open **Authentication**, press **Get started**, open **Sign-in method**, choose **Anonymous**, switch it on and save.
4. Open **Realtime Database** (not Firestore) and press **Create database**. Choose the location nearest your users; it cannot be changed later. Choose **locked mode**.
5. In the database, open the **Rules** tab. Delete what is there, paste everything from [`firebase/database.rules.json`](../firebase/database.rules.json), and press **Publish**. Do not skip this step.
6. Copy two things:
   - the **database address** at the top of the Data tab. It ends in `firebasedatabase.app` or `firebaseio.com`
   - the **Web API key**: the gear icon, then Project settings, then General. If none is shown, add a Web app on that page first

## 2. Put them in the app

Fill in `apiKey` and `db` in [`js/config.js`](../js/config.js), then build the app again. These two values are not secrets. What protects the data is the rules and the encryption.

## 3. Link two phones

1. On the phone of the person who plays: hold **家人 / Family**, open **设置 / Set up**, press **开始连接 / start**. A code of 8 letters and numbers appears.
2. On your own phone: install the app, choose **我有长辈手机上的连接码 / I have a link code**, and type it.

## What it does and does not do

- Both phones keep a full copy and work without internet. Changes are sent when the connection is back.
- If both phones change the same item, the one that reaches the server last is kept.
- Videos are not shared, only photos, messages and the recorded voice.
- Everything is encrypted on the phone before it is sent. The server can see that a family exists, how many phones it has, and when something changed, but not names, answers, photos or messages.
- If every linked phone is lost, nobody can recover the online copy. Use the backup file too.
- "Remind now" reaches the other phone while the app is open there. Waking a closed app needs push messages, which are not built yet. Reminders at set times ring anyway.

## Free plan

Firebase's free plan allows 100 phones connected at the same moment (https://firebase.google.com/docs/database/usage/limits). A phone counts only while the app is open. Look at the Usage tab now and then; before a public launch, move to the paid plan and set a budget alert.

## Testing without a real project

    npm i -g firebase-tools@13.29.1     # needs Java 11 or newer
    cd firebase && firebase emulators:start --only auth,database --project demo-tea
    node firebase/test-rules.mjs        # in another window, from the repository root
