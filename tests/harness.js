/* ============================================================
   Gearlings Academy — automated test harness
   Run: node tests/harness.js   (from the gearlings-academy folder,
   or anywhere — it locates ../index.html relative to itself)
   Rebuilds coverage documented in tests/README.md.
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

/* ---------- extract the inline app script from index.html ---------- */
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
if (!m) { console.log('FAIL: no <script> block found in index.html'); process.exit(1); }
const appSrc = m[1];

/* ---------- minimal DOM/browser stubs ---------- */
const fakeEl = () => ({
  innerHTML: '', textContent: '', title: '', className: '', value: '',
  style: {}, dataset: {},
  classList: {
    _c: new Set(),
    toggle(c, force) {
      if (force === undefined) { this._c.has(c) ? this._c.delete(c) : this._c.add(c); }
      else if (force) this._c.add(c); else this._c.delete(c);
    },
    add(c) { this._c.add(c); },
    remove(c) { this._c.delete(c); },
    contains(c) { return this._c.has(c); },
  },
  appendChild() {}, setAttribute() {}, removeAttribute() {}, remove() {},
  addEventListener() {}, removeEventListener() {},
  focus() { if (global.document) global.document.activeElement = this; }, blur() {},
  querySelector: () => null, querySelectorAll: () => [], getAttribute: () => null,
  click: () => {},
});
const els = {};
function fakeCanvas() {
  const noop = () => {};
  const ctx = {
    fillStyle: '', strokeStyle: '', lineWidth: 1,
    fillRect: noop, clearRect: noop, beginPath: noop, moveTo: noop, lineTo: noop,
    quadraticCurveTo: noop, closePath: noop, fill: noop, stroke: noop, arc: noop,
    save: noop, restore: noop, translate: noop, rotate: noop,
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
  };
  return {
    width: 0, height: 0, getContext: () => ctx,
    addEventListener: noop, removeEventListener: noop,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 360, height: 480 }),
  };
}
function makeEventTarget(base) {
  const reg = [];
  base.addEventListener = (ev, fn) => { reg.push({ ev, fn, removed: false }); };
  base.removeEventListener = (ev, fn) => {
    for (const r of reg) if (r.ev === ev && r.fn === fn) r.removed = true;
  };
  base.__dispatch = (ev, evt) => {
    let called = 0;
    for (const r of reg) {
      if (r.ev === ev && !r.removed) {
        try { r.fn(evt || { type: ev }); called++; } catch (e) { /* handler error isolated */ }
      }
    }
    return called;
  };
  base.__listenerCount = (ev) => reg.filter(r => r.ev === ev && !r.removed).length;
  return base;
}
global.document = makeEventTarget({
  documentElement: { lang: 'en' },
  body: fakeEl(),
  hidden: false,
  activeElement: null,
  getElementById: (id) => id === 'gameCanvas'
    ? (els[id] || (els[id] = fakeCanvas()))
    : (els[id] || (els[id] = fakeEl())),
  querySelectorAll: () => [],
  createElement: () => fakeEl(),
});
global.window = makeEventTarget({
  scrollTo: () => {}, open: () => {},
  location: { hash: '', href: 'http://localhost/' },
});
function dispatchWindow(ev, evt) { return global.window.__dispatch(ev, evt); }
function dispatchDoc(ev, evt) { return global.document.__dispatch(ev, evt); }
function windowListenerCount(ev) { return global.window.__listenerCount(ev); }
const rafQ = []; let rafId = 0;
global.requestAnimationFrame = (fn) => { rafQ.push({ id: ++rafId, fn }); return rafId; };
global.cancelAnimationFrame = (id) => { const e = rafQ.find(x => x.id === id); if (e) e.fn = null; };
function pump(n) {
  let ts = 10000;
  for (let i = 0; i < n; i++) {
    ts += 16;
    const batch = rafQ.splice(0, rafQ.length);
    for (const e of batch) if (e.fn) e.fn(ts);
    if (!rafQ.length) break;
  }
}
const store = {};
global.localStorage = {
  getItem: (k) => store[k] ?? null,
  setItem: (k, v) => { store[k] = v; },
  removeItem: (k) => { delete store[k]; },
};
global.AudioContext = undefined;

/* ---------- run the app ---------- */
vm.runInThisContext(appSrc, { filename: 'app.js' });

/* ---------- assert helpers ---------- */
let failures = 0, checks = 0;
function assert(cond, msg) {
  checks++;
  if (!cond) { failures++; console.log('FAIL:', msg); }
}
function grantXp(pid, amount) {
  const p = state.profiles[pid];
  const id = MODULES[0].id;
  const rec = p.modules[id] || (p.modules[id] = { completed: true, stars: 3, best: 5, attempts: 1, xp: 0, lastPlayed: '2026-01-01T00:00:00Z' });
  rec.xp = (Number(rec.xp) || 0) + amount;
}

/* ============================================================
   1. Render smoke — both profiles × both languages × every screen
   ============================================================ */
for (const prof of ['tyler', 'luke']) {
  state.activeProfile = prof;
  for (const lang of ['en', 'de']) {
    state.language = lang;
    render();
    const grid = document.getElementById('profileGrid').innerHTML;
    assert(grid.indexOf('tyler') !== -1 && grid.indexOf('luke') !== -1, 'profile grid renders both profiles (' + prof + '/' + lang + ')');
    renderHome();
    assert(document.getElementById('moduleGrid').innerHTML.length > 500, 'home module grid renders (' + prof + '/' + lang + ')');
    assert(document.getElementById('statsRow').innerHTML.indexOf('stat-chip') !== -1, 'stats row renders');
    renderGames();
    assert(document.getElementById('gamesBody').innerHTML.indexOf('start-game') !== -1, 'games screen renders (' + prof + '/' + lang + ')');
    renderLab();
    assert(document.getElementById('labBody').innerHTML.length > 500, 'lab body non-empty');
    renderProgress();
    assert(document.getElementById('progressBody').innerHTML.indexOf('badge') !== -1, 'progress renders badges');
  }
}
state.activeProfile = 'tyler'; state.language = 'en';

/* i18n parity */
for (const key of Object.keys(I18N.en)) assert(key in I18N.de, 'missing DE translation: ' + key);
for (const key of Object.keys(I18N.de)) assert(key in I18N.en, 'missing EN translation: ' + key);

/* ============================================================
   2. Quiz flow — scoring, stars, records, XP, badges
   ============================================================ */
function runQuiz(moduleId, correctCount, pid, lang) {
  state.activeProfile = pid; state.language = lang;
  const balBefore = xpBalance(pid);
  startQuiz(moduleId);
  assert(quiz && quiz.questions.length === 5, 'quiz has 5 questions: ' + moduleId);
  for (let i = 0; i < 5; i++) {
    const q = quiz.questions[quiz.idx];
    assert(q && q.options.length === 4 && new Set(q.options).size === 4, 'question ' + i + ' well-formed: ' + moduleId);
    let choice;
    if (i < correctCount) choice = q.correct;
    else choice = (q.correct + 1) % q.options.length;
    answerQuestion(choice);
    nextQuestion();
  }
  const rec = state.profiles[pid].modules[moduleId];
  assert(rec && rec.attempts >= 1, 'record created: ' + moduleId);
  assert(rec.stars >= 0 && rec.stars <= 3, 'stars in range: ' + moduleId);
  assert(rec.best >= 0 && rec.best <= 5, 'best in range: ' + moduleId);
  return { rec, earned: xpBalance(pid) - balBefore };
}

const mathId = MODULES.filter(m => m.subject === 'math')[0].id;
const wordsId = MODULES.filter(m => m.subject === 'words')[0].id;

let r = runQuiz(mathId, 5, 'tyler', 'en');
assert(r.rec.stars === 3, '5/5 correct gives 3 stars');
assert(r.rec.best === 5, '5/5 correct gives best=5');
assert(r.earned > 0, 'quiz earns XP (got ' + r.earned + ')');
assert(lastResult && lastResult.stars === 3, 'lastResult recorded');

r = runQuiz(wordsId, 3, 'tyler', 'de');
assert(r.rec.stars === 2, '3/5 correct gives 2 stars');
r = runQuiz(mathId, 2, 'luke', 'de');
assert(r.rec.stars === 1, '2/5 correct gives 1 star');

/* badges */
const savedMods = JSON.parse(JSON.stringify(state.profiles.tyler.modules));
const badgeById = (id) => BADGES.find(b => b.id === id);
assert(badgeById('first').test(state.profiles.tyler.modules), 'first badge unlocks after a completion');
const fake = {};
for (const m of MODULES.filter(m => m.subject === 'math')) fake[m.id] = { completed: true, stars: 3, best: 5, attempts: 1, xp: 10 };
assert(badgeById('math').test(fake), 'math badge unlocks with all math modules');
assert(!badgeById('champ').test(fake), 'champ badge needs everything');
const all = {};
for (const m of MODULES) all[m.id] = { completed: true, stars: 3, best: 5, attempts: 1, xp: 10 };
assert(badgeById('champ').test(all), 'champ badge unlocks with all modules');
assert(badgeById('stars10').test(all), 'stars10 badge unlocks with enough stars');
assert(badgeById('perfect').test(all), 'perfect badge unlocks with a 3-star module');
assert(BADGES.length === 9, 'nine badges defined');

/* ============================================================
   3. Shop economy — XP deltas only (earlier tests earned XP!)
   ============================================================ */
state.activeProfile = 'tyler'; state.language = 'en';
grantXp('tyler', 2000);
const balShop = xpBalance('tyler');
const cat = 'paint';
const item = SHOP_ITEMS[cat].filter(i => i.price > 0 && ensureWardrobe('tyler').owned[cat].indexOf(i.id) === -1).sort((a, b) => a.price - b.price)[0];
assert(!!item, 'shop has a purchasable item');
buyItem(cat, item.id);
assert(xpBalance('tyler') === balShop - item.price, 'buyItem deducts price exactly');
assert(ensureWardrobe('tyler').owned[cat].indexOf(item.id) !== -1, 'item added to wardrobe');
assert(ensureWardrobe('tyler').equipped[cat] === item.id, 'new item auto-equipped');
const bal2 = xpBalance('tyler');
buyItem(cat, item.id);
assert(xpBalance('tyler') === bal2, 're-buying owned item costs nothing');
equipItem(cat, 'classic');
assert(ensureWardrobe('tyler').equipped[cat] === 'classic', 'equip switches look');
randomizeLook();
const look = lookFor('tyler');
assert(!!look.avatar && !!look.paint, 'randomize produces a valid look');
assert(robotSVG(look, 80).indexOf('<svg') === 0, 'robotSVG returns svg markup');

/* legendary badge-lock */
let leg = null, legCat = null;
for (const c of ['avatar', 'hat', 'accessory', 'paint']) {
  const f = SHOP_ITEMS[c].find(i => i.requiresBadge);
  if (f) { leg = f; legCat = c; break; }
}
if (leg) {
  const spent0 = state.profiles.tyler.spentXp || 0;
  state.profiles.tyler.modules = {};
  buyItem(legCat, leg.id);
  assert((state.profiles.tyler.spentXp || 0) === spent0, 'badge-locked item refuses purchase without badge');
  assert(ensureWardrobe('tyler').owned[legCat].indexOf(leg.id) === -1, 'badge-locked item not added to wardrobe');
  state.profiles.tyler.modules = savedMods;
}

/* ============================================================
   4. Tech modules (and general module integrity)
   ============================================================ */
assert(MODULES.length === 15, 'fifteen modules total');
assert(SUBJECTS.length === 5, 'five subjects');
const techMods = ['tech-computers', 'tech-coding', 'tech-ai'].map(id => moduleById(id));
assert(techMods.every(Boolean) && techMods.every(x => x.subject === 'tech'), 'three tech modules in tech subject');
for (const mod of MODULES) {
  assert(mod.name.en && mod.name.de && mod.desc.en && mod.desc.de, 'module bilingual: ' + mod.id);
  if (mod.type === 'bank') {
    assert(mod.questions.length === 12, 'twelve questions per bank module: ' + mod.id);
    const bankDiffs = mod.questions.map(q => q[5]).sort().join(',');
    assert(bankDiffs === '1,1,1,1,2,2,2,2,3,3,3,3', 'difficulty spread 4/4/4: ' + mod.id + ' got ' + bankDiffs);
    assert(new Set(mod.questions.map(q => q[0])).size === mod.questions.length, 'unique question texts: ' + mod.id);
    for (const q of mod.questions) {
      assert(q[2].length === 4 && new Set(q[2]).size === 4, 'unique EN options: ' + mod.id);
      assert(q[3].length === 4 && new Set(q[3]).size === 4, 'unique DE options: ' + mod.id);
      assert(q[0].length > 5 && q[1].length > 5, 'question text both languages: ' + mod.id);
      assert(q[4] >= 0 && q[4] <= 3, 'valid correct index: ' + mod.id);
    }
  } else if (mod.type === 'gen') {
    assert(['add', 'mul', 'logic'].indexOf(mod.gen) !== -1, 'known generator: ' + mod.id);
  } else if (mod.type === 'pairs') {
    assert(Array.isArray(mod.pairs) && mod.pairs.length >= 14, 'fourteen or more word pairs: ' + mod.id);
    for (const p of mod.pairs) {
      assert(p.length === 3 && typeof p[0] === 'string' && typeof p[1] === 'string' && p[2] >= 1 && p[2] <= 3,
        'pair [en, de, difficulty] shape: ' + mod.id);
    }
  } else {
    assert(false, 'unknown module type: ' + mod.type + ' (' + mod.id + ')');
  }
}
for (const mod of techMods) {
  const diffs = mod.questions.map(q => q[5]).sort().join(',');
  assert(diffs === '1,1,1,1,2,2,2,2,3,3,3,3', 'tech difficulty spread 4/4/4: ' + mod.id + ' got ' + diffs);
}
assert(badgeById('tech').test(all), 'tech badge unlocks with tech modules done');

/* ============================================================
   5. Games — per-play pricing + engine sessions
   ============================================================ */
grantXp('tyler', 10000);
assert(GAMES.length === 6, 'six games in the arcade');
assert(GAMES.every(g => g.cost === 50), 'all games cost 50 XP per play');

for (const g of GAMES) {
  assert(g.name.en && g.name.de && g.desc.en && g.desc.de && g.hint.en && g.hint.de, 'game bilingual: ' + g.id);
  assert(typeof ENGINES[g.id] === 'function', 'engine registered: ' + g.id);
  const bal0 = xpBalance('tyler');
  assert(startGame(g.id) === true, g.id + ' starts when affordable');
  assert(xpBalance('tyler') === bal0 - 50, g.id + ' deducts 50 XP per play');
  stopGame();
  assert(gameXp(g.id, 999999) <= 5 && gameXp(g.id, 999999) < g.cost, g.id + ' reward tiny and below cost');
  assert(gameXp(g.id, 0) === 0, g.id + ' no reward without score');
}
/* broke players are blocked */
state.activeProfile = 'luke';
state.profiles.luke.modules = {};
state.profiles.luke.bonusXp = 0;
state.profiles.luke.spentXp = 0;
const lukeBal = xpBalance('luke');
assert(lukeBal < 50, 'luke is broke');
assert(startGame('circuit-snake') === false, 'broke player cannot start a game');
assert(xpBalance('luke') === lukeBal, 'broke player loses nothing');
state.activeProfile = 'tyler';

function playGame(gid, frames, inputFn) {
  assert(startGame(gid) === true, gid + ': engine starts');
  assert(currentGameApi !== null, gid + ': engine started');
  for (let i = 0; i < frames && currentGameApi; i++) {
    if (inputFn) inputFn(i);
    pump(1);
    if (document.getElementById('gameOverlay').innerHTML) break;
  }
  stopGame();
  return gameRecord(gid);
}

document.getElementById('gameOverlay').innerHTML = '';
let rec = playGame('flappy-bot', 400, (i) => { if (currentGameApi && i < 5) currentGameApi.input('flap'); });
assert((rec.plays || 0) >= 1, 'flappy game over recorded, plays=' + rec.plays);

document.getElementById('gameOverlay').innerHTML = '';
rec = playGame('circuit-snake', 600, (i) => {
  const api = currentGameApi; if (!api) return;
  if (i % 21 === 5) api.input('up');
  if (i % 21 === 12) api.input('right');
  if (i % 21 === 19) api.input('down');
  if (i % 42 === 30) api.input('left');
});
assert((rec.plays || 0) >= 1, 'snake game over recorded, plays=' + rec.plays);

document.getElementById('gameOverlay').innerHTML = '';
rec = playGame('block-drop', 2500, (i) => {
  const api = currentGameApi; if (!api) return;
  if (i % 7 === 0) api.input('left');
  if (i % 7 === 3) api.input('right');
  if (i % 5 === 0) api.input('rotate');
  if (i % 11 === 0) api.input('down');
  if (i % 23 === 0) api.input('drop');
});
assert((rec.plays || 0) >= 1, 'block-drop game over recorded, plays=' + rec.plays);

document.getElementById('gameOverlay').innerHTML = '';
rec = playGame('pinball', 5200, (i) => {
  const api = currentGameApi; if (!api) return;
  if (i % 9 === 2) api.input('left');
  if (i % 9 === 6) api.input('right');
  if (i % 31 === 0) api.input('drop');
});
assert((rec.plays || 0) >= 1, 'pinball finished after 3 balls, plays=' + rec.plays);

document.getElementById('gameOverlay').innerHTML = '';
rec = playGame('bot-bash', 900);
assert((rec.plays || 0) >= 1, 'bot-bash finished after 3 misses, plays=' + rec.plays);

document.getElementById('gameOverlay').innerHTML = '';
rec = playGame('meteor-dodge', 2800, (i) => {
  const api = currentGameApi; if (!api) return;
  if (i % 4 === 0) api.input('left');
  if (i % 4 === 2) api.input('right');
});
assert((rec.plays || 0) >= 1, 'meteor-dodge finished, plays=' + rec.plays);

/* ============================================================
   6. Regression — replay after game over must restart cleanly
   ============================================================ */
function replayTest(gid, frames, inputFn) {
  document.getElementById('gameOverlay').innerHTML = '';
  const first = playGame(gid, frames, inputFn);
  assert((first.plays || 0) >= 1, gid + ': first run recorded');
  assert(document.getElementById('gameOverlay').innerHTML.length > 0, gid + ': game over overlay shown');
  for (let round = 2; round <= 3; round++) {
    assert(startGame(gid) === true, gid + ': replay ' + round + ' started');
    assert(currentGameApi !== null, gid + ': replay ' + round + ' engine running');
    assert(document.getElementById('gameOverlay').innerHTML === '', gid + ': replay ' + round + ' overlay cleared');
    for (let i = 0; i < frames && currentGameApi; i++) {
      if (inputFn) inputFn(i);
      pump(1);
      if (document.getElementById('gameOverlay').innerHTML) break;
    }
    stopGame();
    assert((gameRecord(gid).plays || 0) >= round, gid + ': replay ' + round + ' recorded');
  }
}
replayTest('flappy-bot', 400, (i) => { if (currentGameApi && i < 5) currentGameApi.input('flap'); });
replayTest('circuit-snake', 600, (i) => { if (currentGameApi && i % 21 === 5) currentGameApi.input('right'); });
replayTest('block-drop', 2500, (i) => { if (currentGameApi && i % 23 === 0) currentGameApi.input('drop'); });

/* ============================================================
   7. Test-bot removal
   ============================================================ */
assert(!PROFILES.test, 'test bot profile removed');
assert(Object.keys(PROFILES).join(',') === 'tyler,luke', 'only tyler and luke remain');
assert(fmtXp('tyler') === String(xpBalance('tyler')), 'xp displays normally');
store[STORAGE_KEY] = JSON.stringify({ language: 'de', sound: false, activeProfile: 'tyler', profiles: { tyler: { modules: {} }, luke: { modules: {} }, test: { modules: {}, spentXp: 123 } } });
const mig = loadState();
assert(!mig.profiles.test, 'migration drops old test profile');
assert(mig.language === 'de' && mig.sound === false, 'migration keeps other settings');

/* ============================================================
   8. Security hardening
   ============================================================ */
const evilRaw = '{"language":"<img src=x>","sound":"false","activeProfile":"__proto__","profiles":{"<script>":{},"tyler":{"modules":{"' + MODULES[0].id + '":{"completed":true,"stars":"<img src=x onerror=alert(1)>","best":"99999","attempts":-5,"xp":"1e9","lastPlayed":"<svg onload=alert(2)>"},"__proto__":{"completed":true,"stars":3},"not-a-module":{"completed":true,"stars":3}},"bonusXp":"Infinity","spentXp":-100,"games":{"circuit-snake":{"highScore":"<b>1</b>","plays":"many"},"__proto__":{"highScore":5}},"wardrobe":{"owned":{"hat":["crown","<img>","__proto__"],"avatar":["rocket"],"accessory":[],"paint":[]},"equipped":{"hat":"<img>","avatar":"rocket","accessory":"none","paint":"lava"}}},"luke":"garbage"},"extraJunk":{"x":1}}';
store[STORAGE_KEY] = evilRaw;
const clean = sanitizeState(loadState());
assert(clean.language === 'en', 'evil language rejected');
assert(clean.sound === true, 'evil sound coerced');
assert(clean.activeProfile === null || Object.prototype.hasOwnProperty.call(PROFILES, clean.activeProfile), 'evil activeProfile rejected');
const evilRec = clean.profiles.tyler.modules[MODULES[0].id];
assert(evilRec.stars === 0, 'evil stars coerced to 0');
assert(evilRec.best === 5, 'huge best clamped');
assert(evilRec.attempts === 0, 'negative attempts clamped');
assert(evilRec.xp === 0, 'GA-41: exponent-string xp rejected to 0');
assert(numClamp(1e9, 0, 1000000, 0) === 1000000, 'huge xp clamped');
assert(evilRec.lastPlayed.indexOf('<') === -1, 'lastPlayed markup stripped');
assert(!Object.prototype.hasOwnProperty.call(clean.profiles.tyler.modules, '__proto__') && !Object.prototype.hasOwnProperty.call(clean.profiles.tyler.modules, 'not-a-module'), 'unknown module keys dropped');
assert(Object.getPrototypeOf(clean.profiles.tyler.modules) === Object.prototype, 'no prototype pollution');
assert(clean.profiles.tyler.games['circuit-snake'].highScore === 0, 'evil highScore coerced');
assert(!Object.prototype.hasOwnProperty.call(clean.profiles.tyler.games, '__proto__'), 'unknown game keys dropped');
assert(clean.profiles.tyler.wardrobe.owned.hat.indexOf('<img>') === -1, 'evil wardrobe ids filtered');
assert(clean.profiles.tyler.wardrobe.equipped.hat === 'antenna', 'evil equipped hat rejected');
assert(clean.profiles.tyler.bonusXp === 0 && clean.profiles.tyler.spentXp === 0, 'xp fields coerced');
assert(typeof clean.profiles.luke.modules === 'object', 'luke profile rebuilt from garbage');

const evilStr = '<img src=\'x\' onerror="&">';
assert(esc(evilStr) === '&lt;img src=&#39;x&#39; onerror=&quot;&amp;&quot;&gt;', 'esc covers < > & " single-quote');

state = clean;
state.activeProfile = 'tyler';
render(); renderGames(); renderLab(); renderProgress(); renderHome();
const dumps = ['profileGrid', 'statsRow', 'gamesBody', 'gameBody', 'progressBody', 'labBody', 'moduleGrid'].map(id => document.getElementById(id).innerHTML).join('');
assert(dumps.indexOf('onerror') === -1 && dumps.indexOf('<img') === -1 && dumps.indexOf('<svg onload') === -1, 'no markup from crafted state reaches the DOM');

const protoBefore = Object.prototype.wardrobe;
buyItem('__proto__', 'x');
buyItem('hat', 'nonsense');
equipItem('__proto__', 'x');
equipItem('hat', '<img>');
assert(Object.prototype.wardrobe === protoBefore, 'no prototype pollution via shop actions');
assert(startGame('nope') === false, 'unknown game id rejected');
startQuiz('nope');

/* ============================================================
   9. Performance bounds
   ============================================================ */
state = sanitizeState({});
state.activeProfile = 'tyler';
grantXp('tyler', 1000);
const perfT0 = Date.now();
for (let i = 0; i < 200; i++) { renderHome(); renderGames(); renderLab(); renderProgress(); }
const perfRender = (Date.now() - perfT0) / 800;
const perfT1 = Date.now();
assert(startGame('meteor-dodge') === true, 'perf run: game starts');
pump(1000);
stopGame();
const perfFrame = (Date.now() - perfT1) / 1000;
console.log('PERF: avg screen render = ' + perfRender.toFixed(2) + ' ms, engine frame = ' + perfFrame.toFixed(3) + ' ms');
assert(perfRender < 50, 'renders under 50 ms (got ' + perfRender.toFixed(2) + ')');
assert(perfFrame < 25, 'engine frames under 25 ms (got ' + perfFrame.toFixed(3) + ')');

/* ============================================================
   10. Accessibility (a11y)
   ============================================================ */
assert(html.indexOf('prefers-reduced-motion') !== -1, 'reduced-motion media query present');
assert(html.indexOf('app-version') !== -1, 'version label present');
assert(html.indexOf('touch-action:none') !== -1, 'game canvas blocks touch scrolling');
assert(/id="fsBtn"[^>]*aria-label/.test(html) && /id="soundBtn"[^>]*aria-label/.test(html), 'header icon buttons have aria-labels');
for (const gid of ['pinball', 'bot-bash', 'block-drop', 'meteor-dodge', 'flappy-bot', 'circuit-snake']) {
  assert(gameControls(gid).indexOf('aria-label') !== -1, 'game controls labeled: ' + gid);
}

/* quiz feedback announces itself */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
startQuiz(MODULES.filter(m => m.type === 'bank')[0].id);
assert(quiz, 'quiz started for a11y check');
answerQuestion(quiz.questions[quiz.idx].correct);
assert(document.getElementById('questionCard').innerHTML.indexOf('role="status"') !== -1, 'quiz feedback is a status region');

/* unaffordable buttons carry a spoken reason */
state.activeProfile = 'luke';
state.profiles.luke.modules = {}; state.profiles.luke.bonusXp = 0; state.profiles.luke.spentXp = 0;
renderGames();
const brokeHtml = document.getElementById('gamesBody').innerHTML;
assert(brokeHtml.indexOf('aria-label="Need') !== -1, 'unaffordable play buttons explain why (EN)');
state.language = 'de';
renderGames();
assert(document.getElementById('gamesBody').innerHTML.indexOf('aria-label="Fehlen') !== -1 || document.getElementById('gamesBody').innerHTML.indexOf('aria-label=') !== -1, 'unaffordable buttons labeled in DE');
state.language = 'en';

/* game over overlay announces itself */
state.activeProfile = 'tyler';
grantXp('tyler', 300);
assert(startGame('bot-bash') === true, 'a11y run: game starts');
pump(5000);
assert(document.getElementById('gameOverlay').innerHTML.indexOf('role="status"') !== -1, 'game over overlay is a status region');
stopGame();

/* ============================================================
   11. Learning loop: anti-grind XP, daily streak, spaced repetition
   ============================================================ */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
const reviewMod = MODULES.filter(m => m.type === 'bank')[0].id;

const r1 = runQuiz(reviewMod, 5, 'tyler', 'en'); // 5/5 -> 5*10 + 3*20 = 110
assert(r1.earned === 110, 'first completion earns full XP (got ' + r1.earned + ')');
const r2 = runQuiz(reviewMod, 5, 'tyler', 'en');
assert(r2.earned === 55, 'repeat completion earns half XP (got ' + r2.earned + ')');

assert(state.profiles.tyler.streak && state.profiles.tyler.streak.count === 1, 'daily streak starts at 1');
runQuiz(reviewMod, 3, 'tyler', 'en');
assert(state.profiles.tyler.streak.count === 1, 'same-day quiz keeps streak at 1');

const reviewMod2 = MODULES.filter(m => m.type === 'bank')[1].id;
runQuiz(reviewMod2, 3, 'tyler', 'en'); // 2 wrong -> scheduled
const rv = state.profiles.tyler.review[reviewMod2] || [];
assert(rv.length === 2, 'two missed questions scheduled (got ' + rv.length + ')');
startQuiz(reviewMod2);
const srcs = quiz.questions.map(q => q.src || q.text);
assert(srcs.filter(s => rv.indexOf(s) !== -1).length >= 1, 'missed questions return in the next quiz');
const qi = quiz.questions.findIndex(q => rv.indexOf(q.src || q.text) !== -1);
answerQuestion(quiz.questions[qi].correct);
assert((state.profiles.tyler.review[reviewMod2] || []).length === 1, 'mastered question dropped from review');
quiz = null;

const evil2 = sanitizeState({ profiles: { tyler: { review: { [reviewMod2]: [123, '<img>', 'ok', 9, 8, 7, 6, 5, 4, 3, 2, 1] }, streak: { count: '99999', lastDay: '<x>' } }, luke: {} } });
assert(evil2.profiles.tyler.review[reviewMod2].length <= 8, 'review list capped at 8');
assert(evil2.profiles.tyler.review[reviewMod2].every(x => typeof x === 'string'), 'review entries are strings');
assert(evil2.profiles.tyler.streak.count === 9999, 'streak clamped');
assert(evil2.profiles.tyler.streak.lastDay.indexOf('<') === -1, 'streak day sanitized');

state.profiles.tyler.streak = { count: 3, lastDay: localDayStr() };
renderHome();
assert(document.getElementById('statsRow').innerHTML.indexOf('🔥') !== -1, 'streak chip shown on home');

const reviewMod3 = MODULES.filter(m => m.type === 'bank')[2].id;
runQuiz(reviewMod3, 3, 'tyler', 'en');
assert(lastResult.wrongTexts && lastResult.wrongTexts.length === 2, 'wrong texts recorded for recap');
renderResults();
assert(document.getElementById('resultHero').innerHTML.indexOf('Things to practice') !== -1, 'practice recap rendered');
assert(document.getElementById('resultHero').innerHTML.indexOf('come back in future quizzes') !== -1, 'practice recap explains spaced repetition');

/* ============================================================
   12. Pause / resume
   ============================================================ */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
grantXp('tyler', 500);
assert(startGame('bot-bash') === true, 'pause test: game starts');
assert(gamePaused === false, 'game starts unpaused');
togglePause();
assert(gamePaused === true, 'togglePause pauses');
assert(document.getElementById('gamePause').style.display === 'flex', 'pause overlay shown');
pump(800); // far beyond any death timing, but physics is frozen
assert(document.getElementById('gameOverlay').innerHTML === '', 'physics frozen while paused');
togglePause();
assert(gamePaused === false, 'togglePause resumes');
pump(5000); // bot-bash worst-case death budget is 4125 frames
assert(document.getElementById('gameOverlay').innerHTML.length > 0, 'game completes after resume');
assert((gameRecord('bot-bash').plays || 0) >= 1, 'paused run still recorded');
const govHtml = document.getElementById('gameOverlay').innerHTML;
assert(govHtml.indexOf('Plays') !== -1 && govHtml.indexOf('High score') !== -1, 'game over shows plays + high score context');
stopGame();
assert(gamePaused === false, 'stopGame clears pause');

/* ============================================================
   13. Parents note, version, manifest, contrast, badge hints
   ============================================================ */
openParentsModal();
assert(document.getElementById('modalRoot').innerHTML.indexOf('For parents') !== -1, 'parents modal opens');
assert(document.getElementById('modalRoot').innerHTML.indexOf('locally') !== -1, 'parents modal explains local storage');
closeModal();
assert(html.indexOf('manifest.webmanifest') !== -1, 'PWA manifest linked');
assert(typeof APP_VERSION === 'string' && APP_VERSION.indexOf('1') === 0, 'APP_VERSION readable');

function lum(hex) {
  const c = hex.replace('#', '');
  const rgb = [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16) / 255)
    .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
assert(contrast('#eaf0ff', '#0a1024') >= 4.5, 'body text WCAG AA (got ' + contrast('#eaf0ff', '#0a1024').toFixed(2) + ')');
assert(contrast('#9db0d6', '#131e3e') >= 4.5, 'muted text WCAG AA on panel (got ' + contrast('#9db0d6', '#131e3e').toFixed(2) + ')');
assert(contrast('#9db0d6', '#1a2a55') >= 4.5, 'muted text WCAG AA on panel2 (got ' + contrast('#9db0d6', '#1a2a55').toFixed(2) + ')');
assert(contrast('#22d3ee', '#0a1024') >= 4.5, 'cyan accent WCAG AA (got ' + contrast('#22d3ee', '#0a1024').toFixed(2) + ')');
assert(contrast('#fbbf24', '#0a1024') >= 4.5, 'amber accent WCAG AA (got ' + contrast('#fbbf24', '#0a1024').toFixed(2) + ')');
assert(contrast('#f87171', '#0a1024') >= 4.5, 'red hints WCAG AA on background (got ' + contrast('#f87171', '#0a1024').toFixed(2) + ')');

state = sanitizeState({});
state.activeProfile = 'tyler';
renderProgress();
assert(/0\/10/.test(document.getElementById('progressBody').innerHTML), 'badge progress numbers shown');

/* ============================================================
   14. Sibling scoreboard + bigger-text toggle
   ============================================================ */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
state.profiles.tyler.modules = {};
state.profiles.luke.modules = { 'math-add': { completed: true, stars: 3, best: 5, attempts: 1, xp: 110 } };
renderHome();
const sbHtml = document.getElementById('scoreboard').innerHTML;
assert(sbHtml.indexOf('Tyler') !== -1 && sbHtml.indexOf('Luke') !== -1, 'scoreboard shows both siblings');
assert(sbHtml.indexOf('Scoreboard') !== -1, 'scoreboard titled');
assert(sbHtml.indexOf('👑') !== -1, 'star leader crowned');
assert(sbHtml.indexOf('110') !== -1, 'scoreboard shows XP');
state.profiles.luke.modules = {};
renderHome();
assert(document.getElementById('scoreboard').innerHTML.indexOf('👑') === -1, 'no crown on a tie');

toggleBigText();
assert(state.bigText === true, 'big-text toggle flips state');
assert(document.body.classList.contains('big-text'), 'big-text class applied to body');
assert(sanitizeState({ bigText: true }).bigText === true, 'big-text preference survives sanitizing');
assert(sanitizeState({ bigText: 'yes' }).bigText === true, 'truthy big-text coerced to boolean');
toggleBigText();
assert(state.bigText === false, 'big-text toggles back off');
assert(!document.body.classList.contains('big-text'), 'big-text class removed');
assert(html.indexOf('body.big-text') !== -1, 'big-text CSS rule present');

/* ============================================================
   15. Audit regressions (independent audit 2026-12-09, GA-01..GA-29)
   ============================================================ */

/* GA-01: full reset clears XP debt and everything else */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
state.profiles.tyler.modules = { 'math-add': { completed: true, stars: 3, best: 5, attempts: 1, xp: 110 } };
state.profiles.tyler.spentXp = 100; state.profiles.tyler.bonusXp = 50;
state.profiles.tyler.streak = { count: 5, lastDay: localDayStr() };
state.parentPin = '1234';
resetActiveProfile();
assert(state.profiles.tyler.spentXp === 0, 'GA-01: reset clears spent XP');
assert(state.profiles.tyler.bonusXp === 0, 'GA-01: reset clears bonus XP');
assert(state.profiles.tyler.streak.count === 0, 'GA-01: reset clears streak');
assert(Object.keys(state.profiles.tyler.review).length === 0, 'GA-01: reset clears review queue');
assert(Object.keys(state.profiles.tyler.modules).length === 0, 'GA-01: reset clears module records');
assert(xpBalance('tyler') === 0, 'GA-01: no hidden XP debt after reset');
assert(state.parentPin === '1234', 'GA-01: parent PIN survives reset');
runQuiz(MODULES.filter(m => m.type === 'bank')[0].id, 2, 'tyler', 'en');
assert(xpBalance('tyler') > 0, 'GA-01: new XP immediately available after reset');

/* GA-02: engine input is gated while paused */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
grantXp('tyler', 500);
assert(startGame('bot-bash') === true, 'GA-02: game starts');
togglePause();
currentGameApi.input('left'); currentGameApi.input('right'); currentGameApi.input('fire');
pump(300);
assert(document.getElementById('gameOverlay').innerHTML === '', 'GA-02: input ignored while paused');
togglePause();
pump(5000);
assert(document.getElementById('gameOverlay').innerHTML.length > 0, 'GA-02: game completes after resume');
stopGame();

/* GA-03: storage failure is visible and the app stays usable */
const realSetItem = global.localStorage.setItem;
global.localStorage.setItem = () => { throw new Error('quota'); };
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
startQuiz(MODULES.filter(m => m.type === 'bank')[0].id);
answerQuestion(quiz.questions[quiz.idx].correct);
assert(save() === false, 'GA-03: save reports failure');
assert(document.getElementById('saveBanner').style.display === 'block', 'GA-03: failure banner shown');
assert(document.getElementById('saveBanner').textContent.indexOf('Save failed') !== -1, 'GA-03: banner explains the risk');
assert(quiz && quiz.answered, 'GA-03: app stays usable without storage');
global.localStorage.setItem = realSetItem;
assert(save() === true, 'GA-03: save recovers when storage returns');
assert(document.getElementById('saveBanner').style.display === 'none', 'GA-03: banner hides after recovery');
quiz = null;

/* GA-04/15/16: Android wrapper hardening (static) */
const aManifest = fs.readFileSync(path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8');
assert(aManifest.indexOf('android:allowBackup="false"') !== -1, 'GA-04: Android backup disabled');
const aMain = fs.readFileSync(path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'java', 'com', 'gearlingsacademy', 'app', 'MainActivity.java'), 'utf8');
assert(aMain.indexOf('setAllowFileAccess(false)') !== -1, 'GA-15: WebView file access disabled');
assert(aMain.indexOf('setAllowFileAccessFromFileURLs(false)') !== -1, 'GA-15: file-URL access disabled');
assert(aMain.indexOf('shouldOverrideUrlLoading') !== -1, 'GA-16: navigation allowlist present');

/* GA-05: parent PIN gate */
assert(html.indexOf("a === 'reset-setpin'") !== -1 && html.indexOf('pinInput') !== -1, 'GA-05: parent PIN gate present');
assert(html.indexOf('parentPinWrong') !== -1, 'GA-05: wrong PIN blocks reset');
assert(sanitizeState({ parentPin: '12ab34' }).parentPin === '', 'GA-05: malformed PIN rejected');
assert(sanitizeState({ parentPin: '1234' }).parentPin === '1234', 'GA-05: valid 4-digit PIN kept');
assert(sanitizeState({ parentPin: '12345' }).parentPin === '', 'GA-05: wrong-length PIN rejected');
assert(sanitizeState({ parentPin: '1234567890' }).parentPin.length <= 6, 'GA-05: PIN length capped');

/* GA-06/07: streaks use local calendar days and expire visually */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
runQuiz(MODULES.filter(m => m.type === 'bank')[0].id, 5, 'tyler', 'en');
assert(state.profiles.tyler.streak.lastDay === localDayStr(), 'GA-06: streak stored as local calendar day');
assert(/^\d{4}-\d{2}-\d{2}$/.test(state.profiles.tyler.streak.lastDay), 'GA-06: day format YYYY-MM-DD');
state.profiles.tyler.streak = { count: 7, lastDay: '2020-01-01' };
renderHome();
assert(document.getElementById('statsRow').innerHTML.indexOf('🔥') === -1, 'GA-07: expired streak hidden');
assert(streakEffective(state.profiles.tyler.streak) === 0, 'GA-07: effective streak is 0');
const ydDate = new Date(); ydDate.setDate(ydDate.getDate() - 1);
assert(streakEffective({ count: 7, lastDay: localDayStr(ydDate) }) === 7, 'GA-07: yesterday still counts');

/* GA-08/09/10: review queue correctness */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
const bankA = MODULES.filter(m => m.type === 'bank')[0].id;
const genA = MODULES.filter(m => m.type === 'gen')[0].id;
const pairA = MODULES.filter(m => m.type === 'pairs')[0].id;
runQuiz(genA, 0, 'tyler', 'en');
assert(!state.profiles.tyler.review[genA] || state.profiles.tyler.review[genA].length === 0, 'GA-08: procedural module creates no review entries');
runQuiz(pairA, 0, 'tyler', 'en');
assert(!state.profiles.tyler.review[pairA] || state.profiles.tyler.review[pairA].length === 0, 'GA-08: pairs module creates no review entries');
const bankSrcs = moduleById(bankA).questions.map(q => q[0]);
state.profiles.tyler.review[bankA] = bankSrcs.slice(0, 2);
startQuiz(bankA);
let freshChecked = false, freshOk = true, boundOk = true;
for (let iGA9 = 0; iGA9 < 5; iGA9++) {
  const qNow = quiz.questions[quiz.idx];
  const wasFresh = state.profiles.tyler.review[bankA].indexOf(qNow.src) === -1;
  answerQuestion((qNow.correct + 1) % 4); /* always wrong */
  if (wasFresh) {
    freshOk = freshOk && state.profiles.tyler.review[bankA].indexOf(qNow.src) !== -1;
    freshChecked = true;
  }
  boundOk = boundOk && state.profiles.tyler.review[bankA].length <= 8;
  if (iGA9 < 4) nextQuestion();
}
assert(freshChecked, 'GA-09: at least one fresh question exercised');
assert(freshOk, 'GA-09: fresh mistake entered the queue');
assert(boundOk, 'GA-09: queue stays bounded at 8');
quiz = null;
const evilR = sanitizeState({ profiles: { tyler: { review: { [bankA]: [bankSrcs[0], bankSrcs[0], 'bogus', 123, null, bankSrcs[1], 'x'.repeat(300)] } }, luke: {} } });
assert(evilR.profiles.tyler.review[bankA].length === 2, 'GA-10: only valid unique srcs survive sanitizing');
assert(evilR.profiles.tyler.review[bankA].every(x => bankSrcs.indexOf(x) !== -1), 'GA-10: entries validated against the question catalog');
assert(evilR.profiles.tyler.review[genA] === undefined, 'GA-10: non-bank review maps dropped');

/* GA-11: firstCompleted survives save sanitizing */
const isoT = '2026-05-04T10:00:00.000Z';
const evilFC = sanitizeState({ profiles: { tyler: { modules: { 'math-add': { completed: true, stars: 3, best: 5, attempts: 2, xp: 110, firstCompleted: isoT, lastPlayed: isoT } } }, luke: {} } });
assert(evilFC.profiles.tyler.modules['math-add'].firstCompleted.length > 0, 'GA-11: firstCompleted survives sanitizing');

/* GA-12: XP semantics = first ATTEMPT full, any repeat half (documented) */
state = sanitizeState({});
state.activeProfile = 'luke'; state.language = 'en';
const bankB = MODULES.filter(m => m.type === 'bank')[1].id;
const rA = runQuiz(bankB, 2, 'luke', 'en');
assert(rA.earned === 40, 'GA-12: first attempt earns full XP even when failed (got ' + rA.earned + ')');
const rB = runQuiz(bankB, 2, 'luke', 'en');
assert(rB.earned === 20, 'GA-12: repeat attempt earns half XP (got ' + rB.earned + ')');

/* GA-13: engine init failure never charges the entry fee (charge-after-start) */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
grantXp('tyler', 300);
const realEngine = ENGINES['bot-bash'];
ENGINES['bot-bash'] = () => { throw new Error('boom'); };
const balBeforeGA13 = xpBalance('tyler');
const okGA13 = startGame('bot-bash');
ENGINES['bot-bash'] = realEngine;
assert(okGA13 === false, 'GA-13: failed start reports false');
assert(xpBalance('tyler') === balBeforeGA13, 'GA-13: no XP charged on failed start');
assert(document.getElementById('modalRoot').innerHTML.indexOf('no XP were charged') !== -1, 'GA-13: failure message shown');
closeModal();

/* GA-18: hostile values never break boot or sanitizing */
const poison = { toString() { throw new Error('x'); }, valueOf() { throw new Error('x'); } };
assert(numClamp(poison, 0, 10, 5) === 5, 'GA-18: hostile object falls back');
assert(numClamp({ a: 1 }, 0, 10, 7) === 7, 'GA-18: plain object falls back');
assert(numClamp('7abc', 0, 10, 0) === 0, 'GA-18: trailing-garbage string falls back');
assert(numClamp('7.5', 0, 10, 0) === 7, 'GA-18: numeric strings still parse');
let bootOkGA18 = true;
try { sanitizeState({ profiles: { tyler: { bonusXp: poison, streak: { count: poison } }, luke: {} } }); } catch (e) { bootOkGA18 = false; }
assert(bootOkGA18, 'GA-18: hostile save object never throws during sanitize');

/* GA-20: runtime caps match persistence caps */
state = sanitizeState({});
state.activeProfile = 'tyler'; state.language = 'en';
const bankC = MODULES.filter(m => m.type === 'bank')[0].id;
state.profiles.tyler.modules = { [bankC]: { completed: true, stars: 3, best: 5, attempts: 1, xp: 999999999 } };
runQuiz(bankC, 5, 'tyler', 'en');
assert(state.profiles.tyler.modules[bankC].xp <= 1000000, 'GA-20: runtime XP capped at persistence cap');

/* GA-21/25/26/27/28/29: static + helper checks */
assert(html.indexOf('Finish the quiz before switching language') !== -1, 'GA-21: quiz language lock present');
assert(!/\n    raf = requestAnimationFrame\(frame\);/.test(html), 'GA-25: no unguarded in-frame scheduling left');
assert(fmtDate('garbage-date') === '—', 'GA-26: invalid date falls back to dash');
assert(fmtDate('2026-13-45T99:99:99Z') === '—', 'GA-26: impossible date falls back');
assert(html.indexOf("const text = toEn ? t('moduleWordQ1'") !== -1, 'GA-27: pairs text simplified');
assert(html.split('updateFsBtn();').length === 2, 'GA-28: updateFsBtn called exactly once per render');
assert(html.indexOf('if the app is removed') !== -1, 'GA-29: parents notice lists all loss scenarios');

/* GA-17: modal focus containment */
assert(html.indexOf('modalRoot button, #modalRoot input') !== -1, 'GA-17: focus trap present');
assert(html.indexOf('lastModalFocus') !== -1, 'GA-17: focus restore present');

/* ============================================================
   16. Re-audit behavioral fixes (GA-31..GA-43)
   ============================================================ */

/* --- GA-05/31/34: PIN lifecycle (extracted flows) --- */
state = sanitizeState({});
state.activeProfile = 'tyler';
assert(pinValidFormat('1234') === true, 'GA-34: 4 digits accepted');
assert(pinValidFormat('12345') === false, 'GA-34: 5 digits rejected');
assert(pinValidFormat('12a4') === false, 'GA-34: alphanumerics rejected');
assert(pinEnrollFlow('999', '1234', '1234') === 'chal', 'GA-31: enroll without challenge rejected');
pinChallengeState = { q: '2 x 3 = ?', a: 6 };
assert(pinEnrollFlow('6', '12a', '12a') === 'fmt', 'GA-34: enroll rejects malformed PIN');
assert(pinEnrollFlow('6', '1234', '4321') === 'mismatch', 'GA-34: enroll rejects mismatched confirm');
assert(pinEnrollFlow('6', '1234', '1234') === 'ok', 'GA-31: enroll succeeds with challenge + valid PIN');
assert(state.parentPin === '1234', 'GA-31: enrolled PIN stored');
assert(pinChangeFlow('0000', '5678', '5678') === 'wrong', 'GA-05: change rejects wrong old PIN');
assert(pinChangeFlow('1234', '12a4', '12a4') === 'fmt', 'GA-34: change rejects malformed new PIN');
assert(pinChangeFlow('1234', '5678', '5678') === 'ok', 'GA-05: change succeeds');
assert(verifyPinEntry('5678') === true, 'GA-05: verify accepts correct PIN');
assert(verifyPinEntry('56789') === false, 'GA-34: verify never accepts 5 digits');
assert(pinRecoverFlow('99', '9999', '9999') === 'chal', 'GA-31: recovery rejects wrong challenge');
pinChallengeState = { q: '4 x 4 = ?', a: 16 };
assert(pinRecoverFlow('16', '9999', '9999') === 'ok', 'GA-31: recovery resets PIN (no permanent lockout)');
assert(state.parentPin === '9999', 'GA-31: recovered PIN stored');
assert(pinResetFlow('0000') === 'wrong', 'GA-05: progress reset rejects wrong PIN');
grantXp('tyler', 50);
assert(pinResetFlow('9999') === 'ok', 'GA-31: reset works after recovery');
assert(xpBalance('tyler') === 0, 'GA-31: reset wipes progress (no dead end)');
assert(state.activeProfile === 'tyler', 'GA-31: flow continues after reset');

/* --- GA-32/03: malformed saves never wipe data --- */
let ga32ok = true, ga32res = null;
try { ga32res = sanitizeState({ activeProfile: {}, profiles: { tyler: 'garbage', luke: { modules: {} } } }); } catch (e) { ga32ok = false; }
assert(ga32ok, 'GA-32: poison activeProfile does not throw');
assert(ga32res && ga32res.activeProfile === null, 'GA-32: poison activeProfile coerced to null');
assert(ga32res && ga32res.profiles.tyler && ga32res.profiles.tyler.modules, 'GA-32: broken profile replaced with full default');
assert(ga32res && ga32res.profiles.luke.modules, 'GA-32: healthy sibling profile kept');
store[STORAGE_KEY] = '{corrupt!!';
delete store[STORAGE_KEY + '-corrupt'];
const ga03res = loadState();
assert(store[STORAGE_KEY + '-corrupt'] === '{corrupt!!', 'GA-03: corrupt raw preserved under backup key');
assert(ga03res.language === 'en', 'GA-03: defaults returned after corruption');

/* --- GA-33: multi-tab revision guard --- */
state = sanitizeState({});
state.activeProfile = 'tyler';
state.rev = 5;
assert(save() === true, 'GA-33: normal save succeeds');
assert(JSON.parse(store[STORAGE_KEY]).rev === 6, 'GA-33: save bumps revision');
state.rev = 3;
assert(save() === false, 'GA-33: stale tab cannot clobber newer save');
assert(JSON.parse(store[STORAGE_KEY]).rev === 6, 'GA-33: newer revision preserved in storage');
state.rev = 6;
assert(save() === true, 'GA-33: caught-up tab can save again');

/* --- GA-33 storage events + GA-07 visibility refresh --- */
dispatchWindow('storage', { key: STORAGE_KEY, newValue: JSON.stringify({ rev: 20, language: 'de', profiles: { tyler: { modules: {} }, luke: { modules: {} } } }) });
assert(state.rev === 20, 'GA-33: newer cross-tab revision adopted');
dispatchWindow('storage', { key: STORAGE_KEY, newValue: JSON.stringify({ rev: 5 }) });
assert(state.rev === 20, 'GA-33: stale cross-tab revision ignored');
let rhCalls = 0;
const realRenderHome = renderHome;
renderHome = () => { rhCalls++; };
currentScreen = 'home';
dispatchDoc('visibilitychange', { type: 'visibilitychange' });
renderHome = realRenderHome;
assert(rhCalls === 1, 'GA-07: home refreshes when app becomes visible');

/* --- GA-13/38: exception-safe game start (charge-after-start) --- */
state = sanitizeState({});
state.activeProfile = 'tyler';
grantXp('tyler', 300);
const balGA13b = xpBalance('tyler');
const realRenderGame = renderGame;
renderGame = () => { throw new Error('render boom'); };
const okGA13b = startGame('block-drop');
renderGame = realRenderGame;
assert(okGA13b === false, 'GA-13: render failure reports false');
assert(xpBalance('tyler') === balGA13b, 'GA-13: render failure charges nothing');
assert(document.getElementById('modalRoot').innerHTML.indexOf('no XP were charged') !== -1, 'GA-13: failure modal content updated');
closeModal();
const baseKdGA38 = windowListenerCount('keydown');
const realEngineGA38 = ENGINES['bot-bash'];
ENGINES['bot-bash'] = (canvas, cb) => { listen(window, 'keydown', () => {}); throw new Error('engine boom'); };
const okGA38 = startGame('bot-bash');
ENGINES['bot-bash'] = realEngineGA38;
assert(okGA38 === false, 'GA-38: engine throw after listen reports false');
assert(windowListenerCount('keydown') === baseKdGA38, 'GA-38: engine listeners removed after failed start');
assert(xpBalance('tyler') === balGA13b, 'GA-13: engine-throw charges nothing');
closeModal();

/* --- GA-36/37/39: input guards + modal auto-pause --- */
assert(modalOpen() === false, 'GA-36: modalOpen false without modal');
document.getElementById('modalRoot').innerHTML = '<div class="modal-box"></div>';
assert(modalOpen() === true, 'GA-36: modalOpen true with modal');
assert(inputBlocked() === true, 'GA-36: input blocked while modal open');
assert(keyFromUI({ target: { tagName: 'BUTTON' } }) === true, 'GA-39: button target treated as UI');
assert(keyFromUI({ target: { tagName: 'INPUT' } }) === true, 'GA-39: input target treated as UI');
assert(keyFromUI({ target: { tagName: 'CANVAS' } }) === false, 'GA-39: canvas target passes to game');
closeModal();
assert(inputBlocked() === false, 'GA-36: input unblocked after close');
assert(startGame('bot-bash') === true, 'GA-37: game starts');
document.getElementById('modalRoot').innerHTML = '<div class="modal-box"></div>';
initModal();
assert(gamePaused === true, 'GA-37: modal auto-pauses the game');
closeModal();
assert(gamePaused === true, 'GA-37: closing modal does not auto-resume');
togglePause();
let ibCalls = 0, kuCalls = 0;
const realIB = inputBlocked, realKFU = keyFromUI;
inputBlocked = () => { ibCalls++; return realIB(); };
keyFromUI = (e) => { kuCalls++; return realKFU(e); };
dispatchWindow('keydown', { key: 'x', target: { tagName: 'CANVAS' } });
inputBlocked = realIB; keyFromUI = realKFU;
assert(ibCalls >= 1, 'GA-36: engine key handler checks inputBlocked');
assert(kuCalls >= 1, 'GA-39: engine key handler checks keyFromUI');
stopGame();

/* --- GA-42: review items outside the difficulty pool still surface --- */
state = sanitizeState({});
state.activeProfile = 'tyler';
const bankGA42 = MODULES.filter(m => m.type === 'bank')[0].id;
const qsGA42 = moduleById(bankGA42).questions;
const maxD = Math.max.apply(null, qsGA42.map(q => q[5]));
const minD = Math.min.apply(null, qsGA42.map(q => q[5]));
const qOut = qsGA42.filter(q => q[5] === maxD)[0];
state.profiles.tyler.review[bankGA42] = [qOut[0]];
state.profiles.tyler.diffMin = minD;
state.profiles.tyler.diffMax = maxD - 1;
startQuiz(bankGA42);
assert(quiz.questions.some(q => q.src === qOut[0]), 'GA-42: out-of-difficulty review item appears in quiz');
quiz = null;

/* --- GA-20: sanitize caps tighten at load --- */
const capsRes = sanitizeState({ profiles: { tyler: { modules: { [bankGA42]: { attempts: 1e6, xp: 1e12 } }, spentXp: 1e12, games: { 'block-drop': { plays: 1e6, highScore: 1e9 } } }, luke: {} } });
const capsRec = capsRes.profiles.tyler.modules[bankGA42];
assert(capsRec.attempts === 999999, 'GA-20: attempts capped at 999999');
assert(capsRec.xp === 1000000, 'GA-20: record xp capped at 1e6');
assert(capsRes.profiles.tyler.spentXp === 10000000, 'GA-20: spentXp capped at 1e7');
assert(capsRes.profiles.tyler.games['block-drop'].plays === 99999, 'GA-20: plays capped at 99999');
assert(capsRes.profiles.tyler.games['block-drop'].highScore === 1000000, 'GA-20: highScore capped at 1e6');

/* --- GA-40: visible language-lock feedback --- */
state = sanitizeState({});
state.language = 'en';
document.getElementById('toastMsg').textContent = '';
quiz = { idx: 0, questions: [], moduleId: bankGA42, lang: 'en', correctCount: 0, answered: false, isReview: false };
dispatchDoc('click', { target: { closest: () => ({ dataset: { action: 'set-lang', lang: 'de' } }) } });
assert(document.getElementById('toastMsg').textContent.length > 0, 'GA-40: language lock shows visible text');
quiz = null;

/* --- GA-35: save banner re-translates on render --- */
state.activeProfile = 'tyler';
storageOk = false;
updateSaveBanner();
assert(document.getElementById('saveBanner').textContent.indexOf('Save failed') !== -1, 'GA-35: banner in English');
state.language = 'de';
render();
assert(document.getElementById('saveBanner').textContent.indexOf('Speichern') !== -1, 'GA-35: banner re-translated to German');
storageOk = true;
updateSaveBanner();
state.language = 'en';

/* --- GA-19/24: game chrome localizes live --- */
state = sanitizeState({});
state.activeProfile = 'tyler';
grantXp('tyler', 200);
assert(startGame('block-drop') === true, 'GA-19: game starts for chrome test');
const gBD = GAMES.find(x => x.id === 'block-drop');
state.language = 'de';
refreshGameChrome();
assert(document.getElementById('gameTitle').innerHTML.indexOf(gBD.name.de) !== -1, 'GA-19: game title re-translated');
assert(document.getElementById('gameBackBtn').innerHTML.indexOf('Zur') !== -1, 'GA-24: back button re-translated');
assert(document.getElementById('gameHint').innerHTML.indexOf(gBD.hint.de) !== -1, 'GA-19: hint re-translated');
stopGame();
state.language = 'en';

/* --- GA-43: native wrapper capability flag --- */
assert(NATIVE_WRAPPER === false, 'GA-43: native flag false without wrapper hash');
assert(typeof NATIVE_WRAPPER === 'boolean', 'GA-43: native flag is boolean');

/* ---------- summary ---------- */
console.log(failures ? failures + ' FAILURES ❌' : 'ALL SMOKE TESTS PASSED ✅ (' + checks + ' checks)');
process.exit(failures ? 1 : 0);
