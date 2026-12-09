# Gearlings Academy — Recommendation Checklist

_Analysis of `index.html` (156 KB single-file app) via code scan, the automated
test suites run this session, measured performance, and the security review
(`REVIEW.md`)._

> ✅ **Batch 1 + Batch 2 complete (2026-11-26)** — accessibility essentials,
> version label, game canvas fixes, harness rebuilt (1143 checks green), AND
> the learning-loop + polish batch: pause/resume in all games (⏸ / P / auto
> on tab hide), spaced repetition with a "Things to practice" recap, daily
> streak, anti-grinding XP (repeats give half), game-over plays/high-score
> lines, badge progress hints, haptics, PWA manifest + icon, "For parents"
> note, APP_VERSION + RELEASE.md + CHANGELOG.md, WCAG AA contrast asserts,
> and XP shown on profile cards. Everything below marked ✅ is done, verified,
> and covered by the automated test harness.

**Legend** — ✅ verified in place · 🔲 recommended · priority **P0** (before the
boys start) / **P1** (soon) / **P2** (when convenient) · effort **S** ≤30 min ·
**M** ≤ half day · **L** multi-session

---

## 1. 🔒 Security & Privacy

✅ CSP, HTML-escaping, save-data sanitization, prototype-pollution guards,
`noopener`, zero network/eval/dependencies — all verified (see `REVIEW.md`).
✅ **Independent audit (2026-12-09)**: 30 findings (5 high / 15 medium / 10
low) — ALL fixed and covered by regression tests (harness section 15, 1284
checks green). APK v1.2 rebuilt with the Android hardening (backup disabled,
WebView lockdown, navigation allowlist).

- [ ] **P1 · S** — Re-run the security + regression test suite as a **release
  gate** every time the app changes (ritual, not code)
- [ ] **P1 · S** — Release-sign the APK if it ever leaves the family
  (the debug build key is fine for personal sideloading only)
- [x] **P2 · S** — Add a tiny "For parents" note (one modal, EN/DE): progress
  is stored locally on the device, nothing is sent anywhere ✅ _done_
- [ ] **P2 · S** — Re-audit the CSP if external resources are ever added

## 2. ♿ Accessibility — the biggest gap

Code scan found only **4** `aria-`/`role`/`tabindex`/`alt` usages in the entire
file. ✅ Good news already: `:focus-visible` rings exist, `<html lang>` follows
the language toggle, and controls are real `<button>` elements.

- [x] **P0 · S** — `aria-label` on every icon-only button: ⛶, 🔊, game pad
  (◀ ▶ ↻ ⬇ 💥 🔨 🚀), 🎲 Randomize, nav arrows, EN/DE flags ✅ _done_
- [x] **P0 · S** — `aria-live="polite"` on quiz feedback and the game-over
  overlay (`role="status"`) ✅ _done_
- [x] **P1 · S** — `prefers-reduced-motion`: confetti disabled + animations
  collapsed for motion-sensitive users ✅ _done_
- [x] **P1 · S** — Spoken reason on unaffordable Play/Buy buttons
  (`aria-label` = "Need N more XP" on the disabled button) ✅ _done_
- [x] **P2 · S** — Keyboard shortcuts **1–4 / A–D** to answer quiz options,
  **Enter** to advance ✅ _done_
- [ ] **P2 · S** — Verify WCAG AA contrast for `--muted` text on panels
  (looks fine, worth a 2-minute checker pass)

## 3. 🖥️ UI & Visual Design

✅ Consistent design system (CSS variables), fully bilingual, 4 responsive
breakpoints (520–700 px), game canvas scales (`max-width:100%`).

- [x] **P1 · S** — App version ("v1.0") shown in the header ✅ _done_
- [ ] **P2 · M** — Landscape pass on tablets: verify game screens and the shop
  grid look right when the Fire is held sideways
- [x] **P2 · S** — PWA manifest + icons so "Add to Home Screen" gets a proper
  name/icon in the web route (Silk supports it) ✅ _done_
- [x] **P2 · M** — Optional "bigger text" toggle for young readers ✅ _done_
  (Aa header button, persists per device)

## 4. 📱 Touch & Tablet Experience

✅ Tap targets 76×64 px desktop / 62×56 mobile (≥44 px guideline),
`touch-action: manipulation` + `user-select: none` on controls, every game
playable by tap *and* keyboard.

- [x] **P1 · S** — `touch-action: none` on the game canvas during play ✅ _done_
- [x] **P2 · S** — Haptic blips (`navigator.vibrate`) on correct/wrong answers
  and game over — Fire tablets support it, kids love it ✅ _done_
- [ ] **P2 · M** — **Real-device smoke test** on the actual Fire tablets:
  touch latency, sound, save persistence, Silk quirks

## 5. 🎮 Playability & Game Feel

✅ Replay-after-game-over fixed, Flappy hovers until first flap, pinball
ball-search anti-stuck, Meteor storm hard cap, per-play XP economy (50 XP,
rewards ≤ 5 XP), live high score on the HUD.

- [x] **P1 · M** — **Pause/resume in games** — kids get interrupted constantly;
  today the only exit is quitting (and losing the run) ✅ _done_
  (⏸ button + P/Escape keys + auto-pause when the tab hides)
- [x] **P2 · S** — Nicer game-over context lines (plays · high score)
  instead of score alone ✅ _done_
- [ ] **P2 · S** — One tuning session with the boys: Bot Bash speed curve and
  Meteor storm intensity (all values are single constants)

## 6. 📚 Learning Design

✅ Per-profile difficulty ranges (8yo / 10yo), star thresholds, correct-answer
reveal after mistakes, bilingual question banks, 5-subject breadth (incl. Tech).

- [x] **P1 · M** — **Spaced repetition**: questions answered wrong reappear in
  later quizzes (biggest proven learning boost for little effort) ✅ _done_
  (review list capped at 8 per module; identity survives language switches)
- [x] **P2 · S** — Anti-grinding XP: repeat attempts of the same module give
  reduced XP (first attempt full) — keeps the arcade economy honest
  ✅ _done_ (0.5× on repeats; per-play game pricing untouched as requested)
- [x] **P2 · S** — "Things to practice" recap at quiz end listing missed items ✅ _done_
- [x] **P2 · L** — Grow question banks from 6 → 12+ per module (replays stay
  fresh; the Tech modules proved the pattern is easy to extend) ✅ _done_
  (all 10 banks at 12 questions, balanced 4/4/4 difficulty; word-pair
  modules grown 14 → 20 pairs)
- [ ] **P2 · M** — Reading-level pass on all EN/DE text for the 8-year-old

## 7. 🏆 Motivation & Retention

✅ 9 badges, star ratings, XP shop with legendary badge-locked items,
randomizer, confetti, personal records.

- [x] **P1 · M** — **Daily streak** ("1 quiz a day") with a small flame counter
  on the home screen — the cheapest proven engagement lever ✅ _done_
- [x] **P2 · M** — Sibling scorecard on home (Tyler vs Luke stars/XP — local
  only, friendly rivalry) ✅ _done_ (crown for the star leader)
- [x] **P2 · S** — Badge progress hints ("⭐ 8/10 — almost there!") ✅ _done_
- [ ] **P2 · M** — Limited/seasonal legendary items for long-term goals

## 8. ⚙️ Engineering & Maintenance

✅ Zero dependencies, single file, security review complete, performance
measured (0.12 ms/render, 0.009 ms/game frame).

- [x] **P0 · M** — **Rebuild the automated test harness into `tests/`** ✅ _done_
  — `tests/harness.js` rebuilt with full coverage (1143 checks green),
  self-contained (extracts the app from `index.html` itself), run with
  `node tests/harness.js`. Coverage: render smoke, quiz flow + badges, shop
  economy, module integrity (bank/gen/pairs), 6 game engines, replay
  regression, test-bot removal, security suite, perf bounds, and the new
  accessibility checks.
- [x] **P1 · S** — Write the release ritual down (1 page): tests → update
  `android/app/src/main/assets/index.html` → rebuild APK → device smoke test
  ✅ _done_ (`RELEASE.md`)
- [x] **P2 · S** — `APP_VERSION` constant + short changelog file ✅ _done_
  (`CHANGELOG.md`, version shown in the header)

## 9. 🔥 Fire Tablet Deployment

✅ `FIRE-TABLET.md` (both routes), complete Android wrapper project + zip,
APK has no internet permission at all. **2026-12-09: renamed to Gearlings
Academy** (app-store collisions), and the APK is **prebuilt and ready to
install** (`gearlings-academy-v1.1-debug.apk`, package
`com.gearlingsacademy.app`, verified zero permissions) — Route B now only
needs the on-device install steps.

- [ ] **P1 · M** — Execute Route A end-to-end on the real tablets (host →
  whitelist → play as Tyler and Luke)
- [ ] **P1 · S** — Route B install on the real tablets (sideload the prebuilt
  APK → share into Amazon Kids)
- [ ] **P2 · S** — Set Amazon Kids time limits so arcade time stays bounded
- [ ] **P2 · S** — Pin the app to the Kids home screen

---

## 🏁 Top 10 quick wins

| # | Item | § | Priority | Effort |
|---|---|---|---|---|
| 1 | `aria-label` on icon-only buttons | 2 | P0 | S |
| 2 | `aria-live` on quiz feedback & game over | 2 | P0 | S |
| 3 | Rebuild test harness into `tests/` | 8 | P0 | M |
| 4 | `prefers-reduced-motion` support | 2 | P1 | S |
| 5 | `aria-disabled` on unaffordable buttons | 2 | P1 | S |
| 6 | `touch-action: none` on game canvas | 4 | P1 | S |
| 7 | App version label | 3 | P1 | S |
| 8 | Spaced repetition for missed questions | 6 | P1 | M |
| 9 | Pause/resume in games | 5 | P1 | M |
| 10 | Daily streak + Fire tablet smoke test | 7/4 | P1 | M |

Batch 1 ✅ done (see banner). Remaining quick wins: #8 spaced repetition,
#9 pause/resume, #10 Fire tablet smoke test + daily streak. Say go! 🚀
