# Gearlings Academy — Security & Performance Review

_Date: 2026-11-26 · Scope: `index.html` (full app, ~130 KB inline JS/CSS/HTML, zero external resources)_

## Summary

| Area | Verdict |
|---|---|
| Security | **Hardened** — 1 live bug fixed, 5 weaknesses fixed, all verified by new regression tests |
| Performance | **Excellent** — 0.12 ms avg per screen render, 0.009 ms per game frame (measured) |
| Architecture | Sound — single-file, no dependencies, no network, delegated events, engines clean up after themselves |

---

## 🔒 Security findings

### Fixed in this review

1. **🔴 Visible garbage after `</html>` (live bug)** — a duplicated code fragment trailed the
   document end; browsers parse it into the page as literal text. **Fixed** (removed).
2. **🟠 Stored-data injection (XSS via localStorage)** — saved numbers (`stars`, `best`,
   `highScore`, `bonusXp` …) flowed unescaped into `innerHTML` (e.g. `statChip`), so a
   hand-edited or synced save could inject markup. **Fixed** with a deep `sanitizeState()`
   applied at boot: type coercion, range clamps, allow-lists against the real catalogs
   (modules/games/items), unknown keys dropped — plus `esc()` added at every state-derived
   display site and numeric aggregation hardened (`Number()` + clamps).
3. **🟠 `esc()` missed single quotes** — only `& < > "` were escaped. **Fixed** — all five
   dangerous characters covered (single-pass, also faster).
4. **🟠 Prototype-pitfall in id lookups** — `PROFILES['__proto__']` is truthy on plain
   objects, so crafted ids (`__proto__`) could pass existence checks and reach
   `Object.prototype` (crash / pollution paths) via `select-profile`, activeProfile,
   shop categories, and answer indexes. **Fixed** with `hasOwnProperty` guards,
   `Array.isArray` guards on shop categories, and answer-index bounds checks.
5. **🟡 `window.open` without `noopener`** — reverse-tabnabbing hygiene on the
   "Open in new tab" fullscreen fallback. **Fixed** (`noopener,noreferrer`).
6. **🟡 No Content-Security-Policy** — **Fixed** with a meta CSP:
   `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;
   connect-src 'none'; font-src data:; base-uri 'none'; form-action 'none'`
   (inline script/style allowed — the app is fully self-contained; all network loads,
   form posts and external resources are blocked, so even a hypothetical injected tag
   cannot exfiltrate or load anything).

### Verified as already safe

- No `eval`, `new Function`, `document.write`, `insertAdjacentHTML`, `fetch`, `XHR`,
  `WebSocket`, or string-based timers anywhere.
- Zero external resources (no CDN, fonts, analytics) — no supply-chain surface.
- All HTML built through string templates + `esc()`; quiz content and shop content come
  from code constants, not storage.
- Event handling is fully delegated (`data-action`), no inline handlers.
- Every catalog lookup guards missing ids (`buyItem`, `equipItem`, `startGame`,
  `startQuiz`, `moduleById`).
- `localStorage` failures (sandboxed frames) fall back to in-memory state.
- Audio is synthesized via WebAudio — no media files loaded.

### Residual risks (accepted / out of scope)

- **Client-side trust model**: XP, scores, and purchases live in the browser; anyone with
  DevTools can edit their own save for cheating purposes. Sanitization now bounds this to
  "their own numbers stay sane" — no markup, no crashes, no cross-profile effects. Real
  anti-cheat would need a server (not in scope for an offline kids' app).
- CSP is delivered via `<meta>` (cannot express `frame-ancestors`; enforced headers would
  require a real web server). Everything else is enforced.
- Self-XSS in the browser console is inherent to any client-side app.

---

## ⚡ Performance assessment

Measured in the automated test run (Node, mocked DOM):

| Metric | Measured | Budget | Verdict |
|---|---|---|---|
| Avg full-screen render (home/games/lab/progress, 800 renders) | **0.12 ms** | < 50 ms | ✅ |
| Game engine frame (1,000 frames simulated) | **0.009 ms** | < 25 ms | ✅ |

Why it's fast and stays fast:

- **Zero network**: everything is inline — no waterfall, works offline instantly.
- **Single event delegate** instead of per-button listeners.
- **Game engines are leak-free**: each `stop()` removes its `keydown`/pointer listeners and
  cancels its `requestAnimationFrame` loop (verified for all 6 engines).
- **State writes are cheap**: one small JSON `localStorage` write per user action
  (~2–6 KB). Not debounced on purpose — an immediate write cannot lose the last action
  if the tab closes suddenly.
- **Rendering is linear** in visible cards (≤ 15 module cards, ≤ 8 shop cards per
  category); no quadratic patterns found.
- Script payload ≈ 130 KB uncompressed — trivial to parse on any tablet.

Maintenance note (not a defect): keyboard-mapping code is duplicated across the engines
(block-drop, snake, pinball, bot-bash, meteor-dodge, flappy). Left as-is deliberately —
a shared helper would be tidier but a refactor carries more risk than the duplication costs.

---

## ✅ Verification

All changes covered by the automated harness (extracted from `index.html`, run under
Node with DOM/localStorage stubs): **every suite passes**, including the new ones:

1. **Evil-save neutralization** — a crafted save (HTML payloads in numbers, `__proto__`
   keys, bogus language/profile ids, out-of-range values, unknown module/item ids) is
   fully sanitized on load: clamped, filtered, coerced, no pollution.
2. **Escaping coverage** — `esc()` verified against `< > & " '`.
3. **DOM-emit check** — rendering the sanitized state produces zero markup from save data
   (`onerror`, `<img`, `<svg onload` never reach any screen's HTML).
4. **Bogus-id rejection** — shop buy/equip, profile select, quiz start, and game start all
   reject unknown ids without throwing, without prototype pollution, and without side
   effects.
5. **Performance bounds** — renders and game frames asserted well under budget.
6. **All pre-existing suites** — quizzes, badges, shop, wardrobe, test-bot removal,
   per-play pricing (50 XP), 6 game engines, replay fix, i18n EN/DE parity.
