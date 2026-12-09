# Changelog

## v1.2.1 — 2026-12-09
- 🔁 **Re-audit remediation** (CONDITIONAL PASS report: 10 PARTIAL findings
  completed + 13 new findings GA-31..GA-43 fixed; behavioral test suite added
  as demanded by the auditor):
  - **GA-03 (P0)** Corrupt saves are preserved: the raw payload is copied to
    `robobrain-academy-v1-corrupt` before defaults load, and a bilingual
    "could not be read — a backup copy was kept" banner shows (no silent loss)
  - **GA-05/31/34 (P0)** Full PIN lifecycle: exactly-4-digit PIN enforced
    everywhere (store, verify, change); set/change/restore flows each have a
    confirm field; restore uses a math challenge; **a forgotten PIN can always
    be recovered — no permanent lockout**; recovery text present in EN+DE
  - **GA-32 (P0)** Save-preservation hardening: per-profile sanitization is
    isolated (one broken profile can never wipe the save), poison
    `activeProfile` values coerce to the profile-select screen instead of
    crashing, malformed fields degrade to defaults one field at a time
  - **GA-33 (P0)** Multi-tab safety: saves carry a revision counter; a stale
    tab can never clobber newer progress; `storage` events adopt newer saves
    live (skipped mid-quiz/mid-game)
  - **GA-13/38 (P0)** Game start is exception-safe: the 50 XP fee is charged
    **only after** the engine started successfully ("no XP were charged"
    modal on failure — copy updated in EN+DE); engine listeners live in a
    registry and are removed on stop/failed start (no orphaned handlers)
  - **GA-07** Home re-renders when the app becomes visible (streak data fresh)
  - **GA-16** Android navigation allowlist tightened to exactly the bundled
    `index.html` (not the whole asset directory)
  - **GA-17** Modal focus is captured once per dialog and restored on close
  - **GA-19/24** Game title/back/HUD/hint carry ids and re-translate live;
    the game-over sheet re-renders translated; control buttons get stable
    action-derived aria-labels in the active language
  - **GA-20** Load-time caps tightened to the documented limits: attempts ≤
    999999, record XP ≤ 1e6, spent XP ≤ 1e7, plays ≤ 99999, high score ≤ 1e6
  - **GA-29** Parents notice lists every save-loss scenario (incl. app
    removal and "Clear browser data"), bilingual
  - **GA-35** Save banner re-translates on language change
  - **GA-36/37/39** Input discipline: games check a blocked-input guard
    (paused or modal open) and a UI-focus guard (Space on buttons works);
    any dialog auto-pauses a running game and **never** auto-resumes
  - **GA-40** Language lock shows visible text feedback, not just a tooltip
  - **GA-41** Strict numeric parsing — `'7abc'` no longer becomes 7
  - **GA-42** Spaced-repetition items are drawn from the full question bank —
    review items outside the current difficulty filter still appear
  - **GA-43** The Android wrapper detects itself via an in-app `#native`
    hash (no injected JavaScript); the ⛶ button hides itself in that mode
- 🧪 **Test harness 1284 → 1387 checks**: new behavioral section 16 drives
  the PIN flows, monkeypatched render/engine failures (charge-after-start),
  listener cleanup, poison-profile isolation, corrupt-save backup keys,
  revision guard + storage events, modal auto-pause + input guards, review
  items outside the difficulty pool, load caps, banner re-translation and
  visible lock feedback. 4 consecutive runs green.

## v1.2 — 2026-12-09
- 🛡️ **Independent audit remediation** (30 findings from a third-party source
  audit, all addressed):
  - **GA-01** Full profile reset now clears XP debt (spent XP, purchases,
    wardrobe, streak, review queue, game records all reset together)
  - **GA-05** Destructive reset is parent-gated with a PIN (set on first use)
  - **GA-03** Storage failures show a bilingual "progress may be lost" banner
    and the app keeps working in memory
  - **GA-02** Game input (keys, touch, buttons) is fully gated while paused
  - **GA-13** Game entry fees are refunded if a game fails to start
  - **GA-04/15/16** Android wrapper hardened: backup + device transfer
    disabled, WebView file/content access off, navigation allowlist
  - **GA-06/07** Daily streaks use local calendar days (correct across
    timezones/DST) and expired streaks no longer display
  - **GA-08/09/10** Spaced repetition restricted to question banks (stable
    identities), fresh mistakes always enter the queue (FIFO, cap 8),
    entries validated against the question catalog on load
  - **GA-11/20/26** `firstCompleted` survives saving, runtime XP uses the
    same caps as persistence, invalid dates render as "—"
  - **GA-12** XP rule made consistent and documented: **first attempt** earns
    full XP, any repeat earns half
  - **GA-14** CSP now permits the app's own manifest + icon
  - **GA-17/22** Modals trap keyboard focus (Escape closes, focus restored);
    quiz focus follows the action
  - **GA-18** Hostile/corrupt save values can never crash boot
  - **GA-19/21** Language switches live-translate game chrome (canvas
    untouched); quizzes lock their language until finished
  - **GA-23/24** Game canvases carry localized accessible names + fallbacks;
    language buttons expose `aria-pressed`
  - **GA-25/27/28/29/30** Frame scheduling standardized, dead code removed,
    parents notice lists all progress-loss scenarios, test docs rewritten
- 🧪 Test harness grown to **1284 deterministic checks** including a full
  audit-regression suite (section 15)

## v1.1 — 2026-11-26
- 📛 **Renamed app to Gearlings Academy** (app-store name collisions with
  "RoboBrain"; verified collision-free). The save-data key
  `robobrain-academy-v1` is intentionally unchanged so existing progress
  keeps working.
- 📚 Question banks doubled: 6 → 12 questions per bank module (+60 new bilingual
  EN/DE questions, balanced difficulty 4/4/4); word-pair modules grown 14 → 20
  pairs each
- 🏆 Sibling scoreboard on the home screen (crown for the star leader)
- 🔤 Bigger-text toggle (Aa) for young readers — persists on the device
- ⏸️ Pause/resume in all 6 games (⏸ button, P/Escape keys, auto-pause when the tab hides)
- 🔁 Spaced repetition: missed questions return in future quizzes (question banks)
- 📌 "Things to practice" recap on the results screen
- ⚡ Anti-grinding: repeat quiz completions earn half XP
- 🔥 Daily streak counter on the home screen
- 🏅 Badge progress hints (e.g. "7/10") on the progress screen
- 🎮 Game over shows plays + high score context
- 📣 Haptic feedback on correct/wrong/star moments (devices that support it)
- ℹ️ "For parents" privacy note (ℹ️ button / version label)
- 🏷️ App version label (v1.1)
- 📱 PWA manifest + icon (Add to Home Screen support)
- ♿ Accessibility batch: aria-labels, live regions, prefers-reduced-motion,
  spoken reasons on disabled buttons, quiz keyboard shortcuts (1-4/A-D, Enter)
- 🧪 Test harness rebuilt into `tests/` (752+ checks) incl. accessibility suite

## v1.0 — 2026-11-26
- Initial release: 2 profiles, 15 modules × 5 subjects (EN/DE), quizzes with
  stars + badges, Robot Lab shop (34 items), 6 arcade games with per-play XP
  pricing (50 XP), security hardening (CSP, save sanitization), Fire tablet
  guide + Android WebView wrapper.
