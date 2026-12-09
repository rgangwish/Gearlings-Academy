# 🔥 Fire Tablet Setup Guide — Gearlings Academy

Two ways to get the app onto the boys' Amazon Fire (Kids) tablets.
**Route A (web app, recommended)** takes ~10 minutes and keeps every Amazon
Kids parental control intact. **Route B (offline APK)** makes it a real app
with its own icon and no internet at all — great as a follow-up.

---

## 🥇 Route A — Web version + whitelist in Amazon Kids (recommended)

Amazon Kids includes a kid-safe Silk browser. You control exactly which
websites each child may visit through the Parent Dashboard — with
"Approved websites only" mode, the kids can open *only* the sites you list.

### Step 1 — Put the app at a web address (pick one, keep it stable!)

Upload **three files together** (same folder!): `index.html`,
`manifest.webmanifest`, `icon.svg`.

| Option | How | Cost |
|---|---|---|
| **Netlify Drop** (fastest) | Go to `app.netlify.com/drop`, drag the **folder with the3 files** in, create a **free** account so the site is permanent, note the URL (e.g. `gearlings.netlify.app`) | Free |
| **GitHub Pages** | Create a free GitHub repo, upload the3 files, enable Pages in repo settings, note the URL | Free |
| Web space you already have | Copy the3 files to any folder served as a website | — |

> ⚠️ **Important:** progress is saved in the tablet's browser storage *for
> that specific web address*. Pick one URL and stick with it — if you later
> move to a different URL, progress starts fresh.

### Step 2 — Allow the site in each child's profile

1. On a computer or phone, open **parents.amazon.com** (or the **Amazon
   Kids** app on the tablet) and sign in.
2. Open **Tyler's profile** (create one for each boy if you haven't — each
   profile gets its own time limits *and* its own saved progress).
3. Find **Web Browser / Web Settings** → turn it on → choose
   **"Approved websites only"** (whitelist mode).
4. **Add the app URL** from Step 1 to the allowed websites list.
5. Repeat for **Luke's profile**.

### Step 3 — Play!

- In their profile, the boys open the **web browser** and tap the site.
- First load needs Wi-Fi; the browser will usually keep it ready afterwards.
- On your own (adult) profile you can use Silk's menu → **"Add to Home
  Screen"** to get an app-like icon.

### Why this route is great
- ✅ All Amazon Kids controls stay active (time limits, bedtime, no other
  websites, activity reports in the Parent Dashboard).
- ✅ Zero setup on the tablets themselves.
- ✅ Updating the app = replace the file at the same URL, done everywhere.
- ✅ Progress saves automatically and separately per child profile.

---

## 🥈 Route B — Offline app (APK wrapper)

The `android/` folder in this project wraps the app in a tiny native Android
app. Full build/install instructions live in **`android/README.md`** — the
short version:

1. **The APK is already built** — use **`gearlings-academy-v1.2.1-debug.apk`**
   in the project root (package `com.gearlingsacademy.app`, label "Gearlings
   Academy", versionCode 4, zero internet permission, fully offline). To
   rebuild later after app changes: copy the latest `index.html` into
   `android/app/src/main/assets/` and run `./gradlew assembleDebug` (or
   Android Studio → **Build APK(s)**) — details in `android/README.md`.
2. Copy the APK to the tablet (USB / email / cloud drive).
3. On the tablet (adult profile): **Settings → Security & Privacy → Apps from
   Unknown Sources** → allow **Files** → open the APK → **Install** → turn the
   permission back off.
4. Optional: share it into a child profile via the **Amazon Kids app → child
   profile → Add Content → share from this tablet**. If the sideloaded app
   doesn't show up in that list on your Fire OS version, install a launcher
   like **"GoToApp"** or **"QuickApps"** (Appstore) into the child profile and
   use it to open the app — or simply run it on the adult profile with
   tablet-level parental controls.
5. Updating = drop in the new `index.html`, rebuild, **reinstall over the old
   one — never uninstall first** (see save-data rules below). Progress is
   preserved when updating over an existing install.

### ⚠️ Save-data rules (read before installing!)

- **Progress lives ON EACH TABLET.** There is deliberately no export/backup
  (kept out on purpose). Two tablets = two separate sets of progress; if both
  boys share one tablet, they switch Tyler/Luke inside the app.
- **APK route: never uninstall to "fix" something** unless you accept losing
  progress — Android backup is deliberately disabled for privacy, so an
  uninstall wipes the save. Reinstalling (updating) *over* the app keeps
  it. Only uninstall as a last resort.
- **Web route: the URL is the save.** Never move the app to a different web
  address, and don't clear browser data on the tablet.

### Why this route is great
- ✅ **Fully offline** — the APK has *no internet permission at all* and
  physically cannot go online. Maximum privacy.
- ✅ Own icon, no browser UI, always fullscreen (immersive mode).
- ✅ Works anywhere, no Wi-Fi needed after install.

---

## 🆚 Which one when?

|  | Route A (web) | Route B (APK) |
|---|---|---|
| Setup effort | ~10 min, no computer tools | APK prebuilt — copy & install |
| Internet needed | Yes (first/each load) | Never |
| Kids profile integration | Native (whitelist) | Share/launcher workaround |
| Updates | Replace file at URL | Rebuild + reinstall |
| Parental controls | Full Amazon Kids | Amazon Kids (if shared) |
| Suggestion | **Start here** | Add later for offline trips |

---

## ❓ Troubleshooting

| Problem | Fix |
|---|---|
| Site won't open in the kid's browser | Check the URL is on the profile's **approved websites** list exactly (with `https://`), and the tablet has Wi-Fi |
| "Progress disappeared" | Browser data was cleared, or the app was opened at a *different* URL than usual — use the same URL always |
| ⛶ Fullscreen button shows a help card | Normal in the web route on tablets — just close it; the app works fine without fullscreen |
| APK says "App not installed" | Usually a **signature conflict** with an older copy signed differently. Installing the new APK *over* the old one keeps progress; uninstalling wipes it — only uninstall if overwrite fails AND losing progress is OK |
| App missing in "Add Content" list | Fire OS versions differ — use the launcher workaround (GoToApp/QuickApps) from Route B step 4 |
| Sound is quiet | Check the tablet volume rocker *and* the in-app 🔊 button (top right) |

---

## ✅ After installing — 2-minute checklist

1. Launch the app → pick **Tyler** → answer one quiz question → confirm XP
   ticks up.
2. Play one round of a game (costs a flat 50 XP) → confirm the game-over card
   appears.
3. Tap **🇩🇪 DE** → the whole screen switches language → switch back.
4. Open **For parents** → set a 4-digit PIN (try **Forgot PIN** once so you
   know the recovery question works).
5. (APK only) confirm the ⛶ button is hidden and the screen stays on.

---

## 🔒 A note on safety

Gearlings Academy is built to be kid-safe by design (verified in our
security review): **no ads, no purchases, no external links, no tracking,
no chat, no data leaves the device** — in the APK version the app doesn't
even have internet access. It fits the Amazon Kids content philosophy
perfectly. Full review: `REVIEW.md`.
