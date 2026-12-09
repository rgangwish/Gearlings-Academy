# Audit Brief — Gearlings Academy v1.2.1 (RE-REVIEW)

You are re-auditing **Gearlings Academy**, a bilingual (EN/DE) learning app for
two boys aged 8 and 10 (Amazon Fire tablets, Silk browser or sideloaded
Android WebView app, 100% offline by design).

This is **v1.2.1**, the build after your re-audit of v1.2 (CONDITIONAL PASS:
20 VERIFIED / 10 PARTIAL / 0 NOT FIXED, plus 13 new findings `GA-31`…`GA-43`).

## What changed in v1.2.1

- All 10 PARTIAL findings completed (GA-03, 05, 07, 13, 16, 17, 19, 20, 24, 29)
- All 13 new findings fixed (GA-31…GA-43), P0 first: GA-03/32 save
  preservation, GA-05/31 PIN lifecycle, GA-33 multi-tab, GA-13/38
  exception-safe game start
- **Behavioral tests added** as you demanded: `tests/harness.js` section 16
  drives the real functions (PIN flows, monkeypatched render/engine failures,
  listener-cleanup registries, poison profiles, corrupt-save backup keys,
  revision guard + storage events, modal auto-pause, input guards, review
  items outside the difficulty pool). Harness is now **1387 checks**, green on
  4 consecutive runs. `docs/CHANGELOG.md` v1.2.1 maps every GA-ID to its fix.

## Your job, in priority order

1. **Verify each remediation.** For every GA-ID in `docs/CHANGELOG.md`
   v1.2 + v1.2.1, confirm the fix is real and complete — or report it as
   `VERIFIED` / `PARTIAL` / `NOT FIXED` with evidence. Re-run your behavioral
   probes from the last round against the new code.

## Your job, in priority order

1. **Verify each remediation.** For every GA-ID in `docs/CHANGELOG.md` v1.2,
   confirm the fix is real and complete — or report it as
   `VERIFIED` / `PARTIAL` / `NOT FIXED` with evidence.
2. **Hunt for regressions the fixes may have introduced.** Scrutinize in
   particular:
   - the parent-PIN lifecycle (enroll/change/restore/reset flows, challenge
     math, lockout/recovery paths, PIN storage format)
   - the full-reset semantics (`resetActiveProfile`) — anything left behind?
   - the save-failure banner (`save()` return path, banner lifecycle,
     re-translation) and the corrupt-save `-corrupt` backup key
   - engine input guards (`inputBlocked()` + `keyFromUI(e)` in every handler)
     — do they ever block LEGITIMATE input? any handler missed? any orphaned
     listeners after failed starts?
   - the `startGame` charge-after-start transaction — double-spend or
     never-charged paths, incl. render/engine monkeypatch failures
   - the save revision guard (`state.rev`, `storage` events) — can a
     legitimate tab ever lose progress to it?
   - the CSP change (`manifest-src 'self'`, `img-src data: 'self'`) — any
     newly permitted attack surface?
   - the WebView navigation allowlist + file-access lockdown — can the
     bundled page still load on real devices? any breakable path?
   - streak local-date logic (`localDayStr`, `streakEffective`) — DST and
     timezone edge cases
   - review-queue FIFO/validation — can legitimate mistakes still get stuck?
   - `numClamp` type restrictions — any caller relying on the old coercion?
   - the modal focus trap — can keyboard users get stuck?
3. **Look for anything new** the previous audit did not cover.

Deliver: (a) a verification table GA-01…GA-30 with status + evidence,
(b) a prioritized findings table for NEW issues only (severity, location,
impact, fix), (c) an overall release verdict.

## What is in this package

| Path | What it is |
|---|---|
| `index.html` | The ENTIRE app: HTML + CSS + JS in one file (~185 KB, zero external resources) |
| `manifest.webmanifest`, `icon.svg` | PWA manifest + icon |
| `tests/harness.js` | Automated harness — **1284 deterministic checks** incl. section 15 "audit regressions" (one suite per high finding + key mediums). Run: `node tests/harness.js` |
| `tests/README.md` | Harness spec + pitfalls |
| `android/` | WebView wrapper (`com.gearlingsacademy.app`), hardened per GA-04/15/16, incl. Gradle wrapper |
| `docs/CHANGELOG.md` | v1.2 entry maps every GA-ID → fix (your checklist for part 1) |
| `docs/REVIEW.md`, `docs/CHECKLIST.md`, `docs/FIRE-TABLET.md`, `docs/RELEASE.md` | Prior review, feature checklist, deployment guide, release ritual |

## Architecture snapshot (unchanged since v1.1)

- Single-page app, one `<script>` block, no dependencies, no network calls.
- State: `localStorage` key `robobrain-academy-v1` (legacy name kept so
  existing saves survive the product rename). Top level:
  `{ language, sound, bigText, parentPin, activeProfile, profiles: { tyler,
  luke } }`; per-profile `modules` records, `review` (bank-only, FIFO cap 8),
  `streak` (local calendar days), `bonusXp`, `spentXp`, `wardrobe`.
- Economy: quizzes earn XP (first attempt full, repeats 0.5×), games cost a
  flat 50 XP per play (refunded if the engine fails to start), shop spends XP.
- Games: 6 canvas engines, shared contract, `gamePaused` gate in every input
  path, standardized `if (!over && !stopped)` frame scheduling.
- Quiz: `bank` (12 bilingual questions, stable identity `q[0]`), `gen`, `pairs`
  modules; `sanitizeState` validates review entries against the bank catalog.

## How to verify claims

```bash
node tests/harness.js    # ALL SMOKE TESTS PASSED ✅ (1284 checks)
```

The harness executes the real app code from `index.html` against DOM/canvas/
AudioContext/localStorage stubs. Section 15 reproduces the original audit's
probes (reset+XP debt, pause input, storage failure, hostile values, etc.).

## Known issues & accepted risks (do NOT re-report)

- Client-side state is tamperable by a determined local attacker (family app,
  no server).
- CSP is a `<meta>` tag (no HTTP headers available in this deployment).
- The APK is debug-signed (fine for family sideload; release-signing is
  tracked in CHECKLIST.md).
- `zoom` CSS backs the bigger-text toggle (Chromium/Fire OK; device check
  pending).
- Game difficulty constants not yet tuned with real players; question banks
  intentionally at 12/module.
- Storage key `robobrain-academy-v1` is a deliberate legacy name (progress
  continuity across the rename).
- Nothing has been verified on physical Fire tablets yet (no device access in
  the build environment); on-device checks are listed in FIRE-TABLET.md.
- The mock harness cannot prove real event-listener cleanup or real browser
  CSP behavior (noted in the previous audit's limitations).
