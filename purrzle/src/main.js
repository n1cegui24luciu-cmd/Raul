import '@fontsource/fredoka/400.css';
import '@fontsource/fredoka/600.css';
import './style.css';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { generate, solve } from './engine.js';
import { sizeFor, MAX_LEVEL, LEVELS_PER_WORLD, WORLDS } from './progression.js';
import LEVELS from './levels.json';
import { save, load, persist, reset } from './storage.js';
import { sfx, setSound } from './audio.js';
import { catSVG, SKINS, skinById } from './cats.js';
import { t, setLang, detectLang, getLang } from './i18n.js';
import * as ads from './ads.js';

const native = Capacitor.isNativePlatform();
const $app = document.getElementById('app');
const ZONE_COLORS = ['#FF9AA2', '#FFC482', '#FFF09A', '#B5EAAA', '#7FD1C7', '#90CAF9', '#B9A6E8', '#F8B4D9', '#D9B99B', '#E4E4E4'];
const WORLD_BG = ['#FFE9D6', '#FDE2E4', '#FFF1C1', '#E2ECF9', '#DFF5E1', '#D7F0F7', '#E8E4F3', '#E3E6EE', '#DCD7F2', '#D6DAF5'];

// ─── Progression ────────────────────────────────────────────────────────────
const worldOf = (level) => Math.min(WORLDS - 1, Math.floor((level - 1) / LEVELS_PER_WORLD));
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const yesterdayKey = () => { const d = new Date(Date.now() - 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dailySeed = () => Number(todayKey().replace(/-/g, '')) * 31 + 7;

// ─── Helpers ────────────────────────────────────────────────────────────────
function haptic(kind = 'light') {
  if (!save.haptics || !native) return;
  if (kind === 'success') Haptics.notification({ type: NotificationType.Success }).catch(() => {});
  else if (kind === 'error') Haptics.notification({ type: NotificationType.Error }).catch(() => {});
  else Haptics.impact({ style: kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => {});
}
function fmtTime(ms) { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), 1600);
  setTimeout(() => el.remove(), 2000);
}
function addCoins(n, fromEl) {
  save.coins += n;
  persist();
  sfx.coin();
  document.querySelectorAll('.coin-count').forEach((e) => { e.textContent = save.coins; e.parentElement.classList.remove('bump'); void e.offsetWidth; e.parentElement.classList.add('bump'); });
  if (fromEl) flyCoins(fromEl);
}
function flyCoins(fromEl) {
  const target = document.querySelector('.coins');
  if (!target) return;
  const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
  for (let i = 0; i < 8; i++) {
    const c = document.createElement('div');
    c.className = 'fly-coin';
    c.style.left = `${a.left + a.width / 2}px`; c.style.top = `${a.top + a.height / 2}px`;
    document.body.appendChild(c);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    c.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${(Math.random() - 0.5) * 80}px, ${-40 - Math.random() * 40}px) scale(1.1)`, offset: 0.35 },
      { transform: `translate(${dx}px, ${dy}px) scale(.6)` },
    ], { duration: 700 + i * 60, easing: 'cubic-bezier(.5,0,.5,1)' }).onfinish = () => c.remove();
  }
}
const coinsChip = () => `<div class="coins"><span class="coin-ico"></span><span class="coin-count">${save.coins}</span></div>`;

function modal(html, { onClose, cls = '' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${cls}">${html}</div>`;
  document.body.appendChild(wrap);
  const close = () => { wrap.classList.add('out'); setTimeout(() => wrap.remove(), 200); onClose?.(); };
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  wrap.close = close;
  return wrap;
}

function confetti() {
  const colors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#C77DFF', '#FF9F1C'];
  const layer = document.createElement('div');
  layer.className = 'confetti';
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i');
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = `${Math.random() * 0.6}s`;
    p.style.animationDuration = `${1.8 + Math.random() * 1.6}s`;
    p.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    p.style.setProperty('--x', `${Math.random() * 160 - 80}px`);
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 4000);
}

// ─── Router ─────────────────────────────────────────────────────────────────
let screen = 'home';
let backHandler = null;
function go(name, arg) {
  stopTimer();
  screen = name;
  document.querySelectorAll('.modal-wrap, .toast').forEach((m) => m.remove());
  ({ home: renderHome, levels: renderLevels, game: renderGame, shop: renderShop, settings: renderSettings })[name](arg);
}

// ─── Home ───────────────────────────────────────────────────────────────────
function renderHome() {
  backHandler = () => App.exitApp();
  document.body.style.setProperty('--bg', WORLD_BG[worldOf(save.level)]);
  const dailyDone = save.daily.last === todayKey();
  const freeReady = Date.now() - save.lastFreeCoins > 4 * 3600e3;
  $app.innerHTML = `
    <header class="top"><button class="icon-btn" data-act="settings" aria-label="${t('settings')}">⚙️</button>${coinsChip()}</header>
    <main class="home">
      <div class="logo">
        <div class="logo-cats">${catSVG('tabby', 'bob')}${catSVG(save.skin, 'bob d1')}${catSVG('grey', 'bob d2')}</div>
        <h1>Purr<span>zle</span></h1>
        <p class="tagline">cat logic puzzles</p>
      </div>
      <button class="btn big primary" data-act="play">${t('play')} <small>${t('level')} ${Math.min(save.level, MAX_LEVEL)}</small></button>
      <button class="btn big daily ${dailyDone ? 'done' : ''}" data-act="daily">📅 ${t('daily')}
        <small>${dailyDone ? t('dailyDone') : `🔥 ${t('streak')}: ${save.daily.streak} ${t('days')}`}</small></button>
      <div class="row">
        <button class="btn" data-act="levels">🗺️ ${t('levels')}</button>
        <button class="btn" data-act="shop">🛍️ ${t('shop')}</button>
      </div>
      <div class="row">
        <button class="btn ghost" data-act="howto">❓ ${t('howto')}</button>
        ${freeReady ? `<button class="btn ghost pulse" data-act="free">🎁 ${t('freeCoins')}</button>` : ''}
      </div>
    </main>`;
  $app.onclick = async (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;
    sfx.tap();
    if (act === 'play') go('game', { mode: 'level', level: Math.min(save.level, MAX_LEVEL) });
    if (act === 'daily') go('game', { mode: 'daily' });
    if (act === 'levels') go('levels');
    if (act === 'shop') go('shop');
    if (act === 'settings') go('settings');
    if (act === 'howto') showHowTo();
    if (act === 'free') {
      const btn = e.target.closest('button');
      if (await ads.showRewarded()) { save.lastFreeCoins = Date.now(); addCoins(50, btn); btn.remove(); }
      else toast(t('adUnavailable'));
    }
  };
}

function showHowTo(onDone) {
  const demo = (cells) => `<div class="demo">${cells.map((c) => `<i class="${c}">${c === 'c' ? catSVG(save.skin) : c === 'x' ? '✕' : ''}</i>`).join('')}</div>`;
  const m = modal(`
    <h2>${t('howto')}</h2>
    <div class="rule">${demo(['c', 'x', 'x', '', 'x', '', '', 'x', 'x', '', 'c', '', '', 'x', '', 'x'])}<p>${t('rule1')}</p></div>
    <div class="rule"><div class="zones-demo"><i style="background:${ZONE_COLORS[0]}">${catSVG(save.skin)}</i><i style="background:${ZONE_COLORS[0]}"></i><i style="background:${ZONE_COLORS[1]}"></i><i style="background:${ZONE_COLORS[1]}">${catSVG(save.skin)}</i></div><p>${t('rule2')}</p></div>
    <div class="rule"><div class="touch-demo"><i>${catSVG(save.skin)}</i><i class="bad">${catSVG(save.skin)}</i></div><p>${t('rule3')}</p></div>
    <p class="small">${t('rule4')}</p>
    <button class="btn primary" data-close>${t('gotit')}</button>`, { cls: 'howto', onClose: () => { save.tutorialSeen = true; persist(); onDone?.(); } });
  m.querySelector('[data-close]').onclick = () => m.close();
}

// ─── Level select ───────────────────────────────────────────────────────────
function renderLevels(world = worldOf(save.level)) {
  backHandler = () => go('home');
  document.body.style.setProperty('--bg', WORLD_BG[world]);
  const first = world * LEVELS_PER_WORLD + 1;
  const tiles = [];
  for (let l = first; l < first + LEVELS_PER_WORLD; l++) {
    const locked = l > save.level;
    const st = save.stars[l] || 0;
    tiles.push(`<button class="lvl ${locked ? 'locked' : ''} ${l === save.level ? 'current' : ''}" data-l="${l}" ${locked ? 'disabled' : ''}>
      ${locked ? '🔒' : `<b>${l}</b><span class="st">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`}</button>`);
  }
  const totalStars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  $app.innerHTML = `
    <header class="top"><button class="icon-btn" data-act="back">←</button><div class="title">⭐ ${totalStars}</div>${coinsChip()}</header>
    <div class="world-nav">
      <button class="icon-btn" data-w="${world - 1}" ${world === 0 ? 'disabled' : ''}>‹</button>
      <div><h2>${t('world')[world]}</h2><small>${first}–${first + LEVELS_PER_WORLD - 1} · ${sizeFor(first)}×${sizeFor(first)}</small></div>
      <button class="icon-btn" data-w="${world + 1}" ${world === WORLDS - 1 ? 'disabled' : ''}>›</button>
    </div>
    <main class="levels">${tiles.join('')}</main>`;
  $app.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    sfx.tap();
    if (b.dataset.act === 'back') go('home');
    else if (b.dataset.w) renderLevels(+b.dataset.w);
    else if (b.dataset.l) go('game', { mode: 'level', level: +b.dataset.l });
  };
}

// ─── Shop ───────────────────────────────────────────────────────────────────
function renderShop() {
  backHandler = () => go('home');
  $app.innerHTML = `
    <header class="top"><button class="icon-btn" data-act="back">←</button><div class="title">🛍️ ${t('shop')}</div>${coinsChip()}</header>
    <main class="shop">
      <div class="shop-row hints-row"><div>💡 × 3 <small>(${t('hint')})</small></div><button class="btn small" data-hints>60 <span class="coin-ico"></span></button></div>
      <div class="skins">${SKINS.map((s) => {
        const owned = save.owned.includes(s.id);
        const eq = save.skin === s.id;
        return `<div class="skin ${eq ? 'eq' : ''}">${catSVG(s, 'bob')}
          <button class="btn small ${owned ? '' : 'primary'}" data-skin="${s.id}" ${eq ? 'disabled' : ''}>
          ${eq ? t('equipped') : owned ? t('equip') : `${s.price} <span class="coin-ico"></span>`}</button></div>`;
      }).join('')}</div>
      <button class="btn ghost" data-act="freecoins">🎬 ${t('watchAd')} → +25 <span class="coin-ico"></span></button>
    </main>`;
  $app.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    sfx.tap();
    if (b.dataset.act === 'back') return go('home');
    if (b.dataset.act === 'freecoins') {
      if (await ads.showRewarded()) addCoins(25, b); else toast(t('adUnavailable'));
      return;
    }
    if ('hints' in b.dataset) {
      if (save.coins < 60) return toast(t('notEnough'));
      save.coins -= 60; save.hints += 3; persist(); sfx.hint(); toast('💡 +3'); renderShop();
      return;
    }
    const id = b.dataset.skin;
    if (!id) return;
    const s = skinById(id);
    if (!save.owned.includes(id)) {
      if (save.coins < s.price) { sfx.error(); return toast(t('notEnough')); }
      save.coins -= s.price; save.owned.push(id); sfx.coin(); confetti();
    }
    save.skin = id; sfx.meow(); persist(); renderShop();
  };
}

// ─── Settings ───────────────────────────────────────────────────────────────
function renderSettings() {
  backHandler = () => go('home');
  const tog = (k, label) => `<label class="set"><span>${label}</span><input type="checkbox" data-k="${k}" ${save[k] ? 'checked' : ''}><i></i></label>`;
  $app.innerHTML = `
    <header class="top"><button class="icon-btn" data-act="back">←</button><div class="title">⚙️ ${t('settings')}</div><div></div></header>
    <main class="settings">
      ${tog('sound', `🔊 ${t('sound')}`)}
      ${native ? tog('haptics', `📳 ${t('haptics')}`) : ''}
      ${tog('autoX', `✕ ${t('autoX')}`)}
      <label class="set"><span>🌐 ${t('language')}</span><select data-lang><option value="it" ${getLang() === 'it' ? 'selected' : ''}>Italiano</option><option value="en" ${getLang() === 'en' ? 'selected' : ''}>English</option></select></label>
      ${ads.canShowPrivacyOptions() ? `<button class="btn ghost" data-act="privacy">🔒 ${t('privacy')}</button>` : ''}
      <button class="btn ghost danger" data-act="reset">🗑️ ${t('reset')}</button>
      <p class="small center">Purrzle v1.0</p>
    </main>`;
  $app.onchange = (e) => {
    if (e.target.dataset.k) { save[e.target.dataset.k] = e.target.checked; setSound(save.sound); persist(); sfx.tap(); }
    if ('lang' in e.target.dataset) { save.lang = e.target.value; setLang(save.lang); persist(); renderSettings(); }
  };
  $app.onclick = (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'back') go('home');
    if (act === 'privacy') ads.showPrivacyOptions();
    if (act === 'reset' && confirm(t('resetQ'))) { reset(); setSound(true); go('home'); }
  };
}

// ─── Game ───────────────────────────────────────────────────────────────────
let G = null;
let timerId = null;
function stopTimer() { clearInterval(timerId); timerId = null; }

function renderGame({ mode, level }) {
  backHandler = () => go(mode === 'daily' ? 'home' : 'levels');
  const n = mode === 'daily' ? 8 : sizeFor(level);
  const p = mode === 'daily'
    ? generate(n, dailySeed())
    : (() => { const zones = [...LEVELS[level - 1]].map((c) => parseInt(c, 36)); return { zones, solution: solve(n, zones, 1).solution }; })();
  G = {
    mode, level, n, zones: p.zones, solution: p.solution,
    marks: new Uint8Array(n * n), // 0 empty, 1 ✕, 2 cat
    auto: new Uint8Array(n * n), // auto ✕ counters
    hinted: new Set(), history: [], hintsUsed: 0, start: Date.now(), done: false,
  };
  document.body.style.setProperty('--bg', mode === 'daily' ? '#FFF4E0' : WORLD_BG[worldOf(level)]);
  $app.innerHTML = `
    <header class="top"><button class="icon-btn" data-act="back">←</button>
      <div class="title">${mode === 'daily' ? `📅 ${t('daily')}` : `${t('level')} ${level}`}<small class="timer">0:00</small></div>${coinsChip()}</header>
    <main class="game">
      ${mode === 'level' && level === 1 ? `<p class="tip">${t('tut1')}</p>` : '<p class="tip empty"></p>'}
      <div class="board-wrap"><div class="board" style="--n:${n}"></div></div>
      <div class="tools">
        <button class="tool" data-act="undo"><span>↶</span>${t('undo')}</button>
        <button class="tool" data-act="clear"><span>⟲</span>${t('clear')}</button>
        <button class="tool hint" data-act="hint"><span>💡</span>${t('hint')}<em class="badge">${save.hints || '▶'}</em></button>
      </div>
    </main>`;
  buildBoard();
  timerId = setInterval(() => { const el = $app.querySelector('.timer'); if (el && !G.done) el.textContent = fmtTime(Date.now() - G.start); }, 500);
  $app.onclick = (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;
    sfx.tap();
    if (act === 'back') backHandler();
    if (act === 'undo') undo();
    if (act === 'clear') clearBoard();
    if (act === 'hint') useHint();
  };
  if (!save.tutorialSeen) showHowTo();
}

function buildBoard() {
  const { n, zones } = G;
  const board = $app.querySelector('.board');
  const cells = [];
  for (let i = 0; i < n * n; i++) {
    const x = i % n, y = (i / n) | 0;
    const z = zones[i];
    const b = [
      y === 0 || zones[i - n] !== z ? 't' : '',
      x === n - 1 || zones[i + 1] !== z ? 'r' : '',
      y === n - 1 || zones[i + n] !== z ? 'b' : '',
      x === 0 || zones[i - 1] !== z ? 'l' : '',
    ].join(' ');
    cells.push(`<div class="cell ${b}" data-i="${i}" style="--z:${ZONE_COLORS[z]}"></div>`);
  }
  board.innerHTML = cells.join('');
  attachInput(board);
  paint();
}

function attachInput(board) {
  let drag = null;
  const cellAt = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.cell');
    return el && board.contains(el) ? +el.dataset.i : -1;
  };
  board.addEventListener('pointerdown', (e) => {
    if (G.done) return;
    const i = cellAt(e);
    if (i < 0) return;
    e.preventDefault();
    drag = { start: i, moved: false, mode: G.marks[i] === 1 ? 'erase' : G.marks[i] === 0 ? 'x' : null, touched: new Set([i]), snapshot: G.marks.slice() };
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || !drag.mode) return;
    const i = cellAt(e);
    if (i < 0 || drag.touched.has(i)) return;
    if (!drag.moved) { drag.moved = true; applyDrag(drag.start, drag.mode); }
    drag.touched.add(i);
    applyDrag(i, drag.mode);
  });
  const end = () => {
    if (!drag) return;
    if (!drag.moved) cycle(drag.start);
    else { G.history.push(drag.snapshot); paint(); }
    drag = null;
  };
  board.addEventListener('pointerup', end);
  board.addEventListener('pointercancel', end);
  board.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') end(); });
}

function applyDrag(i, mode) {
  if (mode === 'x' && G.marks[i] === 0) { G.marks[i] = 1; sfx.mark(); haptic(); }
  if (mode === 'erase' && G.marks[i] === 1) { G.marks[i] = 0; sfx.mark(); }
  paint();
}

function cycle(i) {
  G.history.push(G.marks.slice());
  const next = (G.marks[i] + 1) % 3;
  G.marks[i] = next;
  G.hinted.delete(i);
  if (next === 2) { sfx.meow(); haptic('medium'); } else { sfx.mark(); haptic(); }
  paint(next === 2 ? i : -1);
  checkWin();
}

function undo() {
  const prev = G.history.pop();
  if (!prev) return;
  G.marks = prev;
  paint();
}

function clearBoard() {
  if (!G.marks.some((m) => m)) return;
  G.history.push(G.marks.slice());
  G.marks.fill(0);
  G.hinted.clear();
  paint();
}

function neighbors(i, j, n) {
  const xi = i % n, yi = (i / n) | 0, xj = j % n, yj = (j / n) | 0;
  return Math.abs(xi - xj) <= 1 && Math.abs(yi - yj) <= 1;
}

function computeState() {
  const { n, zones, marks } = G;
  const cats = [];
  for (let i = 0; i < n * n; i++) if (marks[i] === 2) cats.push(i);
  const bad = new Set();
  for (let a = 0; a < cats.length; a++) for (let b = a + 1; b < cats.length; b++) {
    const i = cats[a], j = cats[b];
    if (i % n === j % n || ((i / n) | 0) === ((j / n) | 0) || zones[i] === zones[j] || neighbors(i, j, n)) { bad.add(i); bad.add(j); }
  }
  // auto ✕: cells blocked by a placed cat
  const blocked = new Uint8Array(n * n);
  if (save.autoX) for (const c of cats) for (let j = 0; j < n * n; j++) {
    if (j !== c && (j % n === c % n || ((j / n) | 0) === ((c / n) | 0) || zones[j] === zones[c] || neighbors(c, j, n))) blocked[j] = 1;
  }
  // groups (rows/cols/zones) with every cell crossed out → dead end
  const deadCells = new Set();
  const isX = (i) => marks[i] === 1 || (marks[i] === 0 && blocked[i]);
  const groups = [];
  for (let k = 0; k < n; k++) {
    groups.push([...Array(n).keys()].map((c) => k * n + c));
    groups.push([...Array(n).keys()].map((r) => r * n + k));
    groups.push(zones.map((z, i) => (z === k ? i : -1)).filter((i) => i >= 0));
  }
  for (const g of groups) if (g.every(isX)) g.forEach((i) => deadCells.add(i));
  return { cats, bad, blocked, deadCells };
}

function paint(popIdx = -1) {
  const { n, marks } = G;
  const st = computeState();
  G.state = st;
  const cells = $app.querySelectorAll('.cell');
  const skinHtml = catSVG(save.skin);
  for (let i = 0; i < n * n; i++) {
    const el = cells[i];
    const m = marks[i];
    const want = m === 2 ? 'cat' : m === 1 ? 'x' : st.blocked[i] ? 'ax' : '';
    if (el.dataset.s !== want) {
      el.dataset.s = want;
      el.innerHTML = m === 2 ? skinHtml : m === 1 || st.blocked[i] ? '<span class="x">✕</span>' : '';
    }
    el.classList.toggle('bad', st.bad.has(i));
    el.classList.toggle('dead', st.deadCells.has(i));
    el.classList.toggle('hinted', G.hinted.has(i));
    if (i === popIdx) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  }
  if (st.bad.size && popIdx >= 0 && st.bad.has(popIdx)) { sfx.error(); haptic('error'); }
}

function checkWin() {
  const { cats, bad } = G.state;
  if (cats.length !== G.n || bad.size) return;
  G.done = true;
  stopTimer();
  const elapsed = Date.now() - G.start;
  setTimeout(() => celebrate(elapsed), 250);
}

function useHint() {
  if (G.done) return;
  if (save.hints <= 0) return offerHints();
  const { n, marks, solution, zones } = G;
  const sol = new Set(solution.map((c, r) => r * n + c));
  let target = -1, msg = '';
  // 1. wrong cat
  for (let i = 0; i < n * n && target < 0; i++) if (marks[i] === 2 && !sol.has(i)) { target = i; msg = t('wrongCat'); }
  // 2. ✕ on a solution cell
  for (let i = 0; i < n * n && target < 0; i++) if (marks[i] === 1 && sol.has(i)) { target = i; msg = t('wrongX'); }
  G.history.push(marks.slice());
  if (target >= 0) {
    marks[target] = msg === t('wrongX') ? 2 : 0;
  } else {
    // 3. reveal the cat of the smallest unsolved zone
    const sizes = new Array(n).fill(0);
    zones.forEach((z) => sizes[z]++);
    const cand = [...sol].filter((i) => marks[i] !== 2).sort((a, b) => sizes[zones[a]] - sizes[zones[b]]);
    if (!cand.length) { G.history.pop(); return; }
    target = cand[0];
    marks[target] = 2;
    msg = t('hintPlaced');
  }
  save.hints--; G.hintsUsed++; persist();
  if (marks[target] === 2) G.hinted.add(target);
  sfx.hint(); haptic('medium'); toast(msg);
  $app.querySelector('.badge').textContent = save.hints || '▶';
  paint(target);
  checkWin();
}

function offerHints() {
  const m = modal(`
    <div class="big-ico">💡</div><h2>${t('noHints')}</h2><p>${t('getHint')}</p>
    <button class="btn primary" data-a="ad">🎬 ${t('watchAd')} → +1 💡</button>
    <button class="btn" data-a="buy">3 💡 = 60 <span class="coin-ico"></span></button>
    <button class="btn ghost" data-a="close">${t('close')}</button>`);
  m.onclick = async (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    if (a === 'close') return m.close();
    if (a === 'buy') {
      if (save.coins < 60) return toast(t('notEnough'));
      save.coins -= 60; save.hints += 3;
    }
    if (a === 'ad') {
      if (!(await ads.showRewarded())) return toast(t('adUnavailable'));
      save.hints += 1;
    }
    persist();
    document.querySelectorAll('.coin-count').forEach((el) => { el.textContent = save.coins; });
    $app.querySelector('.badge').textContent = save.hints;
    m.close();
    useHint();
  };
}

function celebrate(elapsed) {
  const { mode, level, n } = G;
  sfx.win(); haptic('success'); confetti();
  $app.querySelector('.board').classList.add('won');
  const stars = G.hintsUsed === 0 ? 3 : G.hintsUsed === 1 ? 2 : 1;
  let reward;
  let extra = '';
  if (mode === 'daily') {
    const first = save.daily.last !== todayKey();
    if (first) {
      save.daily.streak = save.daily.last === yesterdayKey() ? save.daily.streak + 1 : 1;
      save.daily.best = Math.max(save.daily.best, save.daily.streak);
      save.daily.last = todayKey();
    }
    reward = first ? 50 + Math.min(save.daily.streak, 10) * 10 : 0;
    extra = `<p class="streak">🔥 ${t('streak')}: <b>${save.daily.streak}</b> ${t('days')}</p>`;
  } else {
    const prev = save.stars[level] || 0;
    reward = prev ? (stars > prev ? 5 : 2) : 5 + n * 2 + stars * 3;
    save.stars[level] = Math.max(prev, stars);
    if (level === save.level && save.level < MAX_LEVEL + 1) save.level = level + 1;
  }
  save.wins++;
  persist();
  const title = stars === 3 ? t('perfect') : stars === 2 ? t('great') : t('good');
  const m = modal(`
    <div class="win-cat">${catSVG(save.skin, 'dance')}</div>
    <h2>${mode === 'daily' ? t('solved') : title}</h2>
    ${mode === 'level' ? `<div class="stars">${[1, 2, 3].map((s) => `<span class="${s <= stars ? 'on' : ''}" style="animation-delay:${s * 0.15}s">★</span>`).join('')}</div>` : ''}
    <p class="small">${t('time')}: ${fmtTime(elapsed)}</p>
    ${extra}
    ${reward ? `<div class="reward">+${reward} <span class="coin-ico"></span></div>
      <button class="btn daily" data-a="double">🎬 ${t('double')} (+${reward})</button>` : ''}
    <button class="btn primary" data-a="next">${mode === 'daily' || level >= MAX_LEVEL ? t('home') : `${t('next')} →`}</button>`, { cls: 'win' });
  if (reward) setTimeout(() => addCoins(reward, m.querySelector('.reward')), 500);
  m.onclick = async (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'double') {
      const b = e.target.closest('button');
      b.disabled = true;
      if (await ads.showRewarded()) { addCoins(reward, b); b.remove(); } else { b.disabled = false; toast(t('adUnavailable')); }
    }
    if (a === 'next') {
      await ads.maybeInterstitial(mode === 'daily' ? 99 : level);
      if (mode === 'daily' || level >= MAX_LEVEL) go('home');
      else go('game', { mode: 'level', level: level + 1 });
    }
  };
}

// ─── Boot ───────────────────────────────────────────────────────────────────
async function boot() {
  await load();
  setLang(save.lang || detectLang());
  setSound(save.sound);
  ads.setAdsRemoved(save.noAds);
  ads.setBannerHeightListener((px) => document.body.style.setProperty('--banner-h', `${px}px`));
  go('home');
  if (native) {
    App.addListener('backButton', () => {
      const m = document.querySelector('.modal-wrap');
      if (m) m.close(); else backHandler?.();
    });
    try {
      const { StatusBar, Style } = await import('@capacitor/status-bar');
      await StatusBar.setStyle({ style: Style.Light });
    } catch { /* optional */ }
    try { const { SplashScreen } = await import('@capacitor/splash-screen'); await SplashScreen.hide(); } catch { /* optional */ }
  }
  await ads.initAds();
  ads.showBanner();
}

document.addEventListener('contextmenu', (e) => e.preventDefault());
boot();

// exposed for automated UI tests
window.__purrzle = { get G() { return G; }, go };
