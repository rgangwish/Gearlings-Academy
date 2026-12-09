# tests/ — automated test harness (spec)

`harness.js` is the **current, working** harness: `node tests/harness.js`
(run from the project root or anywhere — it locates `../index.html` relative
to itself). Baseline: **1387 checks, all green**, deterministic count across
runs (v1.2.1). It was rebuilt into the workspace in Nov 2026 after the original
throwaway copy in `/tmp` was lost in a sandbox reset — keep it here, never in
`/tmp`.

## How it works

- Extracts the inline `<script>` from `../index.html` → executes the REAL app
  in a `vm` sandbox
- Stubs: `document` (auto-creating elements), `window`, `localStorage`,
  `AudioContext`, `requestAnimationFrame` (with a `pump(n)` frame simulator),
  and a canvas 2D context (basic ops only). Window/document event listeners
  are **recorded in registries** with `dispatchWindow/dispatchDoc` and
  `windowListenerCount` helpers so tests can observe real event flow and
  listener cleanup behaviorally
- Asserts with a failure counter; ONE `process.exit` at the end
- Prints `ALL SMOKE TESTS PASSED ✅ (1387 checks)` or `N FAILURES ❌`

## Coverage (sections 1–16)

1. **Render smoke** — both profiles × both languages across every screen
2. **Quiz flow** — 5-question rounds, scoring, stars (≥80% → 3, ≥60% → 2),
   records, badge unlocks (9 badges)
3. **Shop economy** — XP deltas only (earlier tests earn XP!), buy/equip/
   randomize, badge-locked legendary items
4. **Tech modules** — 3 bank modules validated (bilingual, 4 unique options,
   difficulty spread 4/4/4 at 12 questions per bank)
5. **Test-bot removal** — only tyler/luke profiles
6. **Games** — per-play pricing (flat 50 XP × 6 games, broke players blocked,
   rewards ≤ 5 XP), simulated sessions per engine (`pump()`), replay-after-
   game-over, death budgets (pinball ≤4125, meteor ≤2500 frames)
7. **Security suite** — crafted saves (HTML in numbers, `__proto__` keys,
   bogus language/profile, out-of-range values) neutralized by
   `sanitizeState`; `esc()` covers `< > & " '`; no markup from save data
   reaches any screen; bogus-id rejection without prototype pollution
8. **Performance bounds** — avg screen render < 50 ms, game frame < 25 ms
   (measured ≈ 0.07 ms / 0.002 ms)
9. **Module integrity** — 15 modules, bank/pairs/gen shapes, unique question
   texts, balanced difficulty
10. **Accessibility** — reduced-motion, version label, touch-action,
    aria-labels (incl. spoken "need XP" reasons EN/DE), quiz feedback as
    status region, game-over status region
11. **Learning loop** — anti-grind XP (first attempt full, repeats half),
    daily streak (local calendar days), spaced repetition (bank-only, FIFO
    queue cap 8, mastered items dropped), "Things to practice" recap
12. **Pause/resume** — physics frozen while paused, resume completes, run
    still recorded
13. **Parents note, version, manifest, contrast** — WCAG AA pairs ≥ 4.5:1,
    badge progress numbers
14. **Sibling scoreboard + bigger-text toggle** — crown logic, state
    persistence
15. **Audit regressions (GA-01…GA-29)** — from the 2026-12-09 independent
    audit: full reset clears XP debt, pause input gating, visible storage
    failure banner, Android hardening (allowBackup off, WebView file access
    off, navigation allowlist), parent PIN gate, local-date streaks + expiry,
    review-queue correctness (bank-only, FIFO, catalog-validated),
    `firstCompleted` round-trip, XP semantics, engine-init charge-after-start,
    hostile `numClamp`/`sanitizeState` inputs, runtime caps, quiz language lock,
    frame-scheduling standardization, invalid-date fallbacks
16. **Re-audit behavioral fixes (GA-31…GA-43)** — behavioral tests over
    static asserts: full PIN lifecycle flows (enroll/change/restore/reset,
    strict 4-digit format, challenge math, no-lockout recovery), charge-after-
    start with monkeypatched `renderGame`/engine failures (nothing charged,
    failure modal content, **engine listener cleanup**), poison-profile and
    poison-`activeProfile` isolation, corrupt-save backup key, save revision
    guard + `storage` event adoption, modal auto-pause (never auto-resume) +
    `inputBlocked`/`keyFromUI` guard consultation, review items outside the
    difficulty pool, sanitize caps (attempts/XP/spentXp/plays/highScore),
    visible language-lock feedback, save-banner re-translation, live game
    chrome localization, `NATIVE_WRAPPER` flag

## Pitfalls learned the hard way

- Re-extract `app.js` from `index.html` when debugging outside the harness
  (stale copies cause bogus failures); the harness extracts itself per run
- XP assertions must use **deltas** (earlier tests change balances)
- Use REAL module ids (`math-add`, `word-opposites`, …) — aggregates iterate
  `MODULES` and silently ignore fake ids
- `plays` is **per game**; Flappy hovers until first flap by design
- `pump()` resets timestamps so dt ≈ 16 ms/frame
- Single `process.exit` at the end — sections must not exit early
- Harness helpers switching `state.activeProfile` must reset it (`'tyler'`)
- The count of asserts must NOT depend on random quiz composition — collect
  loop results into booleans and assert once after the loop
- Only 'bank' modules have stable question identity (`q[0]` = EN text);
  review/spaced-repetition features must not run for gen/pairs modules
- Engine death timing is RNG-dependent — pump to worst-case budgets
  (e.g. `pump(5000)` for bot-bash), never to "typical" frame counts
- `fakeEl` has no `querySelector`/`focus` — guard DOM calls in app code
  (`if (el && el.focus)`) or the harness throws
