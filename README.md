# ⚙️ Gearlings Academy

A bilingual (English/German) learning arcade for young engineers — built for
two kids aged 8 and 10 on Amazon Fire tablets. One single `index.html`, no
frameworks, no network calls, no ads, no tracking. Just learning, robots,
and arcade games.

**Play it:** https://rgangwish.github.io/gearlings-academy/ *(live once
GitHub Pages is enabled — see below)* · **Offline Android build:** grab the
APK from [Releases](../../releases).

## 🎓 What's inside

- **15 quiz modules** across 5 subjects (Maths, Words, Science, World, Tech),
  including real bank-style tech modules about the games themselves
- **6 arcade games** — Block Drop, Flappy Bot, Circuit Snake, Pinball,
  Bot Bash, Meteor Dodge — each play costs a flat **50 XP**, earned by
  learning (learning funds play!)
- **Robot Lab** — shop with wardrobe, paint jobs and legendary items
- **Two child profiles**, each with own progress, difficulty range, badges
  and a sibling scoreboard
- **EN/DE** — the whole UI switches language live, mid-session
- **Learning science built in** — spaced repetition ("Things to practice"),
  daily streaks, first-attempt/repeat XP, star scoring
- **Parent gate** — 4-digit PIN (with math-challenge recovery, no lockouts)
  protects destructive actions; progress is stored locally on the device
- **Kid-safe by design** — strict CSP, everything `esc()`-escaped, WCAG AA
  contrast, keyboard/screen-reader friendly, zero external requests

## 🧪 Tests

```bash
node tests/harness.js   # → ALL SMOKE TESTS PASSED ✅ (1387 checks)
```

The harness runs the real app in a stubbed DOM and covers the quiz engine,
game engines, economy, security hardening (hostile save files), accessibility
and behavioral regression suites. Coverage map: `tests/README.md`.

## 📱 Run it

- **In a browser:** open `index.html` — that's it. Or serve the folder
  (`python3 -m http.server`) for the manifest/icon to attach.
- **On Fire tablets:** see `FIRE-TABLET.md` (web whitelist route or the
  offline APK route).
- **Android build:** `android/` wraps the app in a tiny WebView with *no
  internet permission* — details in `android/README.md`.

## 🗂 Repo layout

| Path | What |
|---|---|
| `index.html` | the whole app (inline CSS/JS, ~200 KB) |
| `manifest.webmanifest`, `icon.svg` | PWA manifest + icon |
| `tests/harness.js` | the test harness (1387 checks) |
| `android/` | Android WebView wrapper (Gradle project) |
| `FIRE-TABLET.md` | install guide for Amazon Fire tablets |
| `CHANGELOG.md` | version history (incl. security-audit remediation) |
| `AUDIT-BRIEF.md`, `REVIEW.md`, `CHECKLIST.md`, `RELEASE.md` | project docs |

## 🔒 Privacy & save data

No accounts, no cloud, no analytics. Progress lives in the device's local
storage for this one address — there is deliberately **no export/import**
backup. Android builds disable system backup on purpose: uninstalling wipes
progress, updating over an install keeps it.

---

Family project — all rights reserved. Built with ❤️ (and a lot of quiz
questions) for two curious engineers.
