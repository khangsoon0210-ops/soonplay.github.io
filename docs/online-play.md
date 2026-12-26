# Playing chess with other people

Built and tested, but **switched off until the online service exists**. Until then the app shows only the cat.

## Switch it on

1. Follow part 1 and part 2 of [linking.md](linking.md): one free Firebase project serves both features. If you did that before, paste the new `firebase/database.rules.json` into the **Rules** tab again and press **Publish**.
2. Update `privacy.html` in all three languages and raise `POLICY` in `js/system/privacy.js`. It must say that playing with a person sends the player card, the moves and the messages to Google Firebase, and who may see them.
3. Before strangers can meet, someone must read the reports: Firebase console, Realtime Database, `play/reports`. Google Play also asks for this in any app where strangers talk.

## Who can play with whom

The family chooses in Set up: nobody, people with a code (the default), or anyone.

| | Friend with a code | Stranger |
|---|---|---|
| Meet | 8-letter code | the next person waiting |
| Pictures and ready-made words | yes, each reads them in their own language | yes, the same |
| Typing | yes, scrambled so the server cannot read it | no, refused by the server |
| Player card | picture, tea name, likes, games, and the name you chose | the same without the name |
| Report and block | yes | yes, the server keeps a blocked player away |

## Limits for now

- Moves are checked by both phones, not by the server. A changed app could send a wrong move; the other phone refuses it and says so.
- Games and wins on the card are counted by each phone, so they can be cheated.
- Tables that nobody finishes stay in the database. Delete old ones under `play/rooms` now and then.
- The app must be open to see the other person's move. There are no notifications yet.
- Free plan: 100 phones connected at once.

## Test it

Start the emulators as in linking.md, then `node firebase/test-play.mjs`.
