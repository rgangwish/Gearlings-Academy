# Gearlings Academy — Android / Amazon Fire wrapper

This folder wraps `index.html` in a tiny native Android app so it can be
installed on an Amazon Fire tablet as a **real, fully offline app** with its
own icon and always-fullscreen display.

- **No internet permission at all** — the app physically cannot go online.
- **localStorage enabled** — quiz progress, XP, wardrobe, and high scores save
  on the device.
- **Immersive fullscreen** — no status/nav bars; swipe from an edge to reveal
  them temporarily.
- **Zero libraries** — plain `WebView`, one Java file.

## ✅ The APK is prebuilt — or build it yourself

A ready-to-install APK ships with the project: **`../gearlings-academy-v1.1-debug.apk`**
(package `com.gearlingsacademy.app`, label "Gearlings Academy", zero permissions).
Just copy it to the tablet and install — see `FIRE-TABLET.md` for the on-device steps.

## Build (about 10 minutes, once)

**Command line** (Gradle wrapper is included):

```bash
cd android
./gradlew assembleDebug        # Windows: gradlew.bat assembleDebug
# → app/build/outputs/apk/debug/app-debug.apk
```

Needs a JDK (17+) and the Android SDK (set `sdk.dir=` in `local.properties`).

**Or with Android Studio** (free, https://developer.android.com/studio):
   It bundles the required Java (JDK 17) and downloads Gradle automatically.
2. **File → Open…** and select this `android` folder.
3. Let Gradle sync. If Android Studio offers to "fix" the Gradle wrapper or
   create one, accept — that is normal for wrapper-jar-free projects.
   (CLI alternative: run `gradle wrapper` once if you have Gradle installed.)
4. **Before every build**, copy the latest app into the assets folder so the
   wrapper always ships the newest version:
   ```
   cp ../index.html app/src/main/assets/index.html
   ```
   (In Android Studio: just drag `index.html` onto `app/src/main/assets/` in
   the project view and choose "Copy".)
5. **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
6. The APK appears at `app/build/outputs/apk/debug/app-debug.apk`.

## Install on a Fire tablet

1. Copy the `.apk` to the tablet (USB cable, email it to yourself, or a cloud
   drive).
2. On the tablet (adult profile): **Settings → Security & Privacy → Apps from
   Unknown Sources** → allow the **Files** app (or Silk) to install unknown
   apps.
3. Open the APK from the **Files** app → **Install**.
4. Turn the unknown-sources permission back off afterwards.
5. Optional — share into a child profile: **Amazon Kids app → child profile →
   Add Content → share from this tablet**. If the app does not appear in the
   share list (some Fire OS versions only list Appstore apps), either use a
   launcher app in the child profile (e.g. "GoToApp" / "QuickApps" from the
   Appstore) to open it, or run it on the adult profile with tablet-level
   parental controls.

## Updating

Replace `app/src/main/assets/index.html` with the new version, rebuild,
reinstall over the old one (same app id, so **progress is preserved**).

## Notes

- The ⛶ fullscreen button is hidden automatically inside the app — the whole
  app already runs fullscreen.
- If you want a custom icon, replace
  `app/src/main/res/drawable/ic_launcher.xml` or drop PNG icons into
  `app/src/main/res/mipmap-*/`.
