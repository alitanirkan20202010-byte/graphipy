# Habit Tracker for Android

The planner itself lives in `../habit-tracker/index.html`. This folder wraps it in an Android app with [Capacitor](https://capacitorjs.com).

| Folder | What it is |
|---|---|
| `src/` | Extras only the phone needs: spacing around the clock, the back button, saving when you leave |
| `scripts/build-web.mjs` | Makes `www/`: the planner + offline fonts + `src/` |
| `android/` | The Android project |

Build it (needs Node, Java 21 and the Android SDK):

```bash
npm ci
npm run sync
cd android && ./gradlew assembleRelease
```

The app ends up in `android/app/build/outputs/apk/release/`. Updates only install over the old app if they are signed with the same key: put the `.jks` file and `keystore.properties` in this folder first. Never commit them.
