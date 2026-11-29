/* 바위 — 시지프의 언덕
 * 1. 회의  : 바위는 정상에 닿는 순간 다시 굴러떨어진다.
 * 2. 탐구  : 내려가는 길에 풍경·흔적·문장이 놓여 있다.
 * 3. 상상  : 돌아올 때마다 바위에 무늬를 새겨 '나의 바위'로 만든다.
 * 4. 실천  : 혼자 바위를 미는 낯선 이를 함께 밀어 준다. (『페스트』의 연대)
 */
(() => {
'use strict';

const $ = (s) => document.querySelector(s);
const canvas = $('#game');
const ctx = canvas.getContext('2d');

// ---------- 세계 ----------
const START_X = 160;
const SUMMIT_X = 2400;
const PLATEAU = 140;
const R = 34;
const SAVE_KEY = 'sisyphus-rock-v1';
const FB_KEY = 'sisyphus-rock-feedback-v1';

// ---------- 문장 ----------
const SOMEONE = '— 이름 모를 누군가의 흔적';
const POOL = [
  { t: '산꼭대기를 향한 투쟁, 그것만으로도 인간의 마음을 채우기에 충분하다.', s: '카뮈, 『시지프 신화』', k: 'stone' },
  { t: '부조리는 묻는 인간과, 이유 없이 침묵하는 세계가 마주하는 곳에서 태어난다.', s: '카뮈, 『시지프 신화』', k: 'stone' },
  { t: '숨을 돌리는 이 시간, 그의 불행처럼 어김없이 되돌아오는 이 시간은 의식의 시간이다.', s: '카뮈, 『시지프 신화』', k: 'stone' },
  { t: '이 바위의 알갱이 하나하나, 어둠 가득한 산의 광물 조각 하나하나가 그 자체로 하나의 세계다.', s: '카뮈, 『시지프 신화』', k: 'stone' },
  { t: '그의 운명은 그의 것이다. 그의 바위는 그의 것이다.', s: '카뮈, 『시지프 신화』', k: 'stone' },
  { t: '나는 반항한다, 그러므로 우리는 존재한다.', s: '카뮈, 『반항하는 인간』', k: 'stone' },
  { t: '여기서 잠깐 쉬었다. 바람이 좋았다.', s: SOMEONE, k: 'cairn' },
  { t: '어제보다 열 걸음 더 갔다. 그래 봐야 똑같이 굴러떨어졌지만.', s: SOMEONE, k: 'foot' },
  { t: '이 꽃은 매번 같은 자리에 핀다. 나도 매번 여기서 멈춘다.', s: SOMEONE, k: 'flower' },
  { t: '왜 미는지는 모르겠다. 다만 미는 동안은 내가 여기 있다.', s: SOMEONE, k: 'stone' },
  { t: '바위에 이름을 붙였다. 조금 덜 무거워졌다.', s: SOMEONE, k: 'scarf' },
  { t: '목표가 없다는 건, 모든 걸음이 도착이라는 뜻일지도.', s: SOMEONE, k: 'cairn' },
  { t: '오늘 처음으로 하늘을 올려다봤다.', s: SOMEONE, k: 'flower' },
  { t: '발자국이 겹친다. 이 길을 걷는 게 나만은 아니었다.', s: SOMEONE, k: 'foot' },
  { t: '포기하지 않은 게 아니다. 그냥 다시 시작했을 뿐이다.', s: SOMEONE, k: 'scarf' },
  { t: '내려가는 길이 더 길게 느껴진다. 생각할 시간이 많아서.', s: SOMEONE, k: 'foot' },
  { t: '정상의 풍경은 3초였다. 그 3초 때문에 오는 건 아니다.', s: SOMEONE, k: 'cairn' },
  { t: '누군가 이 돌을 쌓았다. 나도 하나 얹고 간다.', s: SOMEONE, k: 'cairn' },
];
const PLAGUE = [
  { t: '페스트와 싸우는 유일한 방법은 성실함입니다.', s: '카뮈, 『페스트』' },
  { t: '혼자서만 행복하다는 건 부끄러운 일일지도 모르지요.', s: '카뮈, 『페스트』' },
  { t: '인간에게는 경멸할 것보다 감탄할 것이 더 많다.', s: '카뮈, 『페스트』' },
  { t: '나는 영웅이 되는 데엔 관심이 없어요. 내 관심은 인간이 되는 겁니다.', s: '카뮈, 『페스트』' },
];
const FALL_LINES = ['바위는 또 굴러떨어졌다.', '다시.', '정상은 언제나 잠깐이다.', '그래도, 내려간다.', '무엇이 달라졌는가?', '바위는 같다. 나는 같은가?'];

const PATTERNS = [
  { id: 'stripes', name: '줄무늬' }, { id: 'dots', name: '점' }, { id: 'spiral', name: '소용돌이' },
  { id: 'veins', name: '실금' }, { id: 'stars', name: '별' }, { id: 'ring', name: '고리' },
];
const COLORS = ['#d1495b', '#edae49', '#f4e3b2', '#66a182', '#00798c', '#3d5a80', '#9b5de5', '#ffffff'];

// 하루의 빛: 오를 때 반나절, 내려올 때 반나절씩 흐른다.
const PALETTES = [
  { top: '#f4c7a1', bot: '#fbeee0', far: '#e3bfa3', near: '#c99d82', ground: '#6e4f3a', path: '#a07a5c' }, // 새벽
  { top: '#8ec5e6', bot: '#eaf5fa', far: '#b7cfd9', near: '#8fb0a9', ground: '#5f6b4e', path: '#8e9a73' }, // 낮
  { top: '#f0b46e', bot: '#fde7c4', far: '#e2b48a', near: '#c48f68', ground: '#6b4a33', path: '#9b7352' }, // 오후
  { top: '#5b4b7a', bot: '#e8836b', far: '#a2667a', near: '#7a4e66', ground: '#3e2c3a', path: '#6a4a5a' }, // 해질녘
  { top: '#141a33', bot: '#34406b', far: '#2b3558', near: '#222a47', ground: '#151a2c', path: '#2e3656' }, // 밤
  { top: '#2c3557', bot: '#a3a6c4', far: '#6e7397', near: '#545a7c', ground: '#2c2f45', path: '#4a4f6e' }, // 동트기 전
];

// ---------- 저장 ----------
function defaults() {
  return { cycle: 0, layers: [], found: [], helped: 0, name: '', mine: [], seen: {}, marks: [] };
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    return d ? Object.assign(defaults(), d) : defaults();
  } catch (e) { return defaults(); }
}
let S = load();
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 저장 불가 환경 */ } }

// ---------- 유틸 ----------
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (n) => rng(Math.imul(n | 0, 2654435761) ^ 0x9e3779b9)();
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mixHex(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
}
function lum(h) { const [r, g, b] = hexRgb(h); return 0.299 * r + 0.587 * g + 0.114 * b; }

// ---------- 지형 ----------
function rise(x) { const t = x - 220; return t * 0.32 + Math.sin(t * 0.006) * 18 + Math.sin(t * 0.017) * 6; }
function heightAt(x) {
  if (x <= 220) return 0;
  if (x <= SUMMIT_X) return rise(x);
  if (x <= SUMMIT_X + PLATEAU) return rise(SUMMIT_X);
  return rise(SUMMIT_X) - (x - SUMMIT_X - PLATEAU) * 1.4;
}
const gy = (x) => -heightAt(x);

// ---------- 화면 ----------
let W = 0, H = 0, DPR = 1, SCALE = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  SCALE = clamp(Math.min(H / 760, W / 1000), 0.45, 1.3);
}
window.addEventListener('resize', resize);
resize();

const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('is-touch');

// ---------- 상태 ----------
let phase = 'intro';   // intro, push, atop, fall, descend, modal
let paused = true;
let phaseT = 0, time = 0, idleT = 0;
const player = { x: START_X - R - 10, face: 1, walk: 0, lean: 0.3 };
const boulder = { x: START_X, rot: 0, vx: 0, rolling: false };
const cam = { x: START_X + 120, y: -40 };
let traces = [];
let stranger = null;
let ally = null;
let helping = false;
let skyT = S.cycle;
let darkness = 0;

const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.65, r: Math.random() * 1.4 + 0.3, p: Math.random() * 6 }));
const clouds = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * 1600, y: 0.08 + Math.random() * 0.25, s: 0.6 + Math.random() * 0.8, v: 6 + Math.random() * 10, i }));

// ---------- 입력 ----------
const keys = { left: false, right: false, act: false };
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'act', KeyE: 'act' };
function isTyping(e) { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'); }
window.addEventListener('keydown', (e) => {
  if (isTyping(e)) return;
  if (e.code === 'Escape') { closeJournal(); return; }
  const k = KEYMAP[e.code];
  if (k) { keys[k] = true; e.preventDefault(); }
});
window.addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
window.addEventListener('blur', () => { keys.left = keys.right = keys.act = false; });

function bindHold(el, k) {
  const on = (e) => { e.preventDefault(); keys[k] = true; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (_) { /* noop */ } };
  const off = () => { keys[k] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointercancel', off);
  el.addEventListener('lostpointercapture', off);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
bindHold($('#t-left'), 'left');
bindHold($('#t-right'), 'right');
bindHold($('#t-help'), 'act');

// ---------- UI ----------
function updateHUD() {
  $('#st-cycle').textContent = S.cycle;
  $('#st-found').textContent = S.found.length;
  $('#st-helped').textContent = S.helped;
}

let chapterTimer = 0;
function chapter(key, num, title, sub) {
  if (S.seen[key]) return;
  S.seen[key] = true; save();
  const el = $('#chapter');
  el.querySelector('.ch-num').textContent = num;
  el.querySelector('.ch-title').textContent = title;
  el.querySelector('.ch-sub').textContent = sub;
  el.classList.add('show');
  clearTimeout(chapterTimer);
  chapterTimer = setTimeout(() => el.classList.remove('show'), 4800);
}

let questionTimer = 0;
function showQuestion(text) {
  const el = $('#question');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(questionTimer);
  questionTimer = setTimeout(() => el.classList.remove('show'), text.length > 12 ? 5200 : 3200);
}

const toastQ = [];
let toastBusy = false;
function toast(item) { toastQ.push(item); if (!toastBusy) nextToast(); }
function nextToast() {
  const it = toastQ.shift();
  const el = $('#toast');
  if (!it) { toastBusy = false; return; }
  toastBusy = true;
  el.innerHTML = `<p>${esc(it.t)}</p>${it.s ? `<span>${esc(it.s)}</span>` : ''}`;
  el.classList.add('show');
  setTimeout(() => { el.classList.remove('show'); setTimeout(nextToast, 700); }, Math.max(3800, it.t.length * 120));
}

let hintText = '';
function setHint(t) {
  if (t === hintText) return;
  hintText = t;
  const el = $('#hint');
  if (t) { el.textContent = t; el.classList.add('show'); } else el.classList.remove('show');
}

let inkDark = null;
function setInk() {
  const dark = darkness > 0.3;
  if (dark === inkDark) return;
  inkDark = dark;
  const st = document.documentElement.style;
  st.setProperty('--ink', dark ? '#f3ede2' : '#2a211e');
  st.setProperty('--ink-shadow', dark ? 'rgba(10,10,20,.7)' : 'rgba(255,245,230,.6)');
}

// ---------- 흐름 ----------
function startGame() {
  $('#intro').classList.remove('show');
  $('#hud').classList.remove('hidden');
  if (isTouch) $('#touch').classList.remove('hidden');
  paused = false;
  boulder.x = START_X; boulder.rolling = false; boulder.vx = 0;
  startPush();
  cam.x = player.x + 120; cam.y = gy(cam.x) - 30;
  chapter('1', 'Ⅰ', '회의', '바위를 산 정상까지 밀어 올려라.');
}

function startPush() {
  phase = 'push'; phaseT = 0; idleT = 0;
  player.x = boulder.x - R - 10; player.face = 1;
  if (ally && !ally.shown) {
    ally.shown = true;
    toast({ t: '당신이 도왔던 이가 곁에서 함께 민다.', s: '' });
  }
}

function beginDescend() {
  phase = 'descend'; phaseT = 0;
  makeTraces();
  if (S.cycle >= 2 && !stranger && (!S.seen['4'] || Math.random() < 0.7)) spawnStranger();
  if (!S.seen['2']) setTimeout(() => chapter('2', 'Ⅱ', '탐구', '내려가는 길. 이번에는 서두르지 않아도 된다.'), 3200);
}

function arrive() {
  phase = 'modal';
  keys.left = keys.right = keys.act = false;
  openCustom();
}

function makeTraces() {
  traces = [];
  const n = Math.min(3 + Math.floor(S.cycle / 2), 5);
  const lo = 420, hi = SUMMIT_X - 120;
  const used = new Set();
  const foundSet = new Set(S.found.map((f) => f.t));
  for (let i = 0; i < n; i++) {
    const x = lo + (hi - lo) * (i + 0.5) / n + rand(-90, 90);
    let item;
    // 지난날의 내가 남긴 문장(직전에 쓴 것은 제외)
    const olderMine = S.mine.slice(0, -1);
    if (i === n - 1 && olderMine.length && Math.random() < 0.85) {
      item = { t: pick(olderMine), s: '— 지난날의 나', k: 'mine', c: S.layers.length ? S.layers[S.layers.length - 1].color : '#edae49' };
    } else {
      let cands = POOL.filter((p) => !foundSet.has(p.t) && !used.has(p.t));
      if (!cands.length) cands = POOL.filter((p) => !used.has(p.t));
      item = pick(cands);
    }
    used.add(item.t);
    traces.push({ x, t: item.t, s: item.s, k: item.k, c: item.c, found: false, seed: (Math.random() * 1e9) | 0 });
  }
}

function spawnStranger() {
  const r = rng((Math.random() * 1e9) | 0);
  const layers = [];
  const n = 2 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    layers.push({ p: PATTERNS[Math.floor(r() * PATTERNS.length)].id, color: COLORS[Math.floor(r() * COLORS.length)], seed: (r() * 1e9) | 0, ang: r() * 6.28 });
  }
  const x = rand(700, SUMMIT_X - 700);
  stranger = {
    x, base: x, prog: 0, state: 'struggle', t: 0, walk: 0, lean: 0.8, alpha: 1, layers,
    quote: PLAGUE[S.helped % PLAGUE.length],
    color: pick(['#8a4f3d', '#3f6b63', '#5b4a7a', '#7a6a3d']),
  };
}

function finishHelp() {
  const st = stranger;
  st.state = 'thanks';
  helping = false;
  S.helped++;
  if (!S.found.some((f) => f.t === st.quote.t)) S.found.push({ t: st.quote.t, s: st.quote.s });
  save(); updateHUD();
  toast({ t: '“고마워요.”', s: '— 함께 바위를 민 낯선 이' });
  toast({ t: st.quote.t, s: st.quote.s });
  ally = { left: 750, shown: false, color: st.color, alpha: 0 };
}

function discover(tr) {
  tr.found = true;
  if (!S.found.some((f) => f.t === tr.t)) S.found.push({ t: tr.t, s: tr.s });
  S.marks.push({ x: Math.round(tr.x), k: tr.k, c: tr.c || null, seed: tr.seed });
  if (S.marks.length > 60) S.marks.shift();
  save(); updateHUD();
  toast({ t: tr.t, s: tr.s });
}

// ---------- 업데이트 ----------
function update(dt) {
  time += dt;
  if (!paused) {
    phaseT += dt;
    if (phase === 'push') updatePush(dt);
    else if (phase === 'atop') updateAtop();
    else if (phase === 'fall') updateFall();
    else if (phase === 'descend') updateDescend(dt);
    updateBoulder(dt);
    updateStranger(dt);
    if (ally) ally.alpha = lerp(ally.alpha, (phase === 'push' && ally.left > 0) ? 0.6 : 0, 1 - Math.exp(-dt * 2));
    if (ally && ally.left <= 0 && ally.alpha < 0.02) ally = null;
  }

  // 카메라
  const tx = (phase === 'push' || phase === 'atop' || phase === 'intro') ? player.x + 120 : player.x - 60;
  const k = 1 - Math.exp(-dt * 3);
  cam.x = lerp(cam.x, tx, k);
  cam.y = lerp(cam.y, gy(cam.x) - 30, k);

  // 하늘
  const span = SUMMIT_X - START_X;
  let target;
  if (phase === 'push' || phase === 'atop' || phase === 'intro') target = S.cycle + clamp((boulder.x - START_X) / span, 0, 1) * 0.5;
  else target = (S.cycle - 1) + 0.5 + clamp(1 - (player.x - START_X) / span, 0, 1) * 0.5;
  skyT = lerp(skyT, target, 1 - Math.exp(-dt * 2));

  updateHints();
}

function updatePush(dt) {
  const pushing = keys.right || keys.act;
  let v;
  if (pushing) {
    const effort = 0.78 + 0.22 * Math.sin(time * 5.5);   // 숨 고르듯 들쭉날쭉한 힘
    const boost = (ally && ally.left > 0) ? 1.55 : 1;
    v = 92 * effort * boost;
    if (ally && ally.left > 0) ally.left -= v * dt;
    player.walk += dt * 6.5;
    player.lean = lerp(player.lean, 1, 1 - Math.exp(-dt * 6));
    idleT = 0;
  } else {
    v = boulder.x > START_X ? -55 : 0;           // 손을 놓으면 바위는 미끄러진다
    player.lean = lerp(player.lean, 0.45, 1 - Math.exp(-dt * 4));
    if (v) player.walk -= dt * 3;
    idleT += dt;
  }
  boulder.x = Math.max(START_X, boulder.x + v * dt);
  boulder.rot += (v * dt) / R;
  player.x = boulder.x - R - 10;
  player.face = 1;
  if (boulder.x >= SUMMIT_X) {
    boulder.x = SUMMIT_X;
    phase = 'atop'; phaseT = 0;
  }
}

function updateAtop() {
  boulder.rot = boulder.rot + Math.sin(phaseT * 10) * 0.01;
  player.lean = lerp(player.lean, 0.1, 0.05);
  if (phaseT > 1.5) {
    phase = 'fall'; phaseT = 0;
    boulder.rolling = true; boulder.vx = -40;
    S.cycle++; save(); updateHUD();
    showQuestion(S.cycle === 1 ? '이 게임의 목표는 무엇인가?' : pick(FALL_LINES));
  }
}

function updateFall() {
  player.face = -1;
  player.lean = lerp(player.lean, 0, 0.05);
  if (phaseT > 2.4) beginDescend();
}

function updateDescend(dt) {
  const st = stranger;
  const near = st && st.state === 'struggle' && Math.abs(player.x - st.x) < 90;
  helping = false;
  if (near && keys.act) {
    helping = true;
    st.prog += 88 * dt;
    player.x = st.x - 24;
    player.face = 1;
    player.walk += dt * 6.5;
    player.lean = lerp(player.lean, 1, 1 - Math.exp(-dt * 6));
    if (st.prog >= 380) finishHelp();
    return;
  }
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  player.x = clamp(player.x + dir * 175 * dt, START_X + R + 14, SUMMIT_X + PLATEAU - 24);
  if (dir) { player.face = dir; player.walk += dt * 9; }
  player.lean = lerp(player.lean, 0, 1 - Math.exp(-dt * 6));

  for (const tr of traces) {
    if (!tr.found && Math.abs(player.x - tr.x) < 34) discover(tr);
  }
  if (!boulder.rolling && player.x <= boulder.x + R + 16) arrive();
}

function updateBoulder(dt) {
  if (!boulder.rolling) return;
  boulder.vx = Math.max(boulder.vx - 520 * dt, -950);
  boulder.x += boulder.vx * dt;
  boulder.rot += (boulder.vx * dt) / R;
  if (boulder.x <= START_X) {
    boulder.x = START_X;
    if (boulder.vx < -140) boulder.vx = -boulder.vx * 0.22;
    else { boulder.vx = 0; boulder.rolling = false; }
  }
}

function updateStranger(dt) {
  const st = stranger;
  if (!st) return;
  st.t += dt;
  if (st.state === 'struggle') {
    const wob = helping ? Math.sin(st.t * 3) * 2 : Math.sin(st.t * 1.7) * 12 - 6;
    st.x = st.base + st.prog + wob;
    st.walk += dt * (helping ? 6.5 : 2.5);
    if (phase === 'descend' && Math.abs(player.x - st.x) < 700) {
      chapter('4', 'Ⅳ', '실천', '저 아래, 누군가 혼자 바위를 밀고 있다.');
    }
    // 내 바위를 다시 밀기 시작하면 그 사람은 안개 속으로
    if (phase === 'push') st.state = 'gone';
  } else {
    st.x += 55 * dt;
    st.walk += dt * 5;
    st.alpha -= dt * (st.state === 'gone' ? 0.6 : 0.2);
    if (st.alpha <= 0) stranger = null;
  }
}

function updateHints() {
  if (paused || phase === 'intro' || phase === 'modal') { setHint(''); return; }
  const tHelp = $('#t-help');
  const st = stranger;
  const nearHelp = phase === 'descend' && st && st.state === 'struggle' && Math.abs(player.x - st.x) < 90;
  tHelp.classList.toggle('hidden', !nearHelp);

  if (nearHelp) { setHint(isTouch ? '‘함께 밀기’를 길게 누르세요' : 'E 또는 Space를 길게 눌러 함께 밀기'); return; }
  if (phase === 'push') {
    if (idleT > 2.2) setHint('손을 놓으면 바위는 미끄러져 내려온다');
    else if (S.cycle === 0 && boulder.x < START_X + 500) setHint(isTouch ? '▶ 버튼을 길게 눌러 바위를 미세요' : '→ 또는 Space를 길게 눌러 바위를 미세요');
    else setHint('');
    return;
  }
  if (phase === 'descend') {
    if (S.cycle <= 1 && phaseT < 12) setHint(isTouch ? '◀ 버튼으로 내려가세요 · 빛나는 흔적을 지나쳐 보세요' : '← 로 내려가세요 · 빛나는 흔적을 지나쳐 보세요');
    else setHint('');
    return;
  }
  setHint('');
}

// ---------- 그리기 ----------
function palette(t) {
  const n = PALETTES.length;
  const i = ((Math.floor(t) % n) + n) % n;
  const f = t - Math.floor(t);
  const A = PALETTES[i], B = PALETTES[(i + 1) % n];
  const out = {};
  for (const key in A) out[key] = mixHex(A[key], B[key], f);
  out.topLum = lerp(lum(A.top), lum(B.top), f);
  return out;
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function starShape(c, x, y, s) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const d = i % 2 ? s * 0.45 : s;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath(); c.fill();
}

function drawPattern(c, L, r) {
  const rn = rng(L.seed);
  c.save();
  c.rotate(L.ang || 0);
  c.strokeStyle = L.color; c.fillStyle = L.color;
  c.lineWidth = r * 0.08; c.lineCap = 'round'; c.lineJoin = 'round';
  c.globalAlpha *= 0.9;
  switch (L.p) {
    case 'stripes': {
      const gap = r * 0.34, off = rn() * gap;
      for (let y = -r + off; y < r; y += gap) { c.beginPath(); c.moveTo(-r, y); c.lineTo(r, y); c.stroke(); }
      break;
    }
    case 'dots':
      for (let i = 0; i < 9; i++) {
        const a = rn() * Math.PI * 2, d = Math.sqrt(rn()) * r * 0.85;
        c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, r * (0.06 + rn() * 0.08), 0, Math.PI * 2); c.fill();
      }
      break;
    case 'spiral': {
      c.beginPath();
      const turns = 2.5 + rn();
      for (let i = 0; i <= 100; i++) {
        const t = i / 100, a = t * turns * Math.PI * 2, d = t * r * 0.88;
        const px = Math.cos(a) * d, py = Math.sin(a) * d;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      break;
    }
    case 'veins':
      c.lineWidth = r * 0.045;
      for (let k = 0; k < 4; k++) {
        let x = (rn() - 0.5) * r * 0.4, y = (rn() - 0.5) * r * 0.4, a = rn() * Math.PI * 2;
        c.beginPath(); c.moveTo(x, y);
        for (let s = 0; s < 7; s++) { a += (rn() - 0.5) * 1.2; x += Math.cos(a) * r * 0.18; y += Math.sin(a) * r * 0.18; c.lineTo(x, y); }
        c.stroke();
      }
      break;
    case 'stars':
      for (let i = 0; i < 5; i++) {
        const a = rn() * Math.PI * 2, d = Math.sqrt(rn()) * r * 0.72;
        starShape(c, Math.cos(a) * d, Math.sin(a) * d, r * (0.13 + rn() * 0.08));
      }
      break;
    case 'ring':
      c.lineWidth = r * 0.1;
      c.beginPath(); c.arc((rn() - 0.5) * r * 0.3, (rn() - 0.5) * r * 0.3, r * (0.35 + rn() * 0.35), 0, Math.PI * 2); c.stroke();
      break;
  }
  c.restore();
}

function drawBoulder(c, x, y, r, rot, layers, alpha = 1) {
  c.save();
  c.translate(x, y);
  c.globalAlpha = alpha;
  c.fillStyle = 'rgba(0,0,0,0.18)';
  c.beginPath(); c.ellipse(0, r - 2, r * 0.9, r * 0.18, 0, 0, Math.PI * 2); c.fill();
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#b9b2a6'); g.addColorStop(1, '#5a544e');
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
  c.save();
  c.clip();
  c.rotate(rot);
  // 바위 고유의 결
  c.strokeStyle = 'rgba(40,35,30,0.25)'; c.lineWidth = r * 0.04;
  c.beginPath(); c.arc(r * 0.2, -r * 0.1, r * 0.5, 0.5, 2.2); c.stroke();
  c.beginPath(); c.arc(-r * 0.3, r * 0.3, r * 0.3, 3.5, 5.2); c.stroke();
  for (const L of layers.slice(-12)) drawPattern(c, L, r);
  c.restore();
  const sh = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.2, 0, 0, r * 1.05);
  sh.addColorStop(0, 'rgba(255,255,255,0.14)'); sh.addColorStop(1, 'rgba(0,0,0,0.38)');
  c.fillStyle = sh;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawFigure(x, y, o) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(o.face, 1);
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.strokeStyle = o.color; ctx.fillStyle = o.color;
  ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const lean = o.lean;
  const ang = lean * 0.6;
  const hipX = -lean * 4, hipY = -26 + lean * 2;
  const sh = { x: hipX + Math.sin(ang) * 22, y: hipY - Math.cos(ang) * 22 };
  const head = { x: hipX + Math.sin(ang) * 32, y: hipY - Math.cos(ang) * 32 };
  const s = Math.sin(o.walk);
  // 다리
  for (const sg of [1, -1]) {
    const sw = s * sg;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(hipX + sw * 6 - lean * 5, -12);
    ctx.lineTo(hipX + sw * 11 - lean * 9, 0);
    ctx.stroke();
  }
  // 몸통
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(sh.x, sh.y); ctx.stroke();
  // 팔
  ctx.lineWidth = 4;
  if (o.lean > 0.6) {
    for (const dy of [-2, 3]) {
      ctx.beginPath(); ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x + 8, sh.y + 7 + dy);
      ctx.lineTo(sh.x + 17, sh.y + 2 + dy);
      ctx.stroke();
    }
  } else {
    for (const sg of [1, -1]) {
      const sw = s * sg * (o.moving ? 1 : 0.2);
      ctx.beginPath(); ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x + sw * 6, sh.y + 11);
      ctx.lineTo(sh.x + sw * 9 + 2, sh.y + 20);
      ctx.stroke();
    }
  }
  // 머리
  ctx.beginPath(); ctx.arc(head.x, head.y - 2, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawMark(k, x, alpha, seed, color, glow) {
  const y = gy(x);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (glow) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 3 + x);
    const g = ctx.createRadialGradient(x, y - 18, 2, x, y - 18, 48);
    g.addColorStop(0, `rgba(255,240,200,${0.45 + pulse * 0.3})`);
    g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 18, 48, 0, Math.PI * 2); ctx.fill();
  }
  const r = rng(seed || 1);
  switch (k) {
    case 'stone':
    case 'mine': {
      ctx.fillStyle = '#8f877b';
      rr(ctx, x - 10, y - 32, 20, 34, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(30,25,20,0.4)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const ly = y - 25 + i * 6;
        ctx.beginPath(); ctx.moveTo(x - 6, ly); ctx.lineTo(x - 6 + 6 + r() * 6, ly); ctx.stroke();
      }
      if (k === 'mine') {
        ctx.fillStyle = color || '#edae49';
        ctx.beginPath(); ctx.arc(x, y - 29, 4, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'cairn':
      ctx.fillStyle = '#9c9488';
      ctx.beginPath(); ctx.ellipse(x, y - 5, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a9a195';
      ctx.beginPath(); ctx.ellipse(x + 1, y - 15, 11, 5.5, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b6aea2';
      ctx.beginPath(); ctx.ellipse(x - 1, y - 23, 7, 4, -0.1, 0, Math.PI * 2); ctx.fill();
      break;
    case 'flower': {
      const col = r() < 0.5 ? '#f2c14e' : '#e86a92';
      ctx.strokeStyle = '#4f7a3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - 10, x, y - 20); ctx.stroke();
      ctx.fillStyle = col;
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5 + time * 0.3;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 4.5, y - 21 + Math.sin(a) * 4.5, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#5a3d1e';
      ctx.beginPath(); ctx.arc(x, y - 21, 2.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'foot':
      ctx.fillStyle = 'rgba(30,20,15,0.45)';
      for (let i = 0; i < 5; i++) {
        const fx = x - 30 + i * 15, fy = gy(fx) - 1 + (i % 2 ? -1.5 : 1.5);
        ctx.beginPath(); ctx.ellipse(fx, fy, 4.5, 2, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'scarf': {
      ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 38); ctx.stroke();
      ctx.fillStyle = '#c8553d';
      const w = Math.sin(time * 4 + x) * 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 37);
      ctx.quadraticCurveTo(x - 10, y - 36 + w, x - 22, y - 33 + w);
      ctx.lineTo(x - 20, y - 26 + w);
      ctx.quadraticCurveTo(x - 9, y - 29 - w, x, y - 29);
      ctx.closePath(); ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function drawRange(par, base, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  const lift = heightAt(cam.x) * par * 0.35 * SCALE;
  for (let sx = 0; sx <= W + 10; sx += 10) {
    const wx = ((sx - W * 0.4) / SCALE) * 0.6 + cam.x * par;
    const h = amp * (0.55 + 0.28 * Math.sin(wx * 0.0035 + seed) + 0.17 * Math.sin(wx * 0.0091 + seed * 1.7));
    ctx.lineTo(sx, H * base - h * SCALE + lift);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

function draw() {
  const P = palette(skyT);
  darkness = clamp(1 - P.topLum / 110, 0, 1);
  setInk();

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, P.top); sky.addColorStop(1, P.bot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // 별
  if (darkness > 0.05) {
    ctx.fillStyle = '#fff';
    for (const s of stars) {
      ctx.globalAlpha = darkness * (0.5 + 0.5 * Math.sin(time * 1.5 + s.p));
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // 해 / 달
  const orbX = W * 0.78, orbY = H * 0.2;
  const og = ctx.createRadialGradient(orbX, orbY, 4, orbX, orbY, 90);
  og.addColorStop(0, darkness > 0.4 ? 'rgba(240,240,255,0.95)' : 'rgba(255,250,235,0.95)');
  og.addColorStop(0.3, darkness > 0.4 ? 'rgba(240,240,255,0.25)' : 'rgba(255,245,220,0.35)');
  og.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = og;
  ctx.beginPath(); ctx.arc(orbX, orbY, 90, 0, Math.PI * 2); ctx.fill();

  // 구름
  ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.3 * (1 - darkness)})`;
  for (const c of clouds) {
    const span = W + 400;
    const cx = (((c.x + time * c.v - cam.x * 0.05) % span) + span) % span - 200;
    const cy = H * c.y;
    const s = c.s * SCALE;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.moveTo(cx + 70 * s, cy - 10 * s);
    ctx.ellipse(cx + 30 * s, cy - 10 * s, 40 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.moveTo(cx - 5 * s, cy - 4 * s);
    ctx.ellipse(cx - 35 * s, cy - 4 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRange(0.12, 0.62, 300, P.far, 1.3);
  drawRange(0.3, 0.8, 240, P.near, 4.1);

  // ---- 월드 ----
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, DPR * (W * 0.4 - cam.x * SCALE), DPR * (H * 0.68 - cam.y * SCALE));
  const leftW = cam.x - (W * 0.4) / SCALE - 40;
  const rightW = cam.x + (W * 0.6) / SCALE + 40;

  // 땅
  ctx.fillStyle = P.ground;
  ctx.beginPath();
  ctx.moveTo(leftW, gy(leftW));
  for (let x = leftW; x <= rightW; x += 10) ctx.lineTo(x, gy(x));
  ctx.lineTo(rightW, gy(rightW));
  ctx.lineTo(rightW, gy(leftW) + 3000);
  ctx.lineTo(leftW, gy(leftW) + 3000);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.path; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(leftW, gy(leftW));
  for (let x = leftW; x <= rightW; x += 10) ctx.lineTo(x, gy(x));
  ctx.stroke();

  // 자갈, 풀
  const step = 37;
  for (let i = Math.floor(leftW / step); i * step < rightW; i++) {
    const h = hash(i);
    const x = i * step + h * 20;
    const y = gy(x);
    if (h < 0.25) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath(); ctx.ellipse(x, y + 1, 4 + h * 10, 2.5 + h * 4, 0, Math.PI, 0); ctx.fill();
    } else if (h < 0.55) {
      ctx.strokeStyle = P.path; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 7);
      ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 9);
      ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 6);
      ctx.stroke();
    }
  }

  // 정상 표시
  if (SUMMIT_X + 60 > leftW && SUMMIT_X < rightW) {
    const fx = SUMMIT_X + 70, fy = gy(fx);
    ctx.strokeStyle = P.path; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 50); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.moveTo(fx, fy - 50); ctx.lineTo(fx + 20 + Math.sin(time * 3) * 2, fy - 44); ctx.lineTo(fx, fy - 38); ctx.fill();
  }

  // 지난 흔적들 (산에 쌓이는 의미)
  for (const m of S.marks) {
    if (m.x < leftW - 40 || m.x > rightW + 40) continue;
    drawMark(m.k, m.x, 0.85, m.seed, m.c, false);
  }
  // 이번 내려가는 길의 흔적
  const showTraces = phase === 'descend' || phase === 'fall';
  for (const tr of traces) {
    if (tr.found || tr.x < leftW - 40 || tr.x > rightW + 40) continue;
    drawMark(tr.k, tr.x, showTraces ? 1 : 0.35, tr.seed, tr.c, showTraces);
  }

  const figColor = darkness > 0.45 ? '#e6dfd0' : '#231a18';

  // 낯선 이
  if (stranger) {
    const st = stranger;
    const bx = st.x + R + 10;
    drawBoulder(ctx, bx, gy(bx) - R + 2, R, (bx - st.base) / R, st.layers, st.alpha);
    drawFigure(st.x, gy(st.x), { face: 1, lean: st.state === 'struggle' ? 1 : 0.9, walk: st.walk, color: st.color, alpha: st.alpha });
  }

  // 나의 바위
  drawBoulder(ctx, boulder.x, gy(boulder.x) - R + 2, R, boulder.rot, S.layers);

  // 함께 미는 이(지난번 도왔던 사람)
  if (ally && ally.alpha > 0.01) {
    const ax = player.x - 14;
    drawFigure(ax, gy(ax), { face: 1, lean: 1, walk: player.walk + 1.3, color: ally.color, alpha: ally.alpha });
  }

  // 나
  const moving = phase === 'descend' && (keys.left || keys.right);
  drawFigure(player.x, gy(player.x), { face: player.face, lean: player.lean, walk: player.walk, color: figColor, moving });

  // 이름
  if (S.name && (phase === 'push' || phase === 'intro')) {
    ctx.fillStyle = darkness > 0.45 ? 'rgba(240,235,225,0.8)' : 'rgba(30,22,20,0.7)';
    ctx.font = '600 13px "Noto Serif KR", serif';
    ctx.textAlign = 'center';
    ctx.fillText(S.name, boulder.x, gy(boulder.x) - R * 2 - 10);
  }
}

// ---------- 상상: 꾸미기 ----------
let pending = null;
function newPending() {
  return {
    p: PATTERNS[Math.floor(Math.random() * PATTERNS.length)].id,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    seed: (Math.random() * 1e9) | 0,
    ang: Math.random() * 6.28,
  };
}
function buildPickers() {
  const cw = $('#colors');
  cw.innerHTML = '';
  COLORS.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button'; b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', c);
    b.onclick = () => { pending.color = c; syncPickers(); };
    cw.appendChild(b);
  });
  const pw = $('#patterns');
  pw.innerHTML = '';
  PATTERNS.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id;
    b.onclick = () => { pending.p = p.id; pending.seed = (Math.random() * 1e9) | 0; syncPickers(); };
    pw.appendChild(b);
  });
}
function syncPickers() {
  document.querySelectorAll('#colors button').forEach((b) => b.classList.toggle('sel', b.dataset.c === pending.color));
  document.querySelectorAll('#patterns button').forEach((b) => b.classList.toggle('sel', b.dataset.p === pending.p));
}
function openCustom() {
  pending = newPending();
  syncPickers();
  $('#rock-name').value = S.name || '';
  $('#my-line').value = '';
  $('#custom').classList.add('show');
  S.seen['3'] = true; save();
}
function closeCustom(carve) {
  if (carve && pending) S.layers.push(pending);
  S.name = $('#rock-name').value.trim().slice(0, 16);
  const line = $('#my-line').value.trim().slice(0, 60);
  if (line) { S.mine.push(line); if (S.mine.length > 12) S.mine.shift(); }
  save();
  $('#custom').classList.remove('show');
  pending = null;
  startPush();
}
$('#btn-carve').onclick = () => closeCustom(true);
$('#btn-skip').onclick = () => closeCustom(false);

function drawPreview() {
  const pc = $('#preview');
  const c = pc.getContext('2d');
  c.clearRect(0, 0, pc.width, pc.height);
  const layers = pending ? S.layers.concat([pending]) : S.layers;
  drawBoulder(c, pc.width / 2, pc.height / 2, pc.width * 0.36, time * 0.4, layers);
}

// ---------- 기록 ----------
function openJournal() {
  paused = true;
  const list = $('#journal-list');
  $('#journal-title').textContent = S.name ? `「${S.name}」와 함께 주운 문장들` : '길 위에서 주운 문장들';
  list.innerHTML = S.found.length
    ? S.found.map((f) => `<li>${esc(f.t)}<span>${esc(f.s)}</span></li>`).join('')
    : '<li class="journal-empty">아직 아무것도 줍지 못했다. 내려가는 길을 천천히 걸어 보자.</li>';
  $('#journal').classList.add('show');
}
function closeJournal() {
  if (!$('#journal').classList.contains('show')) return;
  $('#journal').classList.remove('show');
  paused = false;
}
$('#btn-journal').onclick = openJournal;
$('#btn-journal-close').onclick = closeJournal;

// ---------- 멈춤 / 소감 ----------
const QUESTIONS = [
  '바위가 처음 굴러떨어졌을 때, 무엇을 느꼈나요?',
  '내려가는 길에서 기억에 남는 것이 있나요?',
  '바위에 무늬를 새기며 무슨 생각을 했나요?',
  '다른 이의 바위를 함께 밀 때 어땠나요?',
  '결국, 이 게임의 목표는 무엇이었다고 생각하나요?',
];
function statsLine() {
  const nm = S.name ? `「${S.name}」` : '이름 없는 바위';
  return `${nm}를 ${S.cycle}번 정상까지 밀어 올렸다. 길 위에서 ${S.found.length}개의 흔적을 주웠고, ${S.helped}명의 바위를 함께 밀었다. 바위에는 ${S.layers.length}개의 무늬가 새겨져 있다.`;
}
function openEnding() {
  if (phase === 'modal') return;
  paused = true;
  keys.left = keys.right = keys.act = false;
  $('#end-stats').textContent = statsLine();
  const ec = $('#end-rock');
  const c = ec.getContext('2d');
  c.clearRect(0, 0, ec.width, ec.height);
  drawBoulder(c, ec.width / 2, ec.height / 2, ec.width * 0.4, 0.3, S.layers);
  try {
    const fb = JSON.parse(localStorage.getItem(FB_KEY) || '{}');
    for (const el of $('#fb').elements) if (fb[el.name] != null) el.value = fb[el.name];
  } catch (e) { /* noop */ }
  $('#ending').classList.add('show');
}
function feedbackText() {
  const f = $('#fb').elements;
  const lines = [
    '[바위 — 시지프의 언덕 · 플레이 소감]',
    `이름: ${f.who.value.trim() || '(익명)'}`,
    `기록: ${S.cycle}회 등정 / 흔적 ${S.found.length}개 / 함께 민 사람 ${S.helped}명 / 무늬 ${S.layers.length}개`,
    '',
  ];
  QUESTIONS.forEach((q, i) => {
    lines.push(`${i + 1}. ${q}`);
    lines.push(f['q' + (i + 1)].value.trim() || '-');
    lines.push('');
  });
  return lines.join('\n');
}
$('#fb').addEventListener('input', () => {
  const o = {};
  for (const el of $('#fb').elements) if (el.name) o[el.name] = el.value;
  try { localStorage.setItem(FB_KEY, JSON.stringify(o)); } catch (e) { /* noop */ }
});
$('#btn-stop').onclick = openEnding;
$('#btn-continue').onclick = () => { $('#ending').classList.remove('show'); paused = false; };
$('#btn-copy').onclick = async () => {
  const text = feedbackText();
  const btn = $('#btn-copy');
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (_) { /* noop */ }
    ta.remove();
  }
  btn.textContent = '복사했어요 ✓';
  setTimeout(() => { btn.textContent = '소감 복사하기'; }, 2000);
};
$('#btn-download').onclick = () => {
  const blob = new Blob([feedbackText()], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '바위_플레이소감.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('#btn-reset').onclick = () => {
  if (!confirm('바위에 새긴 무늬와 주운 문장이 모두 사라집니다. 처음부터 다시 시작할까요?')) return;
  localStorage.removeItem(SAVE_KEY);
  location.reload();
};

// ---------- 시작 ----------
buildPickers();
updateHUD();
if (S.cycle > 0) {
  $('#continue-note').textContent = `${S.name ? `「${S.name}」` : '당신의 바위'}가 산기슭에서 기다리고 있다. (${S.cycle}번 오름)`;
  $('#btn-start').textContent = '다시 산기슭으로';
}
$('#btn-start').onclick = startGame;

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (phase === 'intro') { player.lean = 0.45; }
  update(dt);
  draw();
  if (phase === 'modal') drawPreview();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
