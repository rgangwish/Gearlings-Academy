# Release ritual — Gearlings Academy

One page. Follow it before the app reaches the tablets.

## 1. Test (5 min)

```bash
cd gearlings-academy
node tests/harness.js        # must print: ALL SMOKE TESTS PASSED ✅
```

If anything fails: fix before shipping. Never ship on red.

## 2. Version bump (1 min)

- `index.html` → `const APP_VERSION = '1.0';` → bump (semver: patch = fixes,
  minor = features).
- Add a line to `CHANGELOG.md`.

## 3. Web route deploy (2 min)

- Upload the folder (or just `index.html` + `manifest.webmanifest` + `icon.svg`)
  to the same hosting URL as before. **Never change the URL** — progress is
  tied to it.

## 4. APK rebuild (10 min, if using the Fire app route)

```bash
cp index.html android/app/src/main/assets/index.html
# open android/ in Android Studio → Build → Build APK(s)
```

Install `app-debug.apk` over the old copy (same app id → progress preserved).

## 5. Smoke test (3 min, on a real device)

- [ ] Open app → pick Tyler → run one quiz → answer, see feedback
- [ ] Play one game → pause (⏸ / P) → resume → finish → "Play again" works
- [ ] Buy one shop item → XP decreases
- [ ] Language toggle flips everything EN ↔ DE
- [ ] Kill the tab, reopen → progress is still there

## Security note

The test harness includes an attack suite (crafted saves, XSS strings,
prototype pollution). If you change how state is loaded or rendered, read
`REVIEW.md` first.
