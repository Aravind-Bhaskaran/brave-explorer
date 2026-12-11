{
/* =================== utilities =================== */
const D = window.APP_DATA;
const CFG = window.APP_CONFIG || {};
const CL = (window.claude && typeof window.claude.use === 'function') ? window.claude : { use: async () => null };
const $ = s => document.querySelector(s);
const main = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const LV = { easy: 'Focus (easy)', medium: 'Practice (medium)', hard: 'Challenge (hard)', brave: 'Brave', nod: 'Number of the day', bee: 'Spelling bee', path: 'Superpower' };
const SUBJ = { maths: { name: 'Number Jungle', units: D.maths }, english: { name: 'Word Workshop', units: D.english }, science: { name: 'Science Lab', units: D.science }, humanities: { name: 'Time Cave', units: D.humanities }, ict: { name: 'Code Castle', units: D.ict } };
const findUnit = id => { for (const k in SUBJ) { const u = SUBJ[k].units.find(x => x.id === id); if (u) return { subj: k, unit: u }; } return null; };
/* numeric options: answer + plausible distractors, unique, non-negative */
function numOpts(ans, cands, n = 4) {
  const set = new Set([ans]);
  for (const c of shuffle(cands)) { if (set.size >= n) break; if (c >= 0 && Number.isFinite(c)) set.add(c); }
  let k = 1; while (set.size < n) { const c = ans + (k % 2 ? k : -k); if (c >= 0) set.add(c); k++; }
  return [...set];
}

/* =================== storage =================== */
const LS = 'braveExplorer.v1';
let S = { stars: 0, brave: 0, levels: {}, mission: {}, sessions: [], sound: true, name: '', replies: {}, seenReplies: [] };
try { const raw = localStorage.getItem(LS); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
let db = null;
function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }
async function saveState() {
  saveLocal();
  if (db) { try { await db.doc('app/state').set({ stars: S.stars, brave: S.brave, levels: S.levels, mission: S.mission, trophies: S.trophies || {}, pathStep: S.pathStep || 0, daily: S.daily || {}, tourDone: !!S.tourDone, t: Date.now() }); } catch (e) {} }
}
async function logSession(rec) {
  rec.t = Date.now(); rec.day = todayKey(); rec.id = 's' + rec.t + Math.floor(Math.random() * 1000);
  S.sessions.push(rec); if (S.sessions.length > 1500) S.sessions = S.sessions.slice(-1500);
  saveLocal();
  if (db) { try { await db.collection('sessions').doc(rec.id).set(rec); } catch (e) {} }
  try { afterActivity(); } catch (e) {}
}
async function connectDB() {
  try {
    db = await CL.use('db');
    if (!db) return;
    const st = await db.doc('app/state').get();
    if (st.exists) { const v = st.data(); S.stars = Math.max(S.stars, v.stars || 0); S.brave = Math.max(S.brave, v.brave || 0); S.levels = Object.assign({}, v.levels || {}, S.levels); S.mission = Object.assign({}, v.mission || {}, S.mission); S.trophies = Object.assign({}, v.trophies || {}, S.trophies || {}); S.pathStep = Math.max(S.pathStep || 0, v.pathStep || 0); S.daily = Object.assign({}, v.daily || {}, S.daily || {}); if (v.tourDone) S.tourDone = true; }
    const snap = await db.collection('sessions').orderBy('t').limit(1500).get();
    const seen = new Set(S.sessions.map(s => s.id));
    snap.docs.forEach(d => { const v = d.data(); if (!seen.has(v.id)) S.sessions.push(Object.assign({}, v)); });
    S.sessions.sort((a, b) => a.t - b.t);
    await loadReplies();
    saveLocal(); refreshPills();
    if ((location.hash === '#grownups' && gateOpen) || location.hash === '#wonder') render();
  } catch (e) { /* keep local only */ }
}
function kidName() { return (S.name || CFG.name || '').trim(); }
function addStars(n) { S.stars += n; refreshPills(); }
function addBrave(n) { S.brave += n; refreshPills(); }
function refreshPills() { $('#starPill').textContent = '★ ' + S.stars; $('#bravePill').textContent = '♥ ' + S.brave; }
function markMission(k) { const d = todayKey(); S.mission[d] = S.mission[d] || {}; if (!S.mission[d][k]) { S.mission[d][k] = 1; saveState(); } }

/* =================== sound =================== */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  const c = ac(); if (!c || !S.sound) return;
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime + start); g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination); o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.05);
}
const sfx = {
  good() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle')); },
  oops() { tone(330, 0, 0.18, 'sine', 0.12); tone(294, 0.15, 0.25, 'sine', 0.12); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.2)); },
  pad(i) { tone([330, 392, 494, 587][i], 0, 0.4, 'triangle', 0.22); },
  click() { tone(880, 0, 0.05, 'square', 0.05); }
};
function drum(kind, when) {
  const c = ac(); if (!c || !S.sound) return; const t = c.currentTime + when;
  if (kind === 'kick') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.25); }
  else { const len = kind === 'snare' ? 0.15 : 0.04; const b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = kind === 'snare' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 'snare' ? 1800 : 7000; g.gain.value = kind === 'snare' ? 0.35 : 0.12; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(t); }
}

/* =================== voice =================== */
let TTS = null;
CL.use('tts').then(t => { TTS = t; }).catch(() => {});
/* ---- expressive voice ----
   Text is split into sentences; each gets its own pitch/pace (questions rise, exclamations brighten),
   "Your turn" lines use a second voice, and Professor Hoot gets a little owl call first. */
let VOICES = [];
function loadVoices() { try { VOICES = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) { VOICES = []; } }
try { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
const VOICE_PREFS = [/natural/i, /premium/i, /enhanced/i, /neural/i, /^Google UK English Female/i, /Serena|Martha|Kate|Stephanie|Libby|Sonia|Maisie/i, /Samantha|Ava|Allison|Susan|Karen|Moira|Tessa|Fiona/i, /^Google US English/i, /Daniel|Arthur|Oliver/i];
function bestVoice(exclude) {
  if (!VOICES.length) loadVoices();
  if (S.voiceName && !exclude) { const v = VOICES.find(x => x.name === S.voiceName); if (v) return v; }
  const pool = VOICES.filter(v => !exclude || v.name !== exclude.name);
  for (const re of VOICE_PREFS) { const v = pool.find(x => re.test(x.name) && /en-GB/i.test(x.lang)) || pool.find(x => re.test(x.name)); if (v) return v; }
  return pool.find(v => /en-GB/i.test(v.lang)) || pool[0] || null;
}
function owlCall() { tone(392, 0, 0.22, 'sine', 0.12); tone(330, 0.24, 0.32, 'sine', 0.12); }
function sentences(text) {
  return String(text).replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*["')]*\s*/g)?.map(x => x.trim()).filter(Boolean) || [String(text)];
}
function splitRoles(text) {
  /* "Your turn to think: …" and "Your turn: …" are spoken by the second voice */
  const out = []; const parts = String(text).split(/(Your turn(?: to think)?:)/i);
  let role = 'hoot';
  for (const part of parts) { if (/^Your turn/i.test(part)) { role = 'think'; out.push({ text: part.replace(/:$/, '!'), who: 'think' }); continue; } if (part.trim()) out.push({ text: part, who: role }); }
  return out;
}
async function say(text, opts = {}) {
  if (!text) return;
  hush();
  const chunks = (Array.isArray(text) ? text : splitRoles(text)).flatMap(c => sentences(c.text).map((t, i) => ({ text: t, who: c.who || 'hoot', first: i === 0 })));
  if (!chunks.length) return;
  if (opts.owl !== false && S.sound) owlCall();
  const base = S.rate || 0.95;
  const style = c => { const q = /\?["')]*$/.test(c.text), ex = /!["')]*$/.test(c.text);
    let rate = base, pitch = c.who === 'think' ? 1.3 : 1.12;
    if (q) { pitch += 0.15; rate -= 0.04; } if (ex) { pitch += 0.12; rate += 0.07; }
    if (/^(brilliant|super|fantastic|amazing|wow|yes|great|well done|what a)/i.test(c.text)) { pitch += 0.1; rate += 0.05; }
    return { rate: Math.max(0.7, Math.min(1.5, rate)), pitch: Math.max(0.5, Math.min(2, pitch)) }; };
  if (TTS) {
    try {
      const hootV = S.claudeVoice || 'buttery', thinkV = hootV === 'airy' ? 'rounded' : 'airy';
      await sleep(opts.owl === false ? 0 : 450);
      await TTS.speak(chunks.map(c => ({ text: c.text, voice: c.who === 'think' ? thinkV : hootV, rate: style(c).rate, language: 'en' })));
      return;
    } catch (e) { if (e && e.code === 'not_granted') TTS = null; else if (e && (e.code === 'viewer_stopped' || e.code === 'stopped')) return; }
  }
  try {
    if (!('speechSynthesis' in window)) return;
    const v1 = bestVoice(), v2 = bestVoice(v1) || v1;
    await sleep(opts.owl === false ? 0 : 500);
    chunks.forEach(c => { const u = new SpeechSynthesisUtterance(c.text), st = style(c); u.voice = c.who === 'think' ? v2 : v1; u.lang = (u.voice && u.voice.lang) || 'en-GB'; u.rate = st.rate; u.pitch = st.pitch; speechSynthesis.speak(u); });
  } catch (e) {}
}
function hush() { try { TTS && TTS.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
const plain = s => String(s).replace(/\*\*/g, '');

/* =================== mascot =================== */
const owl = (size = 64) => `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="38" rx="22" ry="22" fill="#8a5a3c"/><ellipse cx="32" cy="44" rx="14" ry="14" fill="#e8c9a0"/><circle cx="23" cy="30" r="9" fill="#fff"/><circle cx="41" cy="30" r="9" fill="#fff"/><circle cx="24" cy="31" r="4" fill="#173a40"/><circle cx="40" cy="31" r="4" fill="#173a40"/><path d="M29 37 L32 42 L35 37Z" fill="#ffc93c"/><path d="M14 18 L22 24 M50 18 L42 24" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round"/><rect x="18" y="12" width="28" height="6" rx="2" fill="#173a40"/><rect x="26" y="5" width="12" height="8" fill="#173a40"/></svg>`;

/* =================== visuals (SVG) =================== */
const V = {
  dienes(n) {
    const t = Math.floor(n / 10), o = n % 10; let s = '';
    for (let i = 0; i < t; i++) { s += `<g transform="translate(${10 + i * 22},10)"><rect width="16" height="100" rx="3" fill="#0f6f78"/>${[...Array(9)].map((_, k) => `<line x1="0" x2="16" y1="${(k + 1) * 10}" y2="${(k + 1) * 10}" stroke="#d7f0ee"/>`).join('')}</g>`; }
    for (let i = 0; i < o; i++) { s += `<rect x="${20 + t * 22 + (i % 3) * 20}" y="${50 + Math.floor(i / 3) * 20}" width="16" height="16" rx="3" fill="#ffc93c" stroke="#b88400"/>`; }
    const w = 40 + t * 22 + 70; return `<svg viewBox="0 0 ${w} 120" width="${Math.min(w * 1.6, 520)}" role="img" aria-label="${t} tens and ${o} ones">${s}</svg>`;
  },
  ruler(s, e, s2, e2) {
    const px = 36, W = 13 * px + 30; let ticks = '';
    for (let i = 0; i <= 12; i++) ticks += `<line x1="${15 + i * px}" x2="${15 + i * px}" y1="70" y2="88" stroke="#173a40" stroke-width="2"/><text x="${15 + i * px}" y="104" text-anchor="middle" font-size="15" font-weight="700" fill="#173a40">${i}</text>` + (i < 12 ? `<line x1="${15 + i * px + px / 2}" x2="${15 + i * px + px / 2}" y1="70" y2="80" stroke="#173a40"/>` : '');
    const bar = (a, b, y, c) => `<rect x="${15 + a * px}" y="${y}" width="${(b - a) * px}" height="18" rx="9" fill="${c}"/>`;
    const extra = s2 != null ? bar(s2, e2, 12, '#3c9a4b') : '';
    return `<svg viewBox="0 0 ${W} 112" width="${W}" role="img" aria-label="ruler"><rect x="5" y="66" width="${W - 10}" height="44" rx="6" fill="#ffe9a8" stroke="#c99a1a"/>${ticks}${bar(s, e, s2 != null ? 40 : 34, '#ef5d4b')}${extra}</svg>`;
  },
  shape(name, line) {
    const P = {
      triangle: '100,20 180,160 20,160', square: '35,25 165,25 165,155 35,155', rectangle: '15,45 185,45 185,135 15,135',
      pentagon: '100,15 182,75 150,165 50,165 18,75', hexagon: '100,12 178,56 178,144 100,188 22,144 22,56',
      octagon: '70,15 130,15 180,65 180,125 130,175 70,175 20,125 20,65', isosceles: '100,15 160,175 40,175',
      lshape: '40,20 90,20 90,120 170,120 170,170 40,170', kite: '100,10 160,80 100,185 40,80', parallelogram: '50,50 190,50 150,140 10,140'
    };
    let body = name === 'circle' ? '<circle cx="100" cy="95" r="80" fill="#ffe08a" stroke="#173a40" stroke-width="4"/>'
      : name === 'heart' ? '<path d="M100 175C40 130 20 85 50 55C72 35 95 50 100 70C105 50 128 35 150 55C180 85 160 130 100 175Z" fill="#ffb4a8" stroke="#173a40" stroke-width="4"/>'
      : `<polygon points="${P[name]}" fill="#bfe9c7" stroke="#173a40" stroke-width="4" stroke-linejoin="round"/>`;
    if (line) body += `<line x1="${line[0]}" y1="${line[1]}" x2="${line[2]}" y2="${line[3]}" stroke="#ef5d4b" stroke-width="4" stroke-dasharray="10 7"/>`;
    return `<svg viewBox="0 0 200 200" width="210" role="img" aria-label="a shape">${body}</svg>`;
  },
  tri(whole, a, b, miss) {
    const v = [whole, a, b].map((x, i) => i === miss ? '?' : x);
    const c = (x, y, t, col) => `<circle cx="${x}" cy="${y}" r="32" fill="${col}" stroke="#173a40" stroke-width="3"/><text x="${x}" y="${y + 10}" text-anchor="middle" font-size="28" font-weight="800" fill="#173a40" font-family="Baloo 2,sans-serif">${t}</text>`;
    return `<svg viewBox="0 0 260 220" width="260" role="img" aria-label="number triangle"><path d="M110 64 L58 150 M150 64 L202 150 M92 180 H168" stroke="#173a40" stroke-width="3"/>${c(130, 40, v[0], '#ffc93c')}${c(50, 180, v[1], '#bfe9c7')}${c(210, 180, v[2], '#bfe9c7')}</svg>`;
  },
  clock(h, m) {
    const ma = m * 6, ha = (h % 12) * 30 + m * 0.5; let nums = '';
    for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; nums += `<text x="${100 + 68 * Math.sin(a)}" y="${106 - 68 * Math.cos(a)}" text-anchor="middle" font-size="18" font-weight="800" fill="#173a40">${i}</text>`; }
    const hand = (ang, len, w, col) => { const r = ang * Math.PI / 180; return `<line x1="100" y1="100" x2="${100 + len * Math.sin(r)}" y2="${100 - len * Math.cos(r)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
    return `<svg viewBox="0 0 200 200" width="210" role="img" aria-label="clock"><circle cx="100" cy="100" r="90" fill="#fff" stroke="#0f6f78" stroke-width="8"/>${nums}${hand(ha, 45, 8, '#173a40')}${hand(ma, 70, 5, '#ef5d4b')}<circle cx="100" cy="100" r="6" fill="#173a40"/></svg>`;
  },
  coins(list) {
    let x = 10, s = ''; list.forEach(c => { const r = c >= 100 ? 34 : c >= 20 ? 30 : 25; const col = c >= 100 ? '#d9b44a' : c >= 10 ? '#e6c35a' : '#c87a3a';
      s += `<circle cx="${x + r}" cy="45" r="${r}" fill="${col}" stroke="#7a5a1a" stroke-width="3"/><text x="${x + r}" y="53" text-anchor="middle" font-size="${c >= 100 ? 22 : 20}" font-weight="800" fill="#3a2a05">${c >= 100 ? '€' + c / 100 : c + 'c'}</text>`; x += 2 * r + 12; });
    return `<svg viewBox="0 0 ${x} 90" width="${Math.min(x * 1.2, 520)}" role="img" aria-label="coins">${s}</svg>`;
  },
  frac(kind, parts, shaded, equal = true) {
    let s = '';
    if (kind === 'rect') { const cuts = equal ? [...Array(parts)].map((_, i) => i * 200 / parts) : [0, 130]; const ws = equal ? Array(parts).fill(200 / parts) : [130, 70];
      cuts.forEach((x, i) => { s += `<rect x="${x}" y="0" width="${ws[i]}" height="110" fill="${i < shaded ? '#ef5d4b' : '#fff'}" stroke="#173a40" stroke-width="4"/>`; }); return `<svg viewBox="-4 -4 208 118" width="230" role="img" aria-label="fraction">${s}</svg>`; }
    const n = parts; for (let i = 0; i < n; i++) { const a1 = (i / n) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      s += `<path d="M100 100 L${100 + 80 * Math.cos(a1)} ${100 + 80 * Math.sin(a1)} A80 80 0 ${n === 1 ? 1 : 0} 1 ${100 + 80 * Math.cos(a2)} ${100 + 80 * Math.sin(a2)}Z" fill="${i < shaded ? '#ffc93c' : '#fff'}" stroke="#173a40" stroke-width="4"/>`; }
    return `<svg viewBox="10 10 180 180" width="200" role="img" aria-label="fraction">${s}</svg>`;
  },
  array(r, c) { let s = ''; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<circle cx="${25 + j * 34}" cy="${25 + i * 34}" r="12" fill="#0f6f78"/>`; return `<svg viewBox="0 0 ${c * 34 + 16} ${r * 34 + 16}" width="${Math.min((c * 34 + 16) * 1.2, 420)}" role="img" aria-label="${r} rows of ${c}">${s}</svg>`; },
  groups(g, n) { let s = ''; for (let i = 0; i < g; i++) { const x = 10 + i * 96; s += `<rect x="${x}" y="10" width="86" height="86" rx="20" fill="none" stroke="#0f6f78" stroke-width="3" stroke-dasharray="6 5"/>`; for (let k = 0; k < n; k++) s += `<circle cx="${x + 22 + (k % 3) * 21}" cy="${32 + Math.floor(k / 3) * 21}" r="8" fill="#ef5d4b"/>`; } return `<svg viewBox="0 0 ${g * 96 + 14} 106" width="${Math.min((g * 96 + 14) * 1.1, 520)}" role="img" aria-label="${g} groups of ${n}">${s}</svg>`; },
  seq(arr) { return `<div class="row" style="justify-content:center;gap:8px">${arr.map(x => `<span style="min-width:62px;padding:10px 8px;border-radius:14px;background:${x === '?' ? 'var(--sun)' : 'var(--sea2)'};font:800 26px 'Baloo 2';text-align:center;color:${x === '?' ? '#173a40' : 'inherit'}">${x}</span>`).join('')}</div>`; }
};

/* =================== maths generators =================== */
const shapeNames = { triangle: 'triangle', square: 'square', rectangle: 'rectangle', pentagon: 'pentagon', hexagon: 'hexagon', octagon: 'octagon', circle: 'circle' };
const sidesOf = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, octagon: 8 };
const G = {
  place: {
    hint: 'Look at the digits: the left one tells the tens, the right one tells the ones.',
    easy: [
      () => { const n = ri(21, 98); return { q: `How many tens are in ${n}?`, vis: V.dienes(n), ans: Math.floor(n / 10), opts: numOpts(Math.floor(n / 10), [n % 10, Math.floor(n / 10) + 1, Math.floor(n / 10) - 1, n]), why: `${n} = ${Math.floor(n / 10)} tens and ${n % 10} ones.` }; },
      () => { let a = ri(10, 99), b = ri(10, 99); if (Math.random() < .15) b = a; const s = a > b ? '>' : a < b ? '<' : '='; return { q: `${a}  ?  ${b}   Which sign is right?`, ans: s, opts: ['>', '<', '='], why: s === '=' ? 'They are the same number.' : `The crocodile eats the bigger number: ${Math.max(a, b)}.` }; },
      () => { const n = ri(11, 98), up = Math.random() < .5; const a = up ? n + 1 : n - 1; return { q: `What is 1 ${up ? 'more' : 'less'} than ${n}?`, ans: a, opts: numOpts(a, [up ? n - 1 : n + 1, up ? n + 10 : n - 10, n]), why: `1 ${up ? 'more' : 'less'} changes only the ones digit.` }; },
      () => { const n = ri(1, 40), ev = n % 2 === 0 ? 'Even' : 'Odd'; return { q: `Is ${n} odd or even?`, ans: ev, opts: ['Odd', 'Even'], why: `${n} ends in ${n % 10}. Numbers ending in 0, 2, 4, 6, 8 are even.` }; }
    ],
    medium: [
      () => { const n = ri(11, 89), up = Math.random() < .5, a = up ? n + 10 : n - 10; return { q: `What is 10 ${up ? 'more' : 'less'} than ${n}?`, ans: a, opts: numOpts(a, [up ? n + 1 : n - 1, up ? n - 10 : n + 10, n + (up ? 100 : 0)]), why: `10 ${up ? 'more' : 'less'} changes the tens digit by 1.` }; },
      () => { const st = pick([2, 5, 10]), s0 = st === 2 ? ri(0, 40) * 1 : st === 5 ? ri(0, 10) * 5 : ri(0, 6) * 10 + ri(0, 9), seq = [0, 1, 2, 3, 4].map(i => s0 + i * st), m = ri(1, 4), a = seq[m]; const shown = seq.map((x, i) => i === m ? '?' : x); return { q: `Counting in ${st}s. What is missing?`, vis: V.seq(shown), ans: a, opts: numOpts(a, [a + 1, a - 1, a + st, a - st]), why: `Each jump is ${st}.` }; },
      () => { const t = ri(1, 9), o = ri(1, 9); const n = t * 10 + o; return { q: `Which number has ${t} tens and ${o} ones?`, ans: n, opts: numOpts(n, [o * 10 + t, t + o, t * 100 + o]), why: `${t} tens = ${t * 10}, plus ${o} ones = ${n}.` }; },
      () => { const ns = shuffle(numOpts(ri(30, 99), [ri(10, 99), ri(10, 99), ri(10, 99), ri(10, 99)])); const m = Math.max(...ns); return { q: 'Which is the biggest number?', ans: m, opts: ns, why: 'Compare the tens first. If the tens are the same, compare the ones.' }; }
    ],
    hard: [
      () => { const n = ri(90, 99), a = n + 10; return { q: `What is ${n} + 10?`, ans: a, opts: numOpts(a, [n + 1, 100 + n % 10 + 10, n - 10, 10 + n % 10]), why: `9 tens + 1 ten = 10 tens = 100. So ${n} + 10 = ${a}.` }; },
      () => { const n = ri(1, 9) * 100 + ri(1, 9) * 10 + ri(1, 9), d = pick([0, 1, 2]), digit = String(n)[d], val = Number(digit) * [100, 10, 1][d]; return { q: `What is the value of the ${digit} in ${n}? (${['hundreds', 'tens', 'ones'][d]} place)`, ans: val, opts: numOpts(val, [Number(digit), Number(digit) * 10, Number(digit) * 100]), why: `It is in the ${['hundreds', 'tens', 'ones'][d]} place, so it is worth ${val}.` }; },
      () => { const t = ri(2, 8), o = pick([0, 2, 4, 6, 8]), n = t * 10 + o; return { q: `Riddle: I am between ${t * 10} and ${t * 10 + 10}. I am even. My ones digit is ${o}. Who am I?`, ans: n, opts: numOpts(n, [o * 10 + t, n + 1, n + 10]), why: `${t} tens and ${o} ones make ${n}.` }; },
      () => { let a = ri(100, 999), b = ri(100, 999); const s = a > b ? '>' : a < b ? '<' : '='; return { q: `${a}  ?  ${b}   Which sign is right?`, ans: s, opts: ['>', '<', '='], why: 'Compare the hundreds first, then the tens, then the ones.' }; }
    ],
    reflect: ['I looked at the tens first', 'I counted on', 'I used the crocodile', 'I pictured tens and ones']
  },
  bonds: {
    hint: 'Think of the best-friend numbers that make 10: 1+9, 2+8, 3+7, 4+6, 5+5.',
    easy: [
      () => { const a = ri(1, 9), b = 10 - a; return { q: `${a} + ? = 10`, ans: b, opts: numOpts(b, [b + 1, b - 1, a, 10]), why: `${a} and ${b} are number bond friends.` }; },
      () => { const b = ri(1, 9), a = 10 - b; return { q: `? + ${b} = 10`, ans: a, opts: numOpts(a, [a + 1, a - 1, b]), why: `${a} + ${b} = 10.` }; },
      () => { const a = ri(1, 9), good = `${a} + ${10 - a}`; const bad = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== a)).slice(0, 3).map(x => `${x} + ${(10 - x + pick([1, 2])) % 10 || 1}`); return { q: 'Which pair makes 10?', ans: good, opts: [good, ...new Set(bad)].slice(0, 4), why: `${a} + ${10 - a} = 10.` }; }
    ],
    medium: [
      () => { const a = ri(1, 19), b = 20 - a; return { q: `${a} + ? = 20`, ans: b, opts: numOpts(b, [b + 1, b - 1, 10 - (a % 10), b + 10]), why: `${a} + ${b} = 20.` }; },
      () => { const a = ri(1, 9) * 10, b = 100 - a; return { q: `${a} + ? = 100`, ans: b, opts: numOpts(b, [b + 10, b - 10, 10 - a / 10]), why: `${a / 10} + ${b / 10} = 10, so ${a} + ${b} = 100.` }; },
      () => { const a = ri(1, 9), b = 10 - a, c = ri(1, 9), arr = shuffle([a, b, c]), t = a + b + c; return { q: `${arr[0]} + ${arr[1]} + ${arr[2]} = ?`, ans: t, opts: numOpts(t, [t + 1, t - 1, t + 10]), why: `Find the friends first: ${a} + ${b} = 10, then 10 + ${c} = ${t}.` }; }
    ],
    hard: [
      () => { const a = ri(1, 8) * 10 + ri(5, 9), b = ri(10 - a % 10 + 1, 9), t = a + b, need = 10 - a % 10; return { q: `${a} + ${b} = ?`, ans: t, opts: numOpts(t, [t - 10, t + 1, t - 1]), why: `Split ${b} into ${need} and ${b - need}. ${a} + ${need} = ${a + need}, then + ${b - need} = ${t}.` }; },
      () => { const a = ri(11, 89), b = 100 - a; return { q: `${a} + ? = 100`, ans: b, opts: numOpts(b, [b + 10, b - 10, 100 - a + 1, (10 - a % 10) + (9 - Math.floor(a / 10)) * 10]), why: `Jump to the next ten, then to 100: ${a} + ${(10 - a % 10) % 10} = ${a + (10 - a % 10) % 10}, then + ${100 - a - (10 - a % 10) % 10} = 100.` }; },
      () => { const a = ri(6, 9), b = ri(11 - a, 9), need = 10 - a, r = b - need; return { q: `To work out ${a} + ${b}, split ${b} into ${need} and ?`, ans: r, opts: numOpts(r, [r + 1, r - 1, b, need]), why: `${need} + ${r} = ${b}. ${a} + ${need} = 10, then 10 + ${r} = ${a + b}.` }; }
    ],
    reflect: ['I found a number bond', 'I made a ten first', 'I counted on', 'I used a fact I know']
  },
  subtract: {
    hint: 'Start with the ones. Or jump back to the nearest ten first, then jump the rest.',
    easy: [
      () => { const a = ri(11, 19), b = ri(1, a % 10), r = a - b; return { q: `${a} − ${b} = ?`, ans: r, opts: numOpts(r, [r + 1, r - 1, a + b]), why: `Count back ${b} from ${a}.` }; },
      () => { const a = ri(5, 10), b = ri(1, a - 1), r = a - b; return { q: `There are ${a} apples. You eat ${b}. How many are left?`, ans: r, opts: numOpts(r, [r + 1, r - 1, a + b]), why: `${a} take away ${b} leaves ${r}.` }; },
      () => { const a = ri(3, 9) * 10, b = ri(1, a / 10 - 1) * 10, r = a - b; return { q: `${a} − ${b} = ?`, ans: r, opts: numOpts(r, [r + 10, r - 10, a + b]), why: `${a / 10} tens take away ${b / 10} tens = ${r / 10} tens.` }; }
    ],
    medium: [
      () => { const a = ri(11, 18), b = ri(a % 10 + 1, 9), r = a - b; return { q: `${a} − ${b} = ?  (bridge back through 10)`, ans: r, opts: numOpts(r, [r + 1, r - 1, r + 2, a - 10]), why: `Split ${b} into ${a % 10} and ${b - a % 10}. ${a} − ${a % 10} = 10, then 10 − ${b - a % 10} = ${r}.` }; },
      () => { const a = ri(21, 99), b = ri(1, Math.floor(a / 10) - 1) * 10, r = a - b; return { q: `${a} − ${b} = ?`, ans: r, opts: numOpts(r, [r + 10, r - 10, a - b / 10]), why: `Take away ${b / 10} tens. The ones stay the same.` }; },
      () => { const t = ri(2, 9), a = t * 10 + ri(1, 4), b = ri(a % 10 + 1, 9), r = a - b; return { q: `${a} − ${b} = ?`, ans: r, opts: numOpts(r, [r + 10, r + 1, r - 1]), why: `Jump back ${a % 10} to ${t * 10}, then ${b - a % 10} more to ${r}.` }; },
      () => { const a = ri(12, 30), b = ri(3, a - 5), r = a - b; return { q: `Find the difference between ${a} and ${b}.`, ans: r, opts: numOpts(r, [a + b, r + 1, r - 1]), why: `Difference means subtract: ${a} − ${b} = ${r}.` }; }
    ],
    hard: [
      () => { const at = ri(3, 9), ao = ri(3, 9), bt = ri(1, at - 1), bo = ri(1, ao), a = at * 10 + ao, b = bt * 10 + bo, r = a - b; return { q: `${a} − ${b} = ?`, ans: r, opts: numOpts(r, [r + 10, r - 10, r + 1, a + b]), why: `Ones: ${ao} − ${bo} = ${ao - bo}. Tens: ${at * 10} − ${bt * 10} = ${(at - bt) * 10}. Together ${r}.` }; },
      () => { const at = ri(3, 9), ao = ri(0, 5), bt = ri(1, at - 1), bo = ri(ao + 1, 9), a = at * 10 + ao, b = bt * 10 + bo, r = a - b; return { q: `${a} − ${b} = ?  (careful with the ones!)`, ans: r, opts: numOpts(r, [r + 10, (at - bt) * 10 + (bo - ao), r - 1, r + 1]), why: `Not enough ones, so break a ten into 10 ones. ${a} − ${b} = ${r}.` }; },
      () => { const a = ri(30, 95), b = ri(11, a - 10), r = a - b; return { q: `Mia has ${a} stickers and Leo has ${b}. How many more does Mia have?`, ans: r, opts: numOpts(r, [a + b, r + 10, r - 1]), why: `"How many more" means find the difference: ${a} − ${b} = ${r}.` }; }
    ],
    reflect: ['I jumped back on a number line', 'I stopped at the nearest ten', 'I took the ones first', 'I counted up instead']
  },
  inverse: {
    hint: 'The whole is the biggest number. Whole − part = the other part.',
    easy: [
      () => { const w = ri(4, 10), a = ri(1, w - 1), b = w - a, m = pick([0, 1, 2]), ans = [w, a, b][m]; return { q: 'What is the missing number in the triangle?', vis: V.tri(w, a, b, m), ans, opts: numOpts(ans, [ans + 1, ans - 1, w + a]), why: m === 0 ? `${a} + ${b} = ${w}.` : `${w} − ${m === 1 ? b : a} = ${ans}.` }; },
      () => { const w = ri(5, 10), a = ri(1, w - 1), b = w - a; return { q: `If ${a} + ${b} = ${w}, what is ${w} − ${b}?`, ans: a, opts: numOpts(a, [b, w, a + 1]), why: 'Subtraction undoes addition!' }; }
    ],
    medium: [
      () => { const w = ri(11, 20), a = ri(2, w - 2), b = w - a, m = pick([0, 1, 2]), ans = [w, a, b][m]; return { q: 'What is the missing number in the triangle?', vis: V.tri(w, a, b, m), ans, opts: numOpts(ans, [ans + 1, ans - 1, ans + 10]), why: m === 0 ? `${a} + ${b} = ${w}.` : `${w} − ${m === 1 ? b : a} = ${ans}.` }; },
      () => { const w = ri(10, 20), a = ri(2, w - 2), b = w - a, bad = `${a} − ${b} = ${w}`; return { q: `Which is NOT in the fact family of ${a}, ${b} and ${w}?`, ans: bad, opts: [bad, `${a} + ${b} = ${w}`, `${w} − ${a} = ${b}`, `${w} − ${b} = ${a}`], why: `You cannot take ${b} from ${a} to get ${w}. The whole must come first in a subtraction.` }; }
    ],
    hard: [
      () => { const a = ri(11, 20), b = ri(3, 9), real = a - b, wrong = Math.random() < .5, shown = wrong ? real + pick([-1, 1]) : real; return { q: `The elf says ${a} − ${b} = ${shown}. Check with ${shown} + ${b}. Is the elf right?`, ans: wrong ? `No, it is ${real}` : 'Yes, it is right', opts: ['Yes, it is right', `No, it is ${real}`, `No, it is ${real + 2}`], why: `${shown} + ${b} = ${shown + b}${wrong ? `, not ${a}. The answer is ${real}.` : '. That matches!'}` }; },
      () => { const a = ri(30, 90), b = ri(11, a - 11), r = a - b; return { q: `${a} − ? = ${r}`, ans: b, opts: numOpts(b, [b + 10, b - 1, a + r]), why: `${a} − ${r} = ${b}, and ${r} + ${b} = ${a}.` }; },
      () => { const a = ri(40, 95), b = ri(12, a - 12), r = a - b, good = `${r} + ${b} = ${a}`; return { q: `Which calculation checks ${a} − ${b} = ${r}?`, ans: good, opts: [good, `${a} + ${b} = ${a + b}`, `${b} − ${r} = ${Math.abs(b - r)}`, `${r} − ${b} = ${Math.abs(r - b)}`], why: 'Add the answer back to the part you took away. You should get the whole.' }; }
    ],
    reflect: ['I found the whole first', 'I used the opposite sum', 'I checked by adding back', 'I drew a triangle in my head']
  },
  measure: {
    hint: 'Start at 0. Where does the object end? Or count the jumps from start to end.',
    easy: [
      () => { const L = ri(2, 12); return { q: 'How long is the red bar?', vis: V.ruler(0, L), ans: L + ' cm', opts: numOpts(L, [L + 1, L - 1, L + 2]).map(x => x + ' cm'), why: 'It starts at 0, so read the number at the end.' }; },
      () => { const T = pick([['how heavy something is', 'Scales'], ['how much water is in a jug', 'Measuring jug'], ['how long a pencil is', 'Ruler'], ['how long a race takes', 'Stopwatch'], ['how hot it is outside', 'Thermometer'], ['around a tree trunk', 'Tape measure']]); return { q: `Which tool measures ${T[0]}?`, ans: T[1], opts: shuffle(['Scales', 'Measuring jug', 'Ruler', 'Stopwatch', 'Thermometer', 'Tape measure'].filter(x => x !== T[1])).slice(0, 3).concat(T[1]), why: `We use a ${T[1].toLowerCase()} for ${T[0]}.` }; }
    ],
    medium: [
      () => { const s = ri(1, 5), L = ri(2, 6), e = s + L; return { q: `This bar does NOT start at 0. How long is it?`, vis: V.ruler(s, e), ans: L + ' cm', opts: numOpts(L, [e, s, L + 1]).map(x => x + ' cm'), why: `Count the jumps: from ${s} to ${e} is ${L} cm.` }; },
      () => { const T = pick([['a pencil', 'cm'], ['a bag of potatoes', 'kg'], ['a bottle of water', 'litres'], ['the length of a football pitch', 'metres']]); return { q: `Which unit would you use for ${T[0]}?`, ans: T[1], opts: ['cm', 'kg', 'litres', 'metres'], why: `cm and metres for length, kg for mass, litres for capacity.` }; }
    ],
    hard: [
      () => { const a = ri(4, 12), b = ri(1, a - 1); return { q: 'How much LONGER is the red bar than the green bar?', vis: V.ruler(0, a, 0, b), ans: (a - b) + ' cm', opts: numOpts(a - b, [a, b, a + b]).map(x => x + ' cm'), why: `${a} − ${b} = ${a - b} cm.` }; },
      () => ({ q: 'Why can we not use a ruler to measure around a tree trunk?', ans: 'A ruler is stiff and cannot bend', opts: ['A ruler is stiff and cannot bend', 'Trees are too short', 'Rulers only measure water'], why: 'A tape measure is bendy, so it can wrap around curved things.' }),
      () => { const s = ri(0, 3), e = ri(s + 3, 12); return { q: `A worm starts at ${s} cm and ends at ${e} cm. How long is it?`, ans: (e - s) + ' cm', opts: numOpts(e - s, [e, e + s, e - s + 1]).map(x => x + ' cm'), why: `${e} − ${s} = ${e - s} cm.` }; }
    ],
    reflect: ['I started at zero', 'I counted the jumps', 'I subtracted', 'I thought about what each tool does']
  },
  shapes: {
    hint: 'Count the straight sides. For symmetry, imagine folding along the line.',
    easy: [
      () => { const n = pick(Object.keys(shapeNames)); return { q: 'What is this shape called?', vis: V.shape(n), ans: n, opts: shuffle(Object.keys(shapeNames).filter(x => x !== n)).slice(0, 3).concat(n), why: n === 'circle' ? 'A circle is perfectly round.' : `It has ${sidesOf[n]} sides.` }; },
      () => { const n = pick(['triangle', 'square', 'pentagon', 'hexagon', 'octagon']), s = sidesOf[n]; return { q: `How many sides does a ${n} have?`, vis: V.shape(n), ans: s, opts: numOpts(s, [s + 1, s - 1, s + 2]), why: `A ${n} has ${s} sides.` }; }
    ],
    medium: [
      () => { const n = pick(['triangle', 'rectangle', 'pentagon', 'hexagon', 'octagon']), s = sidesOf[n]; return { q: `How many vertices (corners) does this shape have?`, vis: V.shape(n), ans: s, opts: numOpts(s, [s + 1, s - 1, s * 2]), why: `A ${n} has ${s} corners – the same as its sides.` }; },
      () => { const c = pick([['square', [100, 10, 100, 190], 'Yes'], ['rectangle', [10, 90, 190, 90], 'Yes'], ['heart', [100, 30, 100, 190], 'Yes'], ['rectangle', [15, 45, 185, 135], 'No'], ['parallelogram', [100, 30, 100, 160], 'No'], ['lshape', [105, 10, 105, 185], 'No'], ['isosceles', [100, 5, 100, 190], 'Yes']]); return { q: 'Is the dashed line a line of symmetry?', vis: V.shape(c[0], c[1]), ans: c[2], opts: ['Yes', 'No'], why: c[2] === 'Yes' ? 'If you fold on the line, both halves match.' : 'If you fold on the line, the halves do NOT match.' }; },
      () => { const n = pick(['square', 'circle', 'heart', 'lshape', 'parallelogram']); const sym = ['square', 'circle', 'heart'].includes(n) ? 'Symmetrical' : 'Not symmetrical'; return { q: 'Is this shape symmetrical?', vis: V.shape(n), ans: sym, opts: ['Symmetrical', 'Not symmetrical'], why: sym === 'Symmetrical' ? 'You can fold it so both halves match.' : 'There is no fold where both halves match.' }; }
    ],
    hard: [
      () => { const c = pick([['square', 4], ['rectangle', 2], ['triangle', 3], ['hexagon', 6], ['heart', 1], ['lshape', 0], ['isosceles', 1], ['kite', 1]]); return { q: 'How many lines of symmetry does this shape have?', vis: V.shape(c[0]), ans: c[1], opts: numOpts(c[1], [c[1] + 1, c[1] - 1, c[1] + 2]), why: `It has ${c[1]} line${c[1] === 1 ? '' : 's'} of symmetry.` }; },
      () => { const c = pick([['A', 'vertical'], ['H', 'both'], ['B', 'horizontal'], ['T', 'vertical'], ['E', 'horizontal'], ['F', 'none']]); const lab = { vertical: 'Up and down (vertical)', horizontal: 'Side to side (horizontal)', both: 'Both', none: 'None' }; return { q: `Where are the lines of symmetry on the letter ${c[0]}?`, vis: `<div style="font:800 120px 'Nunito';line-height:1">${c[0]}</div>`, ans: lab[c[1]], opts: Object.values(lab), why: `${c[0]}: ${lab[c[1]].toLowerCase()}.` }; },
      () => ({ q: 'Which shape is a REGULAR polygon?', ans: 'A square', opts: ['A square', 'A rectangle', 'An L-shape', 'A kite'], why: 'Regular means all sides and all angles are the same. Only the square has that here.' })
    ],
    reflect: ['I counted sides', 'I imagined folding it', 'I traced it with my finger', 'I remembered the shape name']
  },
  tables: {
    hint: 'Multiply means groups of. Count in 2s, 5s or 10s.',
    easy: [
      () => { const g = ri(2, 5), n = pick([2, 5]), t = g * n; return { q: `${g} groups of ${n}. How many altogether?`, vis: V.groups(g, n), ans: t, opts: numOpts(t, [g + n, t + n, t - n]), why: `${Array(g).fill(n).join(' + ')} = ${t}.` }; },
      () => { const st = pick([2, 5, 10]), k = ri(1, 7), seq = [k, k + 1, k + 2, k + 3].map(i => i * st), m = ri(1, 3), a = seq[m]; return { q: `Count in ${st}s. What is missing?`, vis: V.seq(seq.map((x, i) => i === m ? '?' : x)), ans: a, opts: numOpts(a, [a + 1, a + st, a - st]), why: `Add ${st} each time.` }; }
    ],
    medium: [
      () => { const a = pick([2, 5, 10]), b = ri(1, 10), t = a * b; return { q: `${b} × ${a} = ?`, ans: t, opts: numOpts(t, [t + a, t - a, a + b]), why: `${b} groups of ${a} = ${t}.` }; },
      () => { const r = ri(2, 5), c = ri(2, 6), t = r * c; return { q: `How many dots? (${r} rows of ${c})`, vis: V.array(r, c), ans: t, opts: numOpts(t, [r + c, t + c, t - r]), why: `${r} × ${c} = ${t}.` }; }
    ],
    hard: [
      () => { const a = pick([2, 5, 10]), b = ri(2, 10), t = a * b; return { q: `${t} sweets shared equally between ${a} friends. How many each?`, ans: b, opts: numOpts(b, [t - a, b + 1, a]), why: `${t} ÷ ${a} = ${b}, because ${b} × ${a} = ${t}.` }; },
      () => { const a = pick([2, 5, 10]), b = ri(2, 10), t = a * b; return { q: `? × ${a} = ${t}`, ans: b, opts: numOpts(b, [b + 1, b - 1, t - a]), why: `Count in ${a}s to ${t}: that is ${b} jumps.` }; },
      () => { const b = ri(2, 9); return { q: `A hand has 5 fingers. How many fingers are on ${b} hands?`, ans: b * 5, opts: numOpts(b * 5, [b + 5, b * 5 + 5, b * 10]), why: `${b} × 5 = ${b * 5}.` }; }
    ],
    reflect: ['I counted in jumps', 'I used groups', 'I used a times table I know', 'I shared them out']
  },
  fractions: {
    hint: 'Count how many EQUAL parts the whole is cut into. That is the bottom number.',
    easy: [
      () => { const c = pick([[2, 1, '1/2'], [4, 1, '1/4'], [4, 3, '3/4']]); return { q: 'What fraction is shaded?', vis: V.frac(pick(['circle', 'rect']), c[0], c[1]), ans: c[2], opts: ['1/2', '1/4', '3/4', '1/3'], why: `${c[1]} of ${c[0]} equal parts are shaded.` }; },
      () => { const eq = Math.random() < .5; return { q: 'Is this cut into two fair halves?', vis: V.frac('rect', 2, 1, eq), ans: eq ? 'Yes, equal parts' : 'No, not equal', opts: ['Yes, equal parts', 'No, not equal'], why: eq ? 'Both parts are the same size.' : 'One part is bigger, so they are not halves.' }; }
    ],
    medium: [
      () => { const n = ri(1, 10) * 2; return { q: `What is half of ${n}?`, ans: n / 2, opts: numOpts(n / 2, [n * 2, n / 2 + 1, n - 2]), why: `Share ${n} into 2 equal groups: ${n / 2} each.` }; },
      () => { const n = pick([4, 8, 12, 16, 20]); return { q: `What is a quarter of ${n}?`, ans: n / 4, opts: numOpts(n / 4, [n / 2, n / 4 + 1, n - 4]), why: `Share ${n} into 4 equal groups: ${n / 4} each.` }; }
    ],
    hard: [
      () => ({ q: 'Which is the same as 1/2?', ans: '2/4', opts: ['2/4', '1/4', '3/4', '4/2'], why: 'Two quarters fill the same space as one half.' }),
      () => { const n = pick([4, 8, 12, 16, 20]); return { q: `What is 3/4 of ${n}?`, ans: 3 * n / 4, opts: numOpts(3 * n / 4, [n / 4, n / 2, n - 1]), why: `1/4 of ${n} is ${n / 4}, so 3/4 is ${n / 4} × 3 = ${3 * n / 4}.` }; },
      () => ({ q: 'Which is bigger: 1/2 or 1/4 of the same pizza?', ans: '1/2', opts: ['1/2', '1/4', 'They are the same'], why: 'Fewer pieces means each piece is bigger. 1/2 is bigger.' })
    ],
    reflect: ['I counted equal parts', 'I shared into groups', 'I pictured a pizza', 'I halved and halved again']
  },
  timemoney: {
    hint: 'Short hand = hour. Long hand: 12 = o\'clock, 6 = half past, 3 = quarter past, 9 = quarter to.',
    easy: [
      () => { const h = ri(1, 12), half = Math.random() < .5, ans = half ? `Half past ${h}` : `${h} o'clock`; return { q: 'What time is it?', vis: V.clock(h, half ? 30 : 0), ans, opts: [...new Set([ans, half ? `${h} o'clock` : `Half past ${h}`, `Half past ${h % 12 + 1}`, `${h % 12 + 1} o'clock`])], why: half ? 'Long hand on 6 means half past.' : 'Long hand on 12 means o\'clock.' }; },
      () => { const a = pick([1, 2, 5, 10, 20, 50]), b = pick([1, 2, 5, 10, 20]), t = a + b; return { q: 'How much money is this?', vis: V.coins([a, b]), ans: t + 'c', opts: numOpts(t, [t + 1, t + 5, a]).map(x => x + 'c'), why: `${a}c + ${b}c = ${t}c.` }; }
    ],
    medium: [
      () => { const h = ri(1, 12), past = Math.random() < .5, ans = past ? `Quarter past ${h}` : `Quarter to ${h % 12 + 1}`; return { q: 'What time is it?', vis: V.clock(h, past ? 15 : 45), ans, opts: [`Quarter past ${h}`, `Quarter to ${h % 12 + 1}`, `Half past ${h}`, `${h} o'clock`], why: past ? 'Long hand on 3 = quarter past.' : 'Long hand on 9 = quarter to the next hour.' }; },
      () => { const cs = [pick([10, 20, 50]), pick([5, 10, 20]), pick([1, 2, 5])], t = cs.reduce((a, b) => a + b); return { q: 'How much money is this?', vis: V.coins(cs), ans: t + 'c', opts: numOpts(t, [t + 10, t - 1, t + 5]).map(x => x + 'c'), why: `Start with the biggest coin: ${cs.join('c + ')}c = ${t}c.` }; }
    ],
    hard: [
      () => { const h = ri(1, 11), m = pick([5, 10, 20, 25]); return { q: 'What time is it?', vis: V.clock(h, m), ans: `${m} past ${h}`, opts: [`${m} past ${h}`, `${m / 5} past ${h}`, `${m} to ${h}`, `${m} past ${h + 1}`], why: `The long hand is on ${m / 5}. Count in 5s: ${m} minutes past ${h}.` }; },
      () => { const cost = pick([15, 25, 35, 45, 60, 75]), pay = cost < 50 ? 50 : 100; return { q: `You pay ${pay === 100 ? '€1' : '50c'} for a ${cost}c sticker. How much change?`, ans: (pay - cost) + 'c', opts: numOpts(pay - cost, [pay - cost + 10, cost, pay - cost - 5]).map(x => x + 'c'), why: `${pay}c − ${cost}c = ${pay - cost}c.` }; }
    ],
    reflect: ['I looked at the long hand', 'I counted in 5s', 'I added the coins', 'I counted up to find change']
  }
};


/* =================== Cambridge "Thinking and Working Mathematically" (TWM) =================== */
const TWM_INFO = {
  Specialising: 'testing examples to see if they fit a rule',
  Generalising: 'spotting a rule that always works',
  Characterising: 'saying what is the same about things',
  Classifying: 'putting things into groups',
  Conjecturing: 'having an idea and predicting what will happen',
  Convincing: 'explaining my thinking so others understand',
  Critiquing: 'finding what is good or wrong in some work',
  Improving: 'making my maths better or quicker'
};
const ASN = ['Always true', 'Sometimes true', 'Never true'];
const asn = (stmt, ans, why) => ({ q: `Is this always, sometimes or never true? "${stmt}"`, ans, opts: ASN.slice(), why, twm: 'Generalising' });
const TW = {
  place: [
    () => pick([asn('2 more than an odd number is an odd number.', 'Always true', 'Try it: 3 → 5, 7 → 9, 21 → 23. Odd + 2 stays odd.'),
      asn('An even number of objects can be shared into 2 equal groups.', 'Always true', 'That is what even means: pairs with nobody left over.'),
      asn('A number with 5 tens is bigger than 50.', 'Sometimes true', '57 is bigger than 50, but 50 itself has 5 tens and is not bigger.'),
      asn('Adding 10 changes the ones digit.', 'Never true', 'Adding 10 changes the tens digit. The ones stay the same: 34 → 44.')]),
    () => { const t = ri(2, 8), good = t * 10 + pick([2, 4, 6, 8]); return { q: `Which number fits BOTH rules: "even" and "has ${t} tens"?`, ans: good, opts: [good, t * 10 + pick([1, 3, 5, 7, 9]), (good % 10) * 10 + t, (t + 1) * 10 + good % 10], why: `${good} has ${t} tens and ends in ${good % 10}, so it is even.`, twm: 'Specialising' }; },
    () => { const a = ri(1, 4) * 10 + ri(5, 9), b = (a % 10) * 10 + Math.floor(a / 10); return { q: `Ali says ${a} > ${b} because ${a % 10} is bigger than ${Math.floor(a / 10)}. Is Ali right?`, ans: `No – compare the tens first`, opts: ['No – compare the tens first', 'Yes – the ones digit is bigger', 'Yes – they are equal'], why: `${b} has ${Math.floor(b / 10)} tens, ${a} has only ${Math.floor(a / 10)} tens. So ${b} > ${a}.`, twm: 'Convincing' }; },
    () => { const o = ri(1, 9), s = [o, o + 10, o + 20, o + 30]; return { q: `What comes next: ${s.join(', ')}, …? What do you notice?`, ans: `${o + 40}`, opts: [`${o + 40}`, `${o + 31}`, `${o + 50}`, `${o + 4}`], why: `Each number is 10 more. The ones digit always stays ${o}!`, twm: 'Conjecturing' }; },
    () => { const n = ri(18, 58), near = Math.round(n / 10) * 10, dots = [...Array(n)].map(() => `<circle cx="${ri(8, 292)}" cy="${ri(8, 132)}" r="6" fill="#0f6f78"/>`).join(''); return { q: 'Estimate first: about how many dots are there?', vis: `<svg viewBox="0 0 300 140" width="320">${dots}</svg>`, ans: `About ${near}`, opts: numOpts(near, [near + 20, near - 20, near + 40, near - 10].filter(x => x > 0 && x % 10 === 0)).slice(0, 4).map(x => `About ${x}`), why: `There are ${n} dots, so about ${near} is a sensible estimate. You could check by counting in 2s.`, twm: 'Conjecturing' }; }
  ],
  bonds: [
    () => ({ q: 'Sam worked out 8 + 5 like this: 8 + 2 = 10, then 10 + 2 = 12. What went wrong?', ans: 'He split 5 into 2 and 2, but 5 is 2 and 3', opts: ['He split 5 into 2 and 2, but 5 is 2 and 3', 'Nothing – 12 is right', 'He should not make 10 first'], why: '8 + 2 = 10, then 10 + 3 = 13.', twm: 'Critiquing' }),
    () => { const a = ri(1, 9); return { q: `If ${a} + ${10 - a} = 10, then ${a * 10} + ${(10 - a) * 10} = ?`, ans: 100, opts: [100, 10, 1000, 110], why: 'Same bond, but with tens. 10 tens = 100.', twm: 'Generalising' }; },
    () => pick([asn('Two odd numbers add up to an even number.', 'Always true', '3 + 5 = 8, 7 + 9 = 16. The two "left over" ones make a pair.'),
      asn('If you add two numbers, the answer is bigger than both of them.', 'Sometimes true', '3 + 4 = 7 is bigger, but 5 + 0 = 5 is not bigger than 5.')]),
    () => { const a = ri(2, 8), b = 10 - a, c = ri(3, 9); return { q: `What is the quickest way to add ${a} + ${c} + ${b}?`, ans: `${a} + ${b} first, then add ${c}`, opts: [`${a} + ${b} first, then add ${c}`, `Count on in ones from ${a}`, `${a} + ${c} first, then add ${b}`], why: `${a} + ${b} = 10. Then 10 + ${c} is easy!`, twm: 'Improving' }; },
    () => { const bad = pick([['4 + 5', '9'], ['3 + 6', '9'], ['2 + 7', '9']]); return { q: 'Which list has ONLY pairs that make 10?', ans: '6 + 4, 3 + 7, 1 + 9', opts: ['6 + 4, 3 + 7, 1 + 9', `6 + 4, ${bad[0]}, 2 + 8`, `5 + 5, ${bad[0]}, 3 + 7`], why: `${bad[0]} = ${bad[1]}, not 10.`, twm: 'Classifying' }; }
  ],
  subtract: [
    () => { const at = ri(4, 9), ao = ri(5, 9), bt = ri(1, at - 1), bo = ri(1, ao - 1), a = at * 10 + ao, b = bt * 10 + bo; return { q: `${a} − ${b}. Step A: subtract the ones, ${ao} − ${bo} = ${ao - bo}. Step B: subtract the tens, ${at * 10} − ${bt * 10} = ${(at - bt) * 10}. Step C: put them together. What is the answer?`, ans: a - b, opts: numOpts(a - b, [ao - bo + (at - bt), a + b, a - b + 10]), why: `${(at - bt) * 10} + ${ao - bo} = ${a - b}.`, twm: 'Convincing' }; },
    () => { const at = ri(4, 9), bt = ri(1, at - 2), a = at * 10 + 2, b = bt * 10 + 7, wrong = (at - bt) * 10 + 5; return { q: `Leo worked out ${a} − ${b} = ${wrong}. He did 7 − 2 = 5 for the ones. What is wrong?`, ans: `You can't take 7 from 2 – break a ten. It's ${a - b}`, opts: [`You can't take 7 from 2 – break a ten. It's ${a - b}`, 'Nothing, it is right', `He should add: ${a + b}`], why: `Make ${a} into ${(at - 1) * 10} and 12. 12 − 7 = 5, ${(at - 1) * 10} − ${bt * 10} = ${(at - 1 - bt) * 10}. Answer ${a - b}.`, twm: 'Critiquing' }; },
    () => ({ q: 'What is the same about 15 − 7, 13 − 5 and 12 − 4?', ans: 'They all have the answer 8', opts: ['They all have the answer 8', 'They all subtract 5', 'They all start with an even number'], why: 'Check each one: 15 − 7 = 8, 13 − 5 = 8, 12 − 4 = 8.', twm: 'Characterising' }),
    () => asn('When you subtract, the answer is smaller than the number you started with.', 'Sometimes true', '10 − 3 = 7 is smaller, but 10 − 0 = 10 stays the same!'),
    () => { const a = ri(41, 49), b = ri(38, a - 1); return { q: `Which is the BEST way to work out ${a} − ${b}?`, ans: `Count up from ${b} to ${a}`, opts: [`Count up from ${b} to ${a}`, `Count back ${b} in ones`, 'Draw ' + a + ' dots'], why: `The numbers are close together, so counting up is quick: ${b} to ${a} is ${a - b}.`, twm: 'Improving' }; }
  ],
  inverse: [
    () => { const a = ri(30, 60), b = ri(11, a - 11), r = a - b; return { q: `How can you PROVE that ${a} − ${b} = ${r}?`, ans: `${r} + ${b} = ${a}`, opts: [`${r} + ${b} = ${a}`, `${a} + ${b} = ${a + b}`, `${b} − ${r} = ${Math.abs(b - r)}`], why: 'Adding back the part you took away gives the whole. Addition undoes subtraction.', twm: 'Convincing' }; },
    () => { const w = ri(7, 12), a = ri(2, w - 2); return { q: `Which three numbers make a fact family with ${w} as the whole?`, ans: `${a}, ${w - a}, ${w}`, opts: [`${a}, ${w - a}, ${w}`, `${a}, ${w - a + 1}, ${w}`, `${a}, ${w}, ${w + a}`], why: `${a} + ${w - a} = ${w}.`, twm: 'Specialising' }; },
    () => asn('A fact family always has 4 different facts.', 'Sometimes true', '5, 5 and 10 only make 2 facts: 5 + 5 = 10 and 10 − 5 = 5.'),
    () => { const w = ri(11, 19), a = ri(3, w - 3), b = w - a; return { q: `Mia wrote: ${a} + ${b} = ${w}, ${b} + ${a} = ${w}, ${w} − ${a} = ${b}, ${a} − ${w} = ${b}. Which one is wrong?`, ans: `${a} − ${w} = ${b}`, opts: [`${a} − ${w} = ${b}`, `${b} + ${a} = ${w}`, `${w} − ${a} = ${b}`], why: 'In a subtraction, start with the whole – the biggest number.', twm: 'Critiquing' }; }
  ],
  measure: [
    () => { const e = ri(5, 12); return { q: `Mia measured her pencil starting at 1 instead of 0. It ends at ${e}. How long is it really?`, ans: `${e - 1} cm`, opts: [`${e - 1} cm`, `${e} cm`, `${e + 1} cm`], why: `From 1 to ${e} is ${e - 1} jumps of 1 cm.`, twm: 'Critiquing' }; },
    () => ({ q: 'Which list has ONLY units for measuring length?', ans: 'cm, metres', opts: ['cm, metres', 'cm, kg', 'litres, metres'], why: 'kg is for mass, litres for capacity.', twm: 'Classifying' }),
    () => ({ q: 'Why do we measure in cm and not in hand spans?', ans: "Hands are different sizes; 1 cm is always the same", opts: ["Hands are different sizes; 1 cm is always the same", 'Hand spans are too fun', 'Rulers are bigger than hands'], why: 'Standard units mean everyone gets the same answer.', twm: 'Convincing' }),
    () => ({ q: 'Predict: which is longer, a car or a pencil? Which unit would you use for the car?', ans: 'The car – metres', opts: ['The car – metres', 'The pencil – metres', 'The car – grams'], why: 'Long things are measured in metres, short things in cm.', twm: 'Conjecturing' })
  ],
  shapes: [
    () => ({ q: 'Which shape does NOT belong in the group "polygons" (straight sides only)?', ans: 'Circle', opts: ['Circle', 'Triangle', 'Hexagon', 'Square'], why: 'A circle has a curved edge, so it is not a polygon.', twm: 'Classifying' }),
    () => ({ q: 'What is the same about a square, a rectangle and a kite?', ans: 'They all have 4 sides', opts: ['They all have 4 sides', 'They all have 4 lines of symmetry', 'They all have equal sides'], why: 'Only the square has 4 lines of symmetry and equal sides, but all three have 4 sides.', twm: 'Characterising' }),
    () => pick([asn('A shape with 4 sides is a square.', 'Sometimes true', 'Rectangles and kites have 4 sides too, but they are not squares.'), asn('A triangle has 3 vertices.', 'Always true', 'Every triangle has 3 sides and 3 corners.'), asn('A circle has a corner.', 'Never true', 'A circle has no corners at all.')]),
    () => ({ q: 'Predict: you fold a square from corner to corner. Will the two halves match?', ans: 'Yes – the diagonal is a line of symmetry', opts: ['Yes – the diagonal is a line of symmetry', 'No – only straight-across folds work', 'Only on Tuesdays'], why: 'A square has 4 lines of symmetry: 2 straight and 2 diagonal.', twm: 'Conjecturing' })
  ],
  tables: [
    () => ({ q: 'Numbers in the 5 times table always end in…', ans: '0 or 5', opts: ['0 or 5', '5 only', 'any digit'], why: '5, 10, 15, 20, 25… the ones digit is always 5 or 0.', twm: 'Generalising' }),
    () => { const n = pick([10, 20, 30, 40]); return { q: 'Which number is in BOTH the 2 and the 5 times tables?', ans: n, opts: [n, 15, 25, 12], why: `${n} is even (2s) and ends in 0 (5s).`, twm: 'Specialising' }; },
    () => ({ q: 'Is 3 × 4 the same as 4 × 3? How do you know?', ans: 'Yes – turn the array round, it has the same dots', opts: ['Yes – turn the array round, it has the same dots', 'No – the numbers are in a different order', 'Only if you count fast'], why: '3 rows of 4 and 4 rows of 3 both have 12 dots.', twm: 'Convincing' })
  ],
  fractions: [
    () => ({ q: 'Tom cut a cake into one big piece and one small piece. He says each is a half. Is he right?', ans: 'No – halves must be equal', opts: ['No – halves must be equal', 'Yes – there are 2 pieces', 'Yes, if he eats the big one'], why: 'A half is one of 2 EQUAL parts.', twm: 'Critiquing' }),
    () => asn('Two quarters make one half.', 'Always true', '2/4 covers the same amount as 1/2.'),
    () => ({ q: 'What is the same about 1/2 of 8 and 2/4 of 8?', ans: 'They are both 4', opts: ['They are both 4', 'They are both 2', 'They are different'], why: '1/2 of 8 = 4 and 2/4 of 8 = 4. They are equivalent!', twm: 'Characterising' })
  ],
  timemoney: [
    () => ({ q: 'Why is the long hand on 6 called "half past"?', ans: 'It has gone half way round the clock', opts: ['It has gone half way round the clock', 'Because 6 is half of 10', 'It is half an hour to 12'], why: 'From 12 to 6 is half of the whole circle – 30 minutes.', twm: 'Convincing' }),
    () => ({ q: 'Which 2 coins make 15c?', ans: '10c and 5c', opts: ['10c and 5c', '10c and 2c', '5c and 5c'], why: '10 + 5 = 15.', twm: 'Specialising' }),
    () => ({ q: 'Zoe says the clock shows 6 o\'clock, but the long hand is on 6 and the short hand is on 3. What did she mix up?', ans: 'She swapped the hands – it is half past 3', opts: ['She swapped the hands – it is half past 3', 'Nothing – it is 6 o\'clock', 'It is 3 o\'clock'], why: 'Short hand = hour (3). Long hand on 6 = half past.', twm: 'Critiquing' })
  ]
};
function twmQ(id) { const q = pick(TW[id])(); q.opts = q.opts.map(String); q.ans = String(q.ans); return q; }
/* Number of the Day (class routine on Seesaw, 26 Oct) */
function numberOfDay() { const d = new Date(), n = 11 + ((d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 37) % 89; return n; }
function nodQuiz() {
  const n = numberOfDay(), t = Math.floor(n / 10), o = n % 10, toTen = (10 - o) % 10, toH = 100 - n;
  const mk = (q, ans, cands, why, twm) => ({ q, ans: String(ans), opts: shuffle(numOpts(ans, cands).map(String)), why, twm });
  return [
    mk(`Number of the day: ${n}. How many tens?`, t, [o, t + 1, n], `${n} = ${t} tens and ${o} ones.`),
    { q: `Is ${n} odd or even?`, ans: n % 2 ? 'Odd' : 'Even', opts: ['Odd', 'Even'], why: `It ends in ${o}.` },
    mk(`What is 10 more than ${n}?`, n + 10, [n + 1, n - 10, n + 100], 'The tens digit goes up by 1.'),
    mk(`What is 10 less than ${n}?`, n - 10, [n - 1, n + 10, n - 11], 'The tens digit goes down by 1.'),
    mk(`How many more to make 100?`, toH, [toH + 10, toH - 10, 100 - t - o], `${n} + ${toH} = 100.`),
    toTen ? mk(`How many more to reach the next ten?`, toTen, [o, toTen + 1, 10], `${n} + ${toTen} = ${n + toTen}.`) : asn(`${n} is a multiple of 10.`, 'Always true', `It ends in 0.`)
  ];
}

/* bank-based units */
function bankQuestion(unit, level) {
  const lvn = { easy: 1, medium: 2, hard: 3 }[level];
  const pool = unit.bank.filter(b => b[0] === lvn);
  return pool;
}
function buildQuiz(subj, unit, level, count = 8) {
  const qs = [];
  if (G[unit.id] && !unit.bank) {
    const gens = G[unit.id][level]; const used = new Set(); let guard = 0;
    while (qs.length < count && guard++ < 200) { const q = gens[(qs.length + guard) % gens.length](); const key = q.q + String(q.ans); if (used.has(key)) continue; used.add(key); q.opts = shuffle(q.opts.map(String)); q.ans = String(q.ans); if (!q.opts.includes(q.ans)) q.opts[0] = q.ans; qs.push(q); }
    const nT = { easy: 1, medium: 2, hard: 3 }[level] || 0, out = shuffle(qs).slice(0, count - nT), seenT = new Set();
    let g2 = 0; while (out.length < count && g2++ < 60) { const t = twmQ(unit.id); if (seenT.has(t.q)) continue; seenT.add(t.q); out.push(t); }
    return shuffle(out);
  }
  const pool = shuffle(bankQuestion(unit, level));
  return pool.slice(0, Math.min(count, pool.length)).map(b => ({ q: b[1], ans: b[2][b[3]], opts: shuffle(b[2]), why: b[4], twm: /odd one out/i.test(b[1]) ? 'Classifying' : /question/i.test(b[1]) ? 'Questioning' : /^why|why\?|why do|why was|why might|why are|why would|why must/i.test(b[1]) ? 'Convincing' : /predict|what would you think|what happens/i.test(b[1]) ? 'Conjecturing' : /fair test|must stay|results/i.test(b[1]) ? 'Specialising' : undefined }));
}

/* =================== router =================== */
let gateOpen = false;
let stopAll = () => {};
function setTab(v) { const map = { home: 'today', today: 'today', memory: 'games', games: 'games', wonder: 'wonder', grownups: 'grownups', basics: 'learn', learn: 'learn' }; const t = map[v] || (SUBJ[v] ? 'learn' : 'today'); document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === t)); }
function render() {
  stopAll(); stopAll = () => {}; hush();
  document.querySelectorAll('.tour,.modal').forEach(x => x.remove());
  const h = (location.hash || '#today').slice(1);
  const [v, id] = h.split('-unit-');
  if (id) { const f = findUnit(id); if (f) { setTab(f.subj); return viewUnit(f.subj, f.unit); } }
  setTab(v);
  if (SUBJ[v]) return viewSubject(v);
  if (v === 'memory' || v === 'games') return viewMemory();
  if (v === 'wonder') return viewWonder();
  if (v === 'grownups') return viewGrown();
  if (v === 'learn') return viewLearn();
  if (v === 'basics') return viewBasics();
  return viewToday();
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

/* =================== HOME =================== */
function viewHome() {
  setTimeout(() => { const b = $('#nmSave'); if (b) b.onclick = () => { const v = $('#nm').value.trim().slice(0, 20); if (v) { S.name = v; saveLocal(); render(); } }; }, 0);
  const d = S.mission[todayKey()] || {};
  const steps = [['memory', 'Warm up your brain in the Memory Gym', '#memory'], ['learn', 'Watch, listen or chant a lesson', '#maths'], ['quiz', 'Practise 8 questions at your level', '#maths'], ['wonder', 'Ask one brave question at the Wonder Tree', '#wonder']];
  const doneN = steps.filter(s => d[s[0]]).length;
  main.innerHTML = `
  <section class="hero">
    <div>
      <h1>Hello ${esc(kidName() || 'brave explorer')}${kidName() ? ', brave explorer' : ''}!</h1>${kidName() ? '' : `<div class="card" style="margin:12px 0"><label for="nm"><b>What's your name?</b></label><div class="row" style="margin-top:8px"><input type="text" id="nm" maxlength="20" style="max-width:260px" placeholder="Your first name"><button class="btn" id="nmSave">Save</button></div></div>`}
      <p class="muted" style="font-size:19px">Every mistake helps your brain grow. Try, think, ask questions, and collect stars.</p>
      <div class="card mission">
        <h3>Today's mission · ${doneN} of 4</h3>
        <ol>${steps.map(s => `<li><span class="tick ${d[s[0]] ? 'done' : ''}">${d[s[0]] ? '✓' : ''}</span><a href="${s[2]}" style="font-weight:700">${s[1]}</a></li>`).join('')}</ol>
        ${doneN === 4 ? '<p class="big" style="color:var(--leaf);margin-top:10px">Mission complete! You are a super explorer!</p>' : ''}
      </div>
    </div>
    <div class="map" aria-label="Adventure island map">
      <svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="640" height="440" fill="#1a8a94"/>
        ${[...Array(14)].map((_, i) => `<path d="M${(i * 53) % 620} ${30 + (i * 71) % 400} q10 -6 20 0 t20 0" stroke="#7fd3d8" stroke-width="3" fill="none" opacity=".6"/>`).join('')}
        <path d="M90 230 C80 120 220 60 340 70 C470 80 580 140 560 250 C545 350 430 400 300 390 C170 380 100 330 90 230Z" fill="#f5d98b"/>
        <path d="M120 230 C115 140 230 95 340 100 C450 105 535 155 525 245 C515 330 420 365 305 360 C190 355 125 310 120 230Z" fill="#8fcf72"/>
        <g fill="#3c9a4b"><circle cx="180" cy="180" r="34"/><circle cx="215" cy="160" r="28"/><circle cx="160" cy="215" r="26"/><rect x="190" y="185" width="10" height="40" fill="#8a5a3c"/></g>
        <path d="M380 150 L430 90 L480 150Z" fill="#8a7f72"/><path d="M415 150 a18 22 0 0 1 36 0Z" fill="#3a2f28"/>
        <rect x="390" y="250" width="70" height="60" rx="8" fill="#fff"/><path d="M410 250 v-20 h30 v20" fill="#cde"/><circle cx="425" cy="285" r="12" fill="#ef5d4b"/>
        <g><rect x="250" y="270" width="80" height="40" rx="8" fill="#ffc93c"/><circle cx="270" cy="290" r="8" fill="#ef5d4b"/><circle cx="310" cy="290" r="8" fill="#0f6f78"/></g>
        <g><rect x="302" y="150" width="14" height="60" fill="#8a5a3c"/><circle cx="309" cy="140" r="44" fill="#2f7d3d"/><circle cx="290" cy="130" r="6" fill="#ffc93c"/><circle cx="325" cy="150" r="6" fill="#ef5d4b"/><circle cx="312" cy="118" r="6" fill="#fff"/></g>
        <path d="M120 395 l10 -18 l10 18Z M520 60 l10 -18 l10 18Z" fill="#fff" opacity=".7"/>
      </svg>
      <a href="#maths" style="left:30%;top:30%">Number Jungle</a>
      <a href="#humanities" style="left:67%;top:22%">Time Cave</a>
      <a href="#science" style="left:68%;top:75%">Science Lab</a>
      <a href="#english" style="left:22%;top:62%">Word Workshop</a>
      <a href="#ict" style="left:84%;top:52%">Code Castle</a>
      <a href="#memory" style="left:45%;top:78%">Memory Gym</a>
      <a href="#wonder" style="left:48%;top:44%">Wonder Tree</a>
    </div>
  </section>
  <section style="margin-top:22px" class="grid">
    ${[['maths', 'Number Jungle', 'All 13 maths units: numbers, calculating, shapes, measures, data'], ['english', 'Word Workshop', 'Phonics, spelling, grammar, reading, writing, speaking'], ['science', 'Science Lab', 'Materials, forces, animals, habitats, light, rocks'], ['humanities', 'Time Cave', 'Memories, archaeologists and the Stone Age'], ['ict', 'Code Castle', 'Algorithms, loops, data, computers, online safety']].map(x => `<a class="card" href="#${x[0]}" style="text-decoration:none;color:inherit"><h3>${x[1]}</h3><p class="muted" style="margin:6px 0 0">${x[2]}</p></a>`).join('')}
  </section>`;
}

/* =================== SUBJECT =================== */
function unitStats(id) {
  const out = { easy: null, medium: null, hard: null };
  ['easy', 'medium', 'hard'].forEach(l => { const ss = S.sessions.filter(s => s.kind === 'quiz' && s.unit === id && s.level === l); if (ss.length) { const last = ss.slice(-3); out[l] = Math.round(100 * last.reduce((a, s) => a + s.correct, 0) / last.reduce((a, s) => a + s.total, 0)); } });
  return out;
}
function viewSubject(k) {
  const sj = SUBJ[k];
  const blurb = { maths: 'Every Cambridge Stage 2 maths topic. Units marked "Learned in class" your class has done; "Coming next" lets you get ahead!', english: 'Every Cambridge Stage 2 English strand: words, sentences, reading, writing and talking.', humanities: 'Travel back in time with your class topics.', science: 'Every Cambridge Stage 2 science topic. Ask, predict, test and find out.', ict: 'Computing the Cambridge way: algorithms, loops, data, computers and staying safe online.' }[k];
  const extra = k === 'maths' ? `<div class="card" style="margin-top:14px;background:var(--sun);color:#173a40"><div class="row" style="justify-content:space-between"><div><h2>Number of the day: ${numberOfDay()}</h2><p style="margin:4px 0 0">Just like in class! Explore today's number in 6 ways.</p></div><button class="btn" id="nodBtn">Start</button></div></div><div id="nodBox"></div>`
    : k === 'english' ? `<div class="card" style="margin-top:14px;background:var(--sun);color:#173a40"><div class="row" style="justify-content:space-between"><div><h2>Spelling bee</h2><p style="margin:4px 0 0">Listen to the word, then pick the correct spelling.</p></div><button class="btn" id="beeBtn">Start</button></div></div><div id="beeBox"></div>`
    : k === 'ict' ? `<div class="card" style="margin-top:14px;background:var(--sun);color:#173a40"><div class="row" style="justify-content:space-between"><div><h2>Robot coder</h2><p style="margin:4px 0 0">Write an algorithm to get the robot to the star. Debug if it goes wrong!</p></div><button class="btn" id="robotBtn">Start</button></div></div><div id="robotBox"></div>` : '';
  main.innerHTML = `<h1>${sj.name}</h1><p class="muted" style="font-size:18px">${blurb}</p>${extra}
  <div class="grid" style="margin-top:16px">${sj.units.map(u => { const st = unitStats(u.id); const pct = Math.round(([st.easy, st.medium, st.hard].filter(x => x != null && x >= 70).length / 3) * 100);
    return `<button class="card unit" data-u="${u.id}"><span class="chip ${u.status === 'next' ? 'next' : ''}">${u.status === 'next' ? 'Coming next' : 'Learned in class · ' + esc(u.when)}</span><h3>${esc(u.title)}</h3><span class="muted small">${esc(u.sub)}</span><span class="bar" aria-label="mastery ${pct}%"><i style="width:${pct}%"></i></span><span class="small muted">Easy ${st.easy ?? '–'}% · Medium ${st.medium ?? '–'}% · Hard ${st.hard ?? '–'}%</span></button>`; }).join('')}</div>`;
  main.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { location.hash = k + '-unit-' + b.dataset.u; });
  if ($('#nodBtn')) $('#nodBtn').onclick = () => runQuiz($('#nodBox'), 'maths', D.maths[0], 'nod', { questions: nodQuiz(), rebuild: nodQuiz, back: () => { $('#nodBox').innerHTML = ''; } });
  if ($('#beeBtn')) $('#beeBtn').onclick = () => spellingBee($('#beeBox'));
  if ($('#robotBtn')) $('#robotBtn').onclick = () => robotCoder($('#robotBox'));
}

/* =================== UNIT =================== */
function viewUnit(subj, u, tab = 'learn') {
  main.innerHTML = `<a href="#${subj}" class="small">← ${SUBJ[subj].name}</a><h1 style="margin-top:6px">${esc(u.title)}</h1><p class="muted">${esc(u.sub)}</p>
  <div class="seg" role="tablist"><button data-t="learn">1 · Learn</button><button data-t="practise">2 · Practise</button><button data-t="brave">3 · Brave challenge</button></div><div id="pane"></div>`;
  const pane = $('#pane');
  const go = t => { stopAll(); stopAll = () => {}; hush(); main.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); if (t === 'learn') paneLearn(pane, subj, u); else if (t === 'practise') paneLevels(pane, subj, u); else paneBrave(pane, subj, u); };
  main.querySelectorAll('.seg button').forEach(b => b.onclick = () => go(b.dataset.t));
  if (pendingStart && pendingStart.unit === u.id) { pendingStart = null; go('practise'); runQuiz(pane, subj, u, suggestLevel(u.id)); return; }
  go(tab);
}
function paneLearn(pane, subj, u) {
  markMission('learn');
  pane.innerHTML = `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">
    <div class="card"><div class="row" style="justify-content:space-between"><h2>The story</h2><button class="btn sun" id="readBtn">Read it to me</button></div>
      <div class="story" style="margin-top:12px">${u.story.map((s, i) => `<p data-n="${i + 1}">${rich(s)}</p>`).join('')}</div>
      ${playHTML(u.id)}
    </div>
    <div style="display:grid;gap:16px;align-content:start">
      ${FACTS[u.id] ? factCardHTML(u.id) : ''}
      <div class="chant"><div class="row" style="justify-content:space-between"><h3>Chant along</h3><button class="btn sun" id="chantBtn">Play the beat</button></div>
        <div id="chantLines" style="margin-top:8px">${u.chant.map(l => `<p>${esc(l)}</p>`).join('')}</div><p class="small" style="opacity:.8;margin:8px 0 0">Clap and say each line when it lights up.</p></div>
      <div class="card"><h3>Watch on YouTube</h3><p class="small muted" style="margin:4px 0 10px">Opens in a new tab. Watch together with a grown-up.</p><div style="display:grid;gap:10px">${u.videos.map(v => `<a class="vid" href="${esc(v.u)}" target="_blank" rel="noopener"><span class="play"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 2 L14 8 L4 14Z" fill="#fff"/></svg></span>${esc(v.t)}</a>`).join('')}</div></div>
      <div class="card"><h3>I wonder…</h3><p class="small muted" style="margin:4px 0 10px">Tap a question to explore it at the Wonder Tree.</p><div style="display:grid;gap:8px">${u.wonder.map(w => `<button class="wonderq" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>
      <button class="btn coral" id="toPractise" style="font-size:20px">I'm ready to practise →</button>
    </div></div>`;
  $('#readBtn').onclick = () => say(u.story.map(plain).join(' '));
  bindFacts(pane);
  pane.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { pendingWonder = b.dataset.w; location.hash = 'wonder'; });
  $('#toPractise').onclick = () => main.querySelector('.seg button[data-t="practise"]').click();
  let playing = false, timer = null;
  const lines = [...pane.querySelectorAll('#chantLines p')];
  const stopChant = () => { playing = false; clearInterval(timer); lines.forEach(l => l.classList.remove('on')); const b = $('#chantBtn'); if (b) b.textContent = 'Play the beat'; };
  $('#chantBtn').onclick = () => {
    if (playing) return stopChant();
    playing = true; $('#chantBtn').textContent = 'Stop'; let beat = 0; const bpm = 96, sp = 60 / bpm;
    const tick = () => { if (!playing) return; drum(beat % 2 === 0 ? 'kick' : 'snare', 0); drum('hat', sp / 2);
      if (beat >= 4) { const li = Math.floor((beat - 4) / 4); lines.forEach((l, i) => l.classList.toggle('on', i === li % lines.length)); if ((beat - 4) % 4 === 0 && li >= lines.length * 2) { stopChant(); addStars(1); sfx.fanfare(); return; } }
      beat++; };
    tick(); timer = setInterval(tick, sp * 1000);
  };
  stopAll = stopChant;
  bindPlay(u.id);
}

/* small hands-on toys */
function playHTML(id) {
  if (id === 'place' || id === 'subtract') return `<div class="card" style="background:var(--sea2);margin-top:12px"><h3>Build a number</h3><div class="row" style="margin:8px 0"><button class="btn" id="tPlus">+ ten</button><button class="btn" id="tMinus">− ten</button><button class="btn sun" id="oPlus">+ one</button><button class="btn sun" id="oMinus">− one</button></div><div id="dview" class="vis"></div><p class="big" id="dnum" style="font-size:28px;text-align:center"></p></div>`;
  if (id === 'bonds' || id === 'inverse') return `<div class="card" style="background:var(--sea2);margin-top:12px"><h3>Ten frame: tap to fill</h3><div id="tf" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:330px;margin:10px auto">${[...Array(10)].map((_, i) => `<button data-i="${i}" style="aspect-ratio:1;border-radius:12px;background:var(--card);border:3px solid var(--sea)"></button>`).join('')}</div><p class="big" id="tfs" style="font-size:26px;text-align:center">0 + 10 = 10</p></div>`;
  if (id === 'shapes') return `<div class="card" style="background:var(--sea2);margin-top:12px"><h3>Mirror painter</h3><p class="small muted">Paint on the left. The mirror copies it on the right!</p><div id="mp" style="display:grid;grid-template-columns:repeat(8,1fr);gap:3px;max-width:340px;margin:10px auto"></div><div class="row" style="justify-content:center"><button class="btn ghost" id="mpClear">Clear</button></div></div>`;
  if (id === 'tables') return `<div class="card" style="background:var(--sea2);margin-top:12px"><h3>Array maker</h3><div class="row"><button class="btn" id="rP">+ row</button><button class="btn" id="rM">− row</button><button class="btn sun" id="cP">+ column</button><button class="btn sun" id="cM">− column</button></div><div id="av" class="vis"></div><p class="big" id="as" style="font-size:26px;text-align:center"></p></div>`;
  if (id === 'timemoney') return `<div class="card" style="background:var(--sea2);margin-top:12px"><h3>Clock spinner</h3><div class="row"><button class="btn" id="m5">+ 5 minutes</button><button class="btn sun" id="h1">+ 1 hour</button></div><div id="cv" class="vis"></div><p class="big" id="cs" style="font-size:26px;text-align:center"></p></div>`;
  return '';
}
function bindPlay(id) {
  if (id === 'place' || id === 'subtract') { let n = 34; const up = () => { $('#dview').innerHTML = V.dienes(n); $('#dnum').textContent = `${n} = ${Math.floor(n / 10)} tens and ${n % 10} ones`; };
    $('#tPlus').onclick = () => { if (n <= 89) n += 10; sfx.click(); up(); }; $('#tMinus').onclick = () => { if (n >= 10) n -= 10; sfx.click(); up(); }; $('#oPlus').onclick = () => { if (n < 99) n++; sfx.click(); up(); }; $('#oMinus').onclick = () => { if (n > 0) n--; sfx.click(); up(); }; up(); }
  if (id === 'bonds' || id === 'inverse') { const st = Array(10).fill(false); const up = () => { const k = st.filter(Boolean).length; $('#tfs').textContent = `${k} + ${10 - k} = 10   ·   10 − ${k} = ${10 - k}`; };
    document.querySelectorAll('#tf button').forEach(b => b.onclick = () => { const i = +b.dataset.i; st[i] = !st[i]; b.style.background = st[i] ? 'var(--coral)' : 'var(--card)'; sfx.click(); up(); }); up(); }
  if (id === 'shapes') { const mp = $('#mp'); const cells = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const b = document.createElement('button'); b.style.cssText = `aspect-ratio:1;border-radius:4px;background:var(--card);${c === 3 ? 'border-right:3px dashed var(--coral)' : ''}`; b.setAttribute('aria-label', 'square'); b.dataset.r = r; b.dataset.c = c; mp.appendChild(b); cells.push(b); }
    const paint = (r, c, on) => { const b = cells[r * 8 + c], m = cells[r * 8 + (7 - c)]; [b, m].forEach(x => x.style.background = on ? 'var(--leaf)' : 'var(--card)'); };
    const grid = Array(64).fill(false);
    mp.onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = +b.dataset.r, c = +b.dataset.c; const cc = c < 4 ? c : 7 - c; grid[r * 8 + cc] = !grid[r * 8 + cc]; paint(r, cc, grid[r * 8 + cc]); sfx.click(); };
    $('#mpClear').onclick = () => { grid.fill(false); cells.forEach(x => x.style.background = 'var(--card)'); }; }
  if (id === 'tables') { let r = 3, c = 4; const up = () => { $('#av').innerHTML = V.array(r, c); $('#as').textContent = `${r} rows of ${c} = ${r} × ${c} = ${r * c}`; };
    $('#rP').onclick = () => { if (r < 6) r++; up(); }; $('#rM').onclick = () => { if (r > 1) r--; up(); }; $('#cP').onclick = () => { if (c < 10) c++; up(); }; $('#cM').onclick = () => { if (c > 1) c--; up(); }; up(); }
  if (id === 'timemoney') { let h = 3, m = 0; const name = () => m === 0 ? `${h} o'clock` : m === 30 ? `Half past ${h}` : m === 15 ? `Quarter past ${h}` : m === 45 ? `Quarter to ${h % 12 + 1}` : m < 30 ? `${m} past ${h}` : `${60 - m} to ${h % 12 + 1}`;
    const up = () => { $('#cv').innerHTML = V.clock(h, m); $('#cs').textContent = name(); };
    $('#m5').onclick = () => { m += 5; if (m === 60) { m = 0; h = h % 12 + 1; } sfx.click(); up(); }; $('#h1').onclick = () => { h = h % 12 + 1; sfx.click(); up(); }; up(); }
}

function suggestLevel(id) {
  const st = unitStats(id);
  if (st.medium != null && st.medium >= 80) return 'hard';
  if (st.easy != null && st.easy >= 80) return 'medium';
  return 'easy';
}
function paneLevels(pane, subj, u) {
  const sug = suggestLevel(u.id), st = unitStats(u.id);
  pane.innerHTML = `<div class="card"><div class="owl">${owl(70)}<div><h2>Choose your level</h2><p class="muted">Professor Hoot suggests <b>${LV[sug]}</b>. Get nearly all right first time (7 out of 8) to move up a level!</p></div></div>
  <div class="levels" style="margin-top:14px">${['easy', 'medium', 'hard'].map(l => `<button class="lvl ${l[0]}" data-l="${l}"><span class="big">${LV[l].split(' (')[0]}${l === sug ? ' ★' : ''}</span><span class="small">${{ easy: 'Easy', medium: 'Medium', hard: 'Hard' }[l]}</span><span>${{ easy: 'Master the basics and feel strong', medium: 'Build confidence with more practice', hard: 'Think, explain and solve problems' }[l]}</span><span class="small">Last score: ${st[l] ?? '–'}%</span></button>`).join('')}</div></div>`;
  pane.querySelectorAll('[data-l]').forEach(b => b.onclick = () => runQuiz(pane, subj, u, b.dataset.l));
}

/* =================== QUIZ RUNNER =================== */
function runQuiz(pane, subj, u, level, opts = {}) {
  if (subj === 'maths' && !opts._paperOk) {
    const msg = 'Get your notebook and pencil. Work out every answer on paper. Remember, I\'m watching you!';
    pane.innerHTML = `<div class="qwrap card" style="text-align:center"><div style="font-size:64px;line-height:1" aria-hidden="true">✏️📒</div><h2 style="margin-top:8px">Notebook and pencil time!</h2><p style="font-size:20px">${esc(msg)}</p><p class="muted">Write down your working for every question, then tap the answer.</p><button class="btn coral" id="paperOk" style="font-size:20px;margin-top:8px">I've got my notebook and pencil ✓</button></div>`;
    say(msg);
    $('#paperOk').onclick = () => { sfx.good(); runQuiz(pane, subj, u, level, Object.assign({}, opts, { _paperOk: true })); };
    return;
  }
  const qs = opts.questions || buildQuiz(subj, u, level, 8);
  const res = qs.map(() => null); const twmTally = {}; let i = 0, tries = 0, t0 = Date.now(), streak = 0, reflected = 0;
  const hintText = G[u.id] ? G[u.id].hint : 'Read every answer carefully. Which one makes the most sense? Why?';
  const show = () => {
    const q = qs[i]; tries = 0;
    pane.innerHTML = `<div class="qwrap card"><div class="qtop"><span class="chip">${LV[level] || 'Brave'} · ${i + 1} of ${qs.length}</span><div class="dots">${qs.map((_, k) => `<i class="${res[k] === true ? 'ok' : res[k] === false ? 'no' : ''} ${k === i ? 'cur' : ''}"></i>`).join('')}</div></div>
      <div class="row" style="justify-content:space-between;align-items:flex-start"><div>${q.twm ? `<span class="chip" style="background:var(--sun);color:#173a40" title="${esc(TWM_INFO[q.twm] || 'asking good questions')}">Thinking skill: ${esc(q.twm)}</span> <span class="small muted">${esc(TWM_INFO[q.twm] || 'asking good questions')}</span>` : ''}<p class="qtext">${esc(q.q)}</p></div><button class="btn ghost" id="hear" aria-label="Read the question aloud">Hear it</button></div>
      ${q.vis ? `<div class="vis">${q.vis}</div>` : ''}${subj === 'maths' ? '<p class="small" style="margin:0 0 10px;font-weight:700;color:var(--sea)">✏️ Work it out in your notebook first, then tap your answer.</p>' : ''}
      <div class="opts">${q.opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="btn ghost" id="hint">Hint, please</button></div>
      <div class="feedback" id="fb"></div></div>`;
    const optWords = q.opts.length > 1 ? q.opts.slice(0, -1).join(', ') + ', or ' + q.opts[q.opts.length - 1] : q.opts[0];
    $('#hear').onclick = () => q.sayText ? say(q.sayText, { owl: false }) : say(`${q.q.replace(/[.?]?$/, '?')} Is it ${optWords}?`, { owl: false });
    if (q.sayText) say(q.sayText, { owl: false });
    $('#hint').onclick = () => { const fb = $('#fb'); fb.className = 'feedback show try'; fb.innerHTML = `<div class="owl">${owl(48)}<div>${esc(hintText)}</div></div>`; };
    pane.querySelectorAll('.opt').forEach(b => b.onclick = () => answer(b));
  };
  const answer = b => {
    const q = qs[i], fb = $('#fb');
    if (b.dataset.o === q.ans) {
      if (res[i] === null) res[i] = tries === 0;
      b.classList.add('ok'); pane.querySelectorAll('.opt').forEach(x => x.disabled = true); sfx.good();
      if (res[i]) { streak++; addStars(1); } else streak = 0;
      const cheer = res[i] ? pick(['Brilliant!', 'Super thinking!', 'You got it!', 'Fantastic!', 'Yes!']) : pick(['You kept trying – that is brave!', 'Great fixing!', 'You worked it out!']);
      const askWhy = !!G[u.id] && res[i] && reflected < 2 && (i % 3 === 1);
      fb.className = 'feedback show good';
      fb.innerHTML = `<div class="owl">${owl(48)}<div><b>${cheer}</b> ${esc(q.why || '')}${askWhy ? `<p style="margin:10px 0 6px"><b>How did you work it out?</b></p><div class="row">${G[u.id].reflect.map(r => `<button class="btn ghost small rf">${esc(r)}</button>`).join('')}</div>` : ''}<div class="row" style="margin-top:12px"><button class="btn" id="next">${i === qs.length - 1 ? 'See my stars' : 'Next →'}</button></div></div></div>`;
      if (askWhy) fb.querySelectorAll('.rf').forEach(x => x.onclick = () => { reflected++; addBrave(1); fb.querySelectorAll('.rf').forEach(y => y.disabled = true); x.style.background = 'var(--sun)'; sfx.click(); });
      $('#next').onclick = () => { i++; if (i < qs.length) show(); else finish(); };
    } else {
      tries++; if (res[i] === null) res[i] = false; b.classList.add('no'); b.disabled = true; sfx.oops(); streak = 0;
      fb.className = 'feedback show try';
      fb.innerHTML = `<div class="owl">${owl(48)}<div><b>${pick(['Nearly! Have another go.', 'Good try! Think again.', 'Mistakes help us learn. Try again!'])}</b>${tries >= 2 ? ' ' + esc(q.why || hintText) : ''}</div></div>`;
    }
  };
  const finish = async () => {
    const correct = res.filter(x => x === true).length, total = qs.length, secs = Math.round((Date.now() - t0) / 1000);
    qs.forEach((q, k) => { if (q.twm) { const a = twmTally[q.twm] || [0, 0]; a[0] += res[k] ? 1 : 0; a[1]++; twmTally[q.twm] = a; } });
    await logSession({ kind: 'quiz', subj, unit: u.id, level: level || 'brave', correct, total, secs, twm: twmTally, paper: subj === 'maths' ? true : undefined });
    markMission('quiz'); addBrave(1); saveState();
    const pass = correct >= Math.ceil(total * 0.8);
    if (pass) { sfx.fanfare(); confetti(); }
    const doneMsg = opts.onDone ? opts.onDone(correct, total) : '';
    const nextL = level === 'easy' ? 'medium' : level === 'medium' ? 'hard' : null;
    pane.innerHTML = `<div class="qwrap card" style="text-align:center"><div style="display:flex;justify-content:center">${owl(96)}</div>
      <h2>${pass ? 'Amazing work!' : correct >= total / 2 ? 'Well done, brave explorer!' : 'You were brave to try!'}</h2>
      <p class="big" style="font-size:44px;color:var(--sea)">${'★'.repeat(correct)}<span style="opacity:.25">${'★'.repeat(total - correct)}</span></p>
      <p style="font-size:19px">${correct} out of ${total} right first time.</p>${doneMsg ? `<p class="big" style="font-size:22px;color:var(--leaf)">${esc(doneMsg)}</p>` : ''}<p><a class="btn sun" href="#today">Back to today's missions</a></p>
      <p class="muted">${pass && nextL ? `You are ready for <b>${LV[nextL]}</b>!` : pass ? 'You beat the hardest level!' : 'Practise this level again, or go back and learn with the story and chant.'}</p>
      <div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="again">Play again</button>${pass && nextL ? `<button class="btn coral" id="up">Try ${LV[nextL]}</button>` : ''}<button class="btn ghost" id="back">Choose level</button></div></div>`;
    $('#again').onclick = () => runQuiz(pane, subj, u, level, opts.questions ? { questions: opts.rebuild() } : {});
    if ($('#up')) $('#up').onclick = () => runQuiz(pane, subj, u, nextL);
    $('#back').onclick = () => opts.back ? opts.back() : paneLevels(pane, subj, u);
  };
  show();
}
function confetti() {
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), P = [...Array(120)].map(() => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height / 2, v: 2 + Math.random() * 4, s: 6 + Math.random() * 8, c: pick(['#ffc93c', '#ef5d4b', '#0f6f78', '#3c9a4b', '#fff']) }));
  let f = 0; const step = () => { x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.y += p.v; p.x += Math.sin((p.y + f) / 30); x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.s * 0.6); }); f++; if (f < 160) requestAnimationFrame(step); else c.remove(); };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) step(); else c.remove();
}

/* Brave challenge: analytical + question making */
function paneBrave(pane, subj, u) {
  const make = () => {
    if (G[u.id] && TW[u.id]) { const tw = [], seen = new Set(); let g = 0; while (tw.length < Math.min(5, TW[u.id].length + 1) && g++ < 60) { const t = twmQ(u.id); if (!seen.has(t.q)) { seen.add(t.q); tw.push(t); } } const hard = buildQuiz(subj, u, 'hard', 3).filter(q => !q.twm).slice(0, 2); return shuffle(tw.concat(hard)).concat([Object.assign(oddOneOut(u.id), { twm: 'Classifying' })]); }
    const b = buildQuiz(subj, u, 'hard', 5); return b;
  };
  pane.innerHTML = `<div class="card"><div class="owl">${owl(70)}<div><h2>Brave challenge</h2><p class="muted">Tricky thinking questions, then you become the teacher and make a question of your own.</p></div></div>
    <div class="row" style="margin-top:14px"><button class="btn coral" id="startB">Start the thinking challenge</button><button class="btn sun" id="makeQ">Make my own question</button></div></div><div id="bq" style="margin-top:16px"></div>`;
  $('#startB').onclick = () => runQuiz($('#bq'), subj, u, 'brave', { questions: make(), rebuild: make, back: () => paneBrave(pane, subj, u) });
  $('#makeQ').onclick = () => {
    const box = $('#bq');
    box.innerHTML = `<div class="card"><h3>Be the teacher!</h3><p class="muted">Write a question about <b>${esc(u.title)}</b> for a grown-up to answer. Start with Who, What, Where, When, Why or How.</p>
      <div class="starters" style="margin:10px 0">${['Why', 'How', 'What if', 'What', 'Where', 'Who', 'When'].map(w => `<button data-s="${w}">${w}…</button>`).join('')}</div>
      <textarea id="myQ" rows="3" placeholder="My question is…"></textarea>
      <label class="row small" style="margin-top:8px"><input type="text" id="myA" placeholder="My answer (so I can check the grown-up!)"></label>
      <div class="row" style="margin-top:10px"><button class="btn" id="saveQ">Save my question</button></div><p id="qmsg" class="muted"></p></div>`;
    box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const t = $('#myQ'); t.value = b.dataset.s + ' ' + t.value.replace(/^(Why|How|What if|What|Where|Who|When)\s*/, ''); t.focus(); });
    $('#saveQ').onclick = async () => { const q = $('#myQ').value.trim(); if (q.length < 5) { $('#qmsg').textContent = 'Write a few more words first!'; return; }
      await logSession({ kind: 'myquestion', subj, unit: u.id, text: q.slice(0, 300), answer: $('#myA').value.trim().slice(0, 300) }); addBrave(3); sfx.fanfare(); saveState();
      $('#qmsg').innerHTML = '<b style="color:var(--leaf)">Saved! +3 brave points. Ask a grown-up your question tonight!</b>'; $('#myQ').value = ''; $('#myA').value = ''; };
  };
}
function oddOneOut(id) {
  const sets = {
    place: [['Even numbers', ['24', '38', '50'], '17'], ['Numbers with 5 tens', ['52', '58', '55'], '25']],
    bonds: [['Pairs that make 10', ['3 + 7', '6 + 4', '9 + 1'], '5 + 4'], ['Pairs that make 20', ['12 + 8', '15 + 5', '11 + 9'], '13 + 6']],
    subtract: [['Answers of 10', ['15 − 5', '12 − 2', '19 − 9'], '14 − 3'], ['Answers of 20', ['30 − 10', '25 − 5', '27 − 7'], '35 − 5']],
    inverse: [['Fact family of 4, 6, 10', ['4 + 6 = 10', '10 − 4 = 6', '6 + 4 = 10'], '10 + 4 = 14'], ['Fact family of 3, 9, 12', ['3 + 9 = 12', '12 − 9 = 3', '12 − 3 = 9'], '9 − 3 = 6']],
    measure: [['Units of length', ['cm', 'metres', 'km'], 'kg'], ['Tools for length', ['Ruler', 'Tape measure', 'Metre stick'], 'Scales']],
    shapes: [['Shapes with 4 sides', ['Square', 'Rectangle', 'Kite'], 'Triangle'], ['Symmetrical letters', ['A', 'H', 'T'], 'F']],
    tables: [['In the 5 times table', ['15', '30', '45'], '32'], ['In the 2 times table', ['14', '18', '20'], '15']],
    fractions: [['The same as one half', ['1/2', '2/4', '5/10'], '1/4'], ['Fair halves of 10', ['5 and 5'], '6 and 4']],
    timemoney: [['Times in the afternoon', ['2 o\'clock pm', '4 o\'clock pm', '3 o\'clock pm'], '8 o\'clock am'], ['Coins worth 10c or more', ['10c', '20c', '50c'], '5c']]
  };
  const s = pick(sets[id]);
  return { q: `Odd one out! Which does NOT belong with the others? (Hint: ${s[0].toLowerCase()})`, ans: s[2], opts: shuffle(s[1].concat(s[2])), why: `The others are all ${s[0].toLowerCase()}. ${s[2]} is not.` };
}

/* =================== MEMORY GYM =================== */
const GAMES = {
  pattern: { name: 'Pattern memory', blurb: 'Squares light up. Remember the pattern and tap the same squares.', skill: 'Pattern memory' },
  simon: { name: 'Sound sequence', blurb: 'Watch and listen to the colour order, then copy it.', skill: 'Sequencing' },
  missing: { name: "What's missing?", blurb: 'Remember the pictures. One will disappear – which one?', skill: 'Visual memory' },
  story: { name: 'Story order', blurb: 'Put the steps in the right order, first to last.', skill: 'Sequencing' },
  robot: { name: 'Robot coder', blurb: 'Plan a route step by step to reach the star.', skill: 'Sequencing and algorithms' }
};
function memBest(g) { const ss = S.sessions.filter(s => s.kind === 'memory' && s.game === g); return ss.length ? Math.max(...ss.map(s => s.score)) : 0; }
function viewMemory() {
  main.innerHTML = `<h1>Brain games</h1><p class="muted" style="font-size:18px">Short brain workouts. Play one each day to make your memory muscles super strong!</p>
  <div class="grid" style="margin-top:14px">${Object.entries(GAMES).map(([k, g]) => `<button class="card unit" data-g="${k}"><span class="chip">${g.skill}</span><h3>${g.name}</h3><span class="muted small">${g.blurb}</span><span class="small"><b>Best: ${memBest(k)}</b></span></button>`).join('')}</div><div id="game" style="margin-top:18px"></div>`;
  main.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { stopAll(); stopAll = () => {}; const k = b.dataset.g; ({ pattern: gamePattern, simon: gameSimon, missing: gameMissing, story: gameStory, robot: robotCoder })[k]($('#game')); $('#game').scrollIntoView({ behavior: 'smooth' }); });
  if (pendingGame) { const g = pendingGame; pendingGame = null; const b = main.querySelector(`[data-g="${g}"]`); if (b) b.click(); }
}
async function endGame(box, game, score, unit) {
  await logSession({ kind: 'memory', game, score }); markMission('memory'); addStars(Math.min(score, 5)); saveState(); sfx.fanfare(); if (score >= memBest(game)) confetti();
  box.innerHTML = `<div class="card" style="text-align:center"><div style="display:flex;justify-content:center">${owl(80)}</div><h2>Great workout!</h2><p class="big" style="font-size:40px;color:var(--sea)">${score} ${unit}</p><p class="muted">Your best: ${memBest(game)}</p><div class="row" style="justify-content:center"><button class="btn" id="again">Play again</button></div></div>`;
  $('#again').onclick = () => ({ pattern: gamePattern, simon: gameSimon, missing: gameMissing, story: gameStory, robot: robotCoder })[game](box);
}
function gamePattern(box) {
  let n = 3, lives = 2, alive = true; stopAll = () => { alive = false; };
  const round = async () => {
    if (!alive) return; const size = n <= 4 ? 3 : n <= 7 ? 4 : 5, cells = size * size, target = new Set(shuffle([...Array(cells).keys()]).slice(0, Math.min(n, cells - 1)));
    box.innerHTML = `<div class="card" style="text-align:center"><h3>Pattern memory · ${n} squares · lives ${'♥'.repeat(lives)}</h3><p class="muted" id="pm">Watch carefully…</p><div class="mgrid" style="grid-template-columns:repeat(${size},1fr)">${[...Array(cells)].map((_, i) => `<button class="cell" data-i="${i}" aria-label="square ${i + 1}" disabled></button>`).join('')}</div></div>`;
    const cs = [...box.querySelectorAll('.cell')]; target.forEach(i => cs[i].classList.add('lit')); await sleep(1200 + n * 250); if (!alive) return; cs.forEach(c => { c.classList.remove('lit'); c.disabled = false; }); $('#pm').textContent = 'Now tap the squares that lit up!';
    let found = 0, wrong = false;
    cs.forEach(c => c.onclick = async () => { const i = +c.dataset.i; if (c.classList.contains('pick')) return;
      if (target.has(i)) { c.classList.add('pick'); sfx.click(); found++; if (found === target.size) { sfx.good(); n++; await sleep(600); round(); } }
      else if (!wrong) { wrong = true; c.classList.add('bad'); sfx.oops(); target.forEach(t => cs[t].classList.add('lit')); lives--; await sleep(1200); if (lives <= 0) endGame(box, 'pattern', n - 1, 'squares remembered'); else round(); } });
  };
  round();
}
function gameSimon(box) {
  const cols = ['#ef5d4b', '#3c9a4b', '#0f6f78', '#ffc93c']; let seq = [pick([0, 1, 2, 3]), pick([0, 1, 2, 3])], lives = 2, alive = true; stopAll = () => { alive = false; };
  box.innerHTML = `<div class="card" style="text-align:center"><h3 id="sh">Sound sequence</h3><p class="muted" id="sm"></p><div class="simon">${cols.map((c, i) => `<button class="pad" data-i="${i}" style="background:${c}" aria-label="pad ${i + 1}"></button>`).join('')}</div></div>`;
  const pads = [...box.querySelectorAll('.pad')];
  const flash = async i => { pads[i].classList.add('lit'); sfx.pad(i); await sleep(420); pads[i].classList.remove('lit'); await sleep(180); };
  const play = async () => { if (!alive) return; $('#sh').textContent = `Sound sequence · ${seq.length} long · lives ${'♥'.repeat(lives)}`; $('#sm').textContent = 'Watch and listen…'; pads.forEach(p => p.disabled = true); await sleep(600); for (const i of seq) { if (!alive) return; await flash(i); } $('#sm').textContent = 'Your turn!'; pads.forEach(p => p.disabled = false); let k = 0;
    pads.forEach(p => p.onclick = async () => { const i = +p.dataset.i; flash(i); if (i === seq[k]) { k++; if (k === seq.length) { pads.forEach(x => x.disabled = true); sfx.good(); await sleep(700); seq.push(pick([0, 1, 2, 3])); play(); } }
      else { pads.forEach(x => x.disabled = true); sfx.oops(); lives--; await sleep(800); if (lives <= 0) endGame(box, 'simon', seq.length - 1, 'in a row'); else play(); } }); };
  play();
}
const ITEMS = ['🍎', '🚗', '🐶', '⭐', '🎈', '🌙', '🐟', '⚽', '🍌', '🦋', '🔑', '🎁', '🐢', '☂️', '🍪', '🚀'];
function gameMissing(box) {
  let k = 3, lives = 2, alive = true; stopAll = () => { alive = false; };
  const round = async () => {
    if (!alive) return; const set = shuffle(ITEMS).slice(0, k), gone = pick(set), rest = shuffle(set.filter(x => x !== gone));
    box.innerHTML = `<div class="card" style="text-align:center"><h3>What's missing? · ${k} pictures · lives ${'♥'.repeat(lives)}</h3><p class="muted" id="mm">Look and remember…</p><div class="items" id="it">${set.map(x => `<span class="item">${x}</span>`).join('')}</div><div class="opts" id="mo"></div></div>`;
    await sleep(2500 + k * 400); if (!alive) return;
    $('#it').innerHTML = rest.map(x => `<span class="item">${x}</span>`).join(''); $('#mm').textContent = 'Which picture disappeared?';
    const choices = shuffle([gone, ...shuffle(ITEMS.filter(x => !set.includes(x))).slice(0, 2), pick(rest)]);
    $('#mo').innerHTML = choices.map(x => `<button class="opt" style="font-size:40px" data-x="${x}">${x}</button>`).join('');
    box.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { box.querySelectorAll('[data-x]').forEach(x => x.disabled = true);
      if (b.dataset.x === gone) { b.classList.add('ok'); sfx.good(); k = Math.min(k + 1, 10); await sleep(700); round(); }
      else { b.classList.add('no'); sfx.oops(); box.querySelector(`[data-x="${gone}"]`).classList.add('ok'); lives--; await sleep(1300); if (lives <= 0) endGame(box, 'missing', k, 'pictures'); else round(); } });
  };
  round();
}
const STORIES = [
  ['Making toast', ['Get a slice of bread', 'Put it in the toaster', 'Wait for it to pop up', 'Spread on some butter']],
  ['Growing a plant', ['Plant a seed in soil', 'Water it', 'A small shoot appears', 'It grows into a flower']],
  ['A butterfly', ['An egg on a leaf', 'A hungry caterpillar', 'A chrysalis', 'A beautiful butterfly']],
  ['Getting ready for school', ['Wake up', 'Get dressed', 'Eat breakfast', 'Walk to school']],
  ['Building a snowman', ['Roll a big snowball', 'Roll a smaller one for the head', 'Put the head on top', 'Add a carrot nose']],
  ['A Stone Age hunt', ['Make a flint spear', 'Follow the animal tracks', 'Hunt for food', 'Cook it on the fire']],
  ['An archaeologist\'s dig', ['Choose a place to dig', 'Dig gently layer by layer', 'Find an artefact', 'Clean it with a soft brush']],
  ['Ice to steam', ['Ice cube in a pan', 'It melts into water', 'The water gets hot', 'It turns into steam']],
  ['Subtracting 32 − 5', ['Start at 32', 'Jump back 2 to 30', 'Jump back 3 more', 'Land on 27']]
];
function gameStory(box) {
  const list = shuffle(STORIES).slice(0, 3); let r = 0, score = 0, alive = true; stopAll = () => { alive = false; };
  const round = () => {
    if (!alive) return; if (r >= list.length) return endGame(box, 'story', score, 'stories in order');
    const [title, steps] = list[r]; const order = shuffle(steps.map((s, i) => i)); let next = 0, mistakes = 0;
    box.innerHTML = `<div class="card"><h3>Story order · ${r + 1} of 3: ${esc(title)}</h3><p class="muted">Tap the step that happens FIRST, then the next…</p><div class="steps">${order.map(i => `<button class="step" data-i="${i}"><b></b>${esc(steps[i])}</button>`).join('')}</div><p id="sm2"></p></div>`;
    box.querySelectorAll('.step').forEach(b => b.onclick = async () => { const i = +b.dataset.i; if (b.classList.contains('done')) return;
      if (i === next) { b.classList.add('done'); b.querySelector('b').textContent = next + 1; next++; sfx.click(); if (next === 4) { if (mistakes === 0) score++; sfx.good(); $('#sm2').innerHTML = `<b style="color:var(--leaf)">${mistakes === 0 ? 'Perfect order!' : 'You got there!'}</b>`; await sleep(1100); r++; round(); } }
      else { mistakes++; sfx.oops(); b.style.borderColor = 'var(--no)'; setTimeout(() => b.style.borderColor = '', 500); } });
  };
  round();
}

/* =================== WONDER TREE =================== */
let pendingWonder = '';
let SAMPLE = null, DICT = null;
CL.use('sample').then(s => { SAMPLE = s; }).catch(() => {});
CL.use('dictation').then(d => { DICT = d; }).catch(() => {});
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const LIB = window.HOOT_LIBRARY || [];
/* tidy a spoken (or typed) question: fillers out, capital letter, I, question mark */
function tidyQuestion(t) {
  let q = String(t || '').replace(/\s+/g, ' ').trim();
  q = q.replace(/\b(um+|uh+|er+m*|hmm+|like,)\s*/gi, '');
  q = q.replace(/\b(\w+)( \1\b)+/gi, '$1');
  q = q.replace(/\bi\b/g, 'I').replace(/\bi'm\b/gi, "I'm").replace(/\bdont\b/gi, "don't").replace(/\bcant\b/gi, "can't").replace(/\bwhats\b/gi, "what's").replace(/\bwont\b/gi, "won't");
  q = q.replace(/^(and|so|okay|ok)\s+/i, '');
  if (!q) return '';
  q = q.charAt(0).toUpperCase() + q.slice(1);
  q = q.replace(/[.!,]+$/, '');
  const asks = /^(why|how|what|where|who|when|which|is|are|do|does|did|can|could|would|will|should)\b/i.test(q);
  if (asks && !q.endsWith('?')) q += '?';
  return q;
}
function libraryMatch(q) {
  const t = ' ' + q.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ';
  let best = null, bestScore = 0;
  const GENERIC = ['how many', 'why', 'old', 'long ago', 'biggest', 'night', 'day', 'light', 'see', 'hear', 'eat', 'food', 'fall', 'grow', 'need', 'change', 'shape', 'colour', 'smell', 'water', 'call', 'voice', 'think', 'learn', 'nothing', 'times', 'hot', 'white', 'round', 'number', 'animal', 'legs'];
  for (const e of LIB) { let sc = 0, strong = false; for (const k of e[0]) { const hit = t.includes(' ' + k + ' ') || (k.length >= 4 && t.includes(' ' + k)); if (!hit) continue; if (GENERIC.includes(k)) sc += 1; else { sc += 2; strong = true; } } if (sc > bestScore && (strong || sc >= 2)) { bestScore = sc; best = e; } }
  return bestScore >= 2 ? best : null;
}
function replyFor(id) { return (S.replies || {})[id]; }
async function loadReplies() {
  if (!db) return;
  try { const snap = await db.collection('replies').get(); S.replies = S.replies || {}; snap.docs.forEach(d => { const v = d.data(); if (v && v.answer) S.replies[d.id] = v.answer; }); saveLocal(); } catch (e) {}
}
/* reusable microphone: types what he says into a box, tidied */
function attachMic(btn, box, note, tidy = tidyQuestion) {
  if (!btn) return;
  let on = false, rec = null, heard = '';
  const label = btn.textContent;
  const done = () => { on = false; btn.textContent = label; if (heard.trim()) { box.value = tidy(heard); if (note) note.innerHTML = '<b>I typed what you said and tidied it.</b> Check it is right.'; sfx.good(); } heard = ''; };
  btn.onclick = () => {
    if (on) { if (DICT) DICT.stop().catch(() => {}); if (rec) rec.stop(); return; }
    heard = ''; box.value = ''; if (note) note.textContent = 'Listening… speak now.';
    if (DICT) {
      DICT.onPartial(({ text }) => { box.value = (heard + ' ' + text).trim(); });
      DICT.onFinal(({ text }) => { heard = (heard + ' ' + text).trim(); box.value = heard; });
      DICT.onState(({ state }) => { if (state === 'listening') { on = true; btn.textContent = '⏹ Stop'; } else if (on) done(); });
      DICT.start().catch(() => { if (note) note.textContent = 'The microphone is not available. You can type instead!'; btn.remove(); });
    } else if (SR) {
      try {
        rec = new SR(); rec.lang = 'en-GB'; rec.interimResults = true; rec.continuous = false;
        rec.onresult = e => { let fin = '', tmp = ''; for (const r of e.results) { if (r.isFinal) fin += r[0].transcript; else tmp += r[0].transcript; } box.value = (fin || tmp).trim(); heard = fin || tmp || heard; };
        rec.onerror = () => { if (note) note.textContent = 'I could not hear that. Try again, or type it.'; };
        rec.onend = done; rec.start(); on = true; btn.textContent = '⏹ Stop';
      } catch (e) { if (note) note.textContent = 'The microphone is not available here. You can type instead!'; }
    }
  };
}
const tidyAnswer = t => { let a = tidyQuestion(t).replace(/\?$/, ''); if (a && !/[.!?]$/.test(a)) a += '.'; return a; };
/* the "your turn" thinking box: records his answer for Professor Hoot to check overnight */
function thinkingBox(holder, yourTurn, fromQ) {
  holder.innerHTML = `<div class="answer" style="margin-top:10px;border:2px solid var(--sun)"><p style="margin:0 0 6px"><b>Your turn to think:</b> ${esc(yourTurn)}</p>
    <textarea class="tk" rows="2" placeholder="I think… because…"></textarea><p class="small muted tkn" style="min-height:18px;margin:4px 0"></p>
    <div class="row">${DICT || SR ? '<button class="btn sun tkm">🎤 Say my answer</button>' : ''}<button class="btn tks">Save my answer</button><button class="btn ghost tkh">Hear the question</button></div></div>`;
  const box = holder.querySelector('.tk'), note = holder.querySelector('.tkn');
  attachMic(holder.querySelector('.tkm'), box, note, tidyAnswer);
  holder.querySelector('.tkh').onclick = () => say('Your turn to think. ' + yourTurn);
  holder.querySelector('.tks').onclick = async () => {
    const ans = tidyAnswer(box.value); if (ans.length < 2) { note.textContent = 'Type or say your answer first!'; return; }
    await logSession({ kind: 'thinking', q: yourTurn.slice(0, 300), a: ans.slice(0, 400), from: (fromQ || '').slice(0, 300), text: (yourTurn + ' → ' + ans).slice(0, 400), answered: false });
    addBrave(2); saveState(); sfx.fanfare();
    holder.innerHTML = `<div class="answer" style="margin-top:10px"><b style="color:var(--leaf)">Brilliant thinking! +2 brave points.</b><p style="margin:6px 0 0">Professor Hoot will check your answer tonight. Come back tomorrow to see what he says!</p></div>`;
    say('Brilliant thinking! Professor Hoot will check your answer tonight. Come back tomorrow to see what he says.');
  };
}
function viewWonder() {
  const all = S.sessions.filter(s => s.kind === 'wonder'), thinks = S.sessions.filter(s => s.kind === 'thinking');
  const mine = all.slice(-6).reverse();
  const seen = S.seenReplies || [];
  const newReplies = all.filter(s => replyFor(s.id) && !seen.includes(s.id));
  const newChecks = thinks.filter(s => replyFor(s.id) && !seen.includes(s.id));
  const waitingThinks = thinks.filter(s => !replyFor(s.id)).length;
  const canSpeak = !!(DICT || SR);
  const CLASS_FROM = 76; /* entries from here on follow class posts and upcoming topics (newest last) */
  const classQs = LIB.slice(CLASS_FROM), ready = classQs.slice(-3).concat(shuffle(classQs.slice(0, -3)).slice(0, 3));
  const sample = shuffle(LIB.slice(0, CLASS_FROM)).slice(0, 5);
  const qa = (e, k) => `<details class="wonderq" style="cursor:pointer"><summary>${esc(e[1])}</summary><p style="font-weight:500;margin:8px 0 4px">${esc(e[2])}</p><p style="margin:0"><b>Your turn:</b> ${esc(e[3])}</p><div class="row" style="margin-top:8px"><button class="btn ghost small" data-hear="${k}">🔊 Hear it</button><button class="btn sun small" data-ans="${k}">✏️ Answer it</button></div><div data-tb="${k}"></div></details>`;
  const lists = { r: ready, s: sample };
  main.innerHTML = `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">
    <div class="card"><div class="owl">${owl(84)}<div><h1>Wonder Tree</h1><p class="muted">Brave explorers ask questions! Type or say your question for Professor Hoot.</p></div></div>
      ${newReplies.length || newChecks.length ? `<div class="answer" style="background:var(--sun);color:#173a40;margin-top:12px">
        ${newReplies.length ? `<b>Professor Hoot replied!</b>${newReplies.map(r => `<p style="margin:8px 0 0"><b>You asked:</b> ${esc(r.text)}<br>${esc(replyFor(r.id))}</p>`).join('')}` : ''}
        ${newChecks.length ? `<p style="margin:${newReplies.length ? '12px' : '0'} 0 0"><b>Professor Hoot checked your thinking!</b></p>${newChecks.map(r => `<p style="margin:8px 0 0"><b>Question:</b> ${esc(r.q || '')}<br><b>You said:</b> ${esc(r.a || '')}<br><b>Professor Hoot:</b> ${esc(replyFor(r.id))}</p>`).join('')}` : ''}
        <div class="row" style="margin-top:10px"><button class="btn ghost" id="hearReplies">🔊 Hear it</button><button class="btn" id="gotIt">Thank you, Professor Hoot!</button></div></div>` : ''}
      <p style="margin:14px 0 6px"><b>Start your question with:</b></p>
      <div class="starters">${['Why', 'How', 'What if', 'What', 'Where', 'Who', 'When'].map(w => `<button data-s="${w}">${w}…</button>`).join('')}</div>
      <textarea id="wq" rows="3" style="margin-top:12px" placeholder="Why do leaves fall off trees?">${esc(pendingWonder)}</textarea>
      <p id="tidyNote" class="small muted" style="min-height:20px;margin:6px 0 0"></p>
      <div class="row" style="margin-top:6px"><button class="btn coral" id="ask">Ask Professor Hoot</button>${canSpeak ? '<button class="btn sun" id="mic">🎤 Say it</button>' : ''}<button class="btn ghost" id="fix">Fix my question</button></div>
      <div id="ans"></div>
    </div>
    <div style="display:grid;gap:16px;align-content:start">
      <div class="card"><h3>Question power</h3><p class="muted small">Good thinkers ask "why" and "how" questions, and try to answer them too.</p>
        <p class="big" style="font-size:36px;color:var(--coral);margin:4px 0">${all.length} question${all.length === 1 ? '' : 's'} asked · ${thinks.length} answer${thinks.length === 1 ? '' : 's'} given</p>
        ${waitingThinks ? `<p class="small"><span class="chip next">${waitingThinks} answer${waitingThinks > 1 ? 's' : ''} waiting for Professor Hoot to check</span></p>` : ''}
        <h3 style="margin-top:12px">Your recent questions</h3>${mine.length ? `<ul>${mine.map(m => `<li>${esc(m.text)} ${replyFor(m.id) || m.answered ? '<span class="chip">answered</span>' : '<span class="chip next">waiting for Professor Hoot</span>'}</li>`).join('')}</ul>` : '<p class="muted">No questions yet. Be brave and ask the first one!</p>'}
      </div>
      <div class="card" style="border:3px solid var(--sun)"><h3>Get ready for class</h3><p class="muted small">Questions about what your class is learning now and next. Read one each evening and answer the "Your turn"!</p><div style="display:grid;gap:8px;margin-top:8px">${ready.map((e, i) => qa(e, 'r' + i)).join('')}</div></div>
      <div class="card"><h3>Questions other explorers asked</h3><p class="muted small">Tap a question to see Professor Hoot's answer.</p><div style="display:grid;gap:8px;margin-top:8px">${sample.map((e, i) => qa(e, 's' + i)).join('')}</div></div>
    </div></div>`;
  pendingWonder = '';
  const entry = k => lists[k[0]][+k.slice(1)];
  main.querySelectorAll('[data-hear]').forEach(b => b.onclick = e => { e.preventDefault(); const en = entry(b.dataset.hear); say(`${en[1]} ${en[2]} Your turn to think: ${en[3]}`); });
  main.querySelectorAll('[data-ans]').forEach(b => b.onclick = e => { e.preventDefault(); const k = b.dataset.ans, en = entry(k); thinkingBox(main.querySelector(`[data-tb="${k}"]`), en[3], en[1]); say('Your turn to think. ' + en[3]); });
  if ($('#hearReplies')) $('#hearReplies').onclick = () => say(newReplies.map(r => `You asked: ${r.text}. ${replyFor(r.id)}`).concat(newChecks.map(r => `The question was: ${r.q}. You said: ${r.a}. Professor Hoot says: ${replyFor(r.id)}`)).join(' '));
  if ($('#gotIt')) $('#gotIt').onclick = () => { S.seenReplies = seen.concat(newReplies.map(r => r.id), newChecks.map(r => r.id)); saveLocal(); addBrave(1); render(); };
  const box = $('#wq'), note = $('#tidyNote');
  main.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { box.value = b.dataset.s + ' ' + box.value.replace(/^(Why|How|What if|What|Where|Who|When)\s*/i, ''); box.focus(); });
  $('#fix').onclick = () => { const before = box.value; box.value = tidyQuestion(before); note.textContent = box.value !== before.trim() ? 'I tidied your question: capital letter, spaces and question mark.' : 'Your question already looks great!'; };
  attachMic($('#mic'), box, note);
  $('#ask').onclick = async () => {
    const q = tidyQuestion(box.value); const out = $('#ans');
    if (q.length < 4) { out.innerHTML = '<p class="muted">Type or say your question first!</p>'; return; }
    box.value = q;
    const rec = { kind: 'wonder', text: q.slice(0, 300), answered: false };
    markMission('wonder'); addBrave(2);
    const showAnswer = (j, source) => {
      out.innerHTML = `<div class="answer">${j.fixed && j.fixed !== q ? `<p class="small"><b>How to write it:</b> ${esc(j.fixed)}</p>` : ''}<p><b>${esc(j.praise || 'What a brave question!')}</b></p><p style="font-size:19px">${esc(j.answer || '')}</p><div class="row"><button class="btn ghost" id="hearA">🔊 Hear it again</button>${source === 'library' ? '<span class="small muted">From Professor Hoot\'s answer book</span>' : ''}</div><div id="tbMain"></div></div>`;
      const speech = `${j.praise || ''} ${j.answer} ${j.yourTurn ? 'Your turn to think: ' + j.yourTurn : ''}`;
      $('#hearA').onclick = () => say(speech);
      if (j.yourTurn) thinkingBox($('#tbMain'), j.yourTurn, q);
      say(speech);
    };
    if (SAMPLE) {
      out.innerHTML = `<div class="answer"><b>Professor Hoot is thinking…</b></div>`;
      try {
        const prompt = `You are Professor Hoot, a kind, funny owl teacher. ${kidName() || 'The child'} is 7, in Year 2 (Cambridge Primary Stage 2) at an international school. He is learning to ask questions bravely and to think for himself. The question may have come from speech-to-text, so it can have small mistakes.
His question: """${q}"""
Reply ONLY with JSON: {"fixed": "his question rewritten with correct spelling, grammar and punctuation, keeping his words and meaning", "praise": "one short sentence praising the question", "answer": "2 to 4 short sentences a 7-year-old understands, with one fun fact", "yourTurn": "one short why/how/what-if question that makes him think about the answer"}.
Rules: simple words, warm tone, true facts. If the question is scary, unsafe, about private things or not for children, give a gentle answer that tells him to talk to a grown-up he trusts.`;
        const r = await SAMPLE(prompt, { modelTier: 'quick', cache: false });
        let j; try { j = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1)); } catch (e) { j = { praise: 'Great question!', answer: r.text, yourTurn: '' }; }
        rec.answered = true; rec.text = (j.fixed || q).slice(0, 300); await logSession(rec); saveState(); showAnswer(j, 'claude'); return;
      } catch (e) { /* fall through to the answer book */ }
    }
    const m = libraryMatch(q);
    if (m) { rec.answered = true; await logSession(rec); saveState(); showAnswer({ praise: 'What a brave question!', answer: m[2], yourTurn: m[3] }, 'library'); return; }
    await logSession(rec); saveState(); sfx.good();
    out.innerHTML = `<div class="answer"><p><b>What a brave question!</b> Professor Hoot needs to look this one up in his big book. Your question is saved, and he will reply soon. Look for "Professor Hoot replied!" here.</p><p class="small muted">Grown-ups: you'll find it on the Grown-ups page under "Waiting for Professor Hoot".</p></div>`;
    say('What a brave question! Professor Hoot needs to look this one up. He will reply soon.');
  };
}

/* =================== GROWN-UPS =================== */
function viewGrown() {
  if (!gateOpen) {
    main.innerHTML = `<div class="card" style="max-width:520px;margin:30px auto;text-align:center"><h2>Grown-ups only</h2><p class="muted">Press and hold the button for 2 seconds.</p><button class="btn coral" id="hold" style="font-size:20px;padding:18px 28px">Hold to enter</button></div>`;
    let t = null; const b = $('#hold');
    const start = e => { e.preventDefault(); b.textContent = 'Keep holding…'; t = setTimeout(() => { gateOpen = true; render(); }, 2000); };
    const stop = () => { clearTimeout(t); if (b.isConnected) b.textContent = 'Hold to enter'; };
    b.addEventListener('pointerdown', start); b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') start(e); }); b.addEventListener('keyup', stop);
    return;
  }
  const ss = S.sessions, week = Date.now() - 7 * 864e5;
  const wk = ss.filter(s => s.t >= week), quizzes = ss.filter(s => s.kind === 'quiz');
  const mins = Math.round(wk.filter(s => s.secs).reduce((a, s) => a + s.secs, 0) / 60);
  const acc = q => { const t = q.reduce((a, s) => a + s.total, 0); return t ? Math.round(100 * q.reduce((a, s) => a + s.correct, 0) / t) : null; };
  const days = new Set(wk.map(s => s.day)).size;
  const qAsked = ss.filter(s => s.kind === 'wonder' || s.kind === 'myquestion').length;
  const unitRow = (subj, u) => { const st = unitStats(u.id); const n = quizzes.filter(s => s.unit === u.id).length; return `<tr><td>${esc(SUBJ[subj].name)}</td><td>${esc(u.title)}</td><td>${u.status === 'next' ? '<span class="chip next">Coming next</span>' : '<span class="chip">In class</span>'}</td><td class="num">${n}</td><td class="num">${st.easy ?? '–'}</td><td class="num">${st.medium ?? '–'}</td><td class="num">${st.hard ?? '–'}</td></tr>`; };
  const syl = D.syllabus.map(r => { const st = r[5] ? unitStats(r[5]) : {}; const best = [st.hard, st.medium, st.easy].find(x => x != null); const lvl = st.hard != null ? 'Hard' : st.medium != null ? 'Medium' : st.easy != null ? 'Easy' : ''; return `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${r[3] === 'class' ? 'Taught · ' + esc(r[4]) : '<span class="chip next">Not yet taught</span>'}</td><td>${best != null ? `${best}% (${lvl})` : r[5] ? 'Not practised yet' : 'Not in app yet'}</td></tr>`; }).join('');
  const qList = ss.filter(s => s.kind === 'wonder' || s.kind === 'myquestion' || s.kind === 'thinking').slice(-12).reverse();
  main.innerHTML = `<h1>Grown-ups' progress page</h1>
  <p class="muted" style="font-size:18px">Goal: by the next report, stronger maths, more questioning and analytical thinking, and better memory and sequencing. ${db ? 'Progress is saved online, so you can check it from any device.' : 'Progress is saved on this device only.'}</p>
  <section class="kpis" style="margin-top:14px">
    <div class="card kpi"><span class="small muted">Days active, last 7</span><div class="big">${days}</div><span class="small">Aim: 5 days</span></div>
    <div class="card kpi"><span class="small muted">Quiz minutes, last 7 days</span><div class="big">${mins}</div><span class="small">Aim: 50</span></div>
    <div class="card kpi"><span class="small muted">Maths first-try accuracy</span><div class="big">${acc(quizzes.filter(s => s.subj === 'maths')) ?? '–'}${acc(quizzes.filter(s => s.subj === 'maths')) != null ? '%' : ''}</div><span class="small">Last 7 days: ${acc(quizzes.filter(s => s.subj === 'maths' && s.t >= week)) ?? '–'}%</span></div>
    <div class="card kpi"><span class="small muted">Maths rounds with notebook ✓</span><div class="big">${quizzes.filter(s => s.subj === 'maths' && s.paper).length}</div><span class="small">He confirms before every maths quiz</span></div>
    <div class="card kpi"><span class="small muted">Questions he asked</span><div class="big">${qAsked}</div><span class="small">Aim: 1 a day</span></div>
  </section>
  <section class="card" style="margin-top:16px"><h2>Memory and sequencing (screener focus)</h2>
    <p class="muted">${CFG.screener ? esc(CFG.screener) + ' found good basic maths, with pattern memory, sequencing and visual memory slightly lower.' : 'These games train pattern memory, sequencing and visual memory.'} Each line shows the score per session. A rising line means the gap is closing. Talk to ${esc(CFG.teacher || 'the class teacher')} if it stays flat after 4–6 weeks.</p>
    <div class="fig" id="memfig"><svg></svg></div>
    <div class="row small" style="margin-top:8px">${Object.entries(GAMES).map(([k, g], i) => `<span><span style="display:inline-block;width:14px;height:4px;background:${['#ef5d4b', '#0f6f78', '#3c9a4b', '#c99a1a', '#7a4fb5'][i]};vertical-align:middle"></span> ${g.name} (best ${memBest(k)})</span>`).join('')}</div>
  </section>
  <section class="card" style="margin-top:16px"><h2>Practice by unit</h2><p class="muted small">Scores are first-try accuracy over the last 3 rounds at each level. 80% or more means he's ready for the next level.</p>
    <div class="scroll"><table class="stack"><thead><tr><th>Area</th><th>Unit</th><th>Status</th><th class="num">Rounds</th><th class="num">Easy %</th><th class="num">Medium %</th><th class="num">Hard %</th></tr></thead><tbody>
    ${Object.keys(SUBJ).map(k => SUBJ[k].units.map(u => unitRow(k, u)).join('')).join('')}</tbody></table></div></section>
  <section class="card" style="margin-top:16px"><h2>Thinking skills (Cambridge "Thinking and Working Mathematically")</h2><p class="muted small">Cambridge builds these thinking skills into maths. They are the analytical and questioning skills the teacher's report asked for. Each quiz includes some of these questions.</p>${twmHTML()}</section>
  <section class="card" style="margin-top:16px"><h2>Year 2 handbook: every Cambridge Stage 2 objective</h2><p class="muted small">From the Cambridge Year 2 objectives document you shared (English, maths, science), plus the Cambridge Primary Computing strands for ICT. Open a subject to see every objective and jump to the matching practice unit.</p>${handbookHTML()}</section>
  <section class="card" style="margin-top:16px"><h2>Taught so far in class</h2><p class="muted small">Dates come from class posts on Seesaw. Humanities isn't in the Cambridge core document, so those rows follow the class topics.</p>
    <div class="scroll"><table class="stack"><thead><tr><th>Subject</th><th>Code</th><th>Objective</th><th>In class</th><th>His practice</th></tr></thead><tbody>${syl}</tbody></table></div></section>
  <section class="card" style="margin-top:16px"><h2>Waiting for Professor Hoot</h2>${waitingHTML()}</section>
  <section class="card" style="margin-top:16px"><h2>Questions and thinking he saved</h2>${qList.length ? `<ul>${qList.map(q => `<li><span class="small muted">${new Date(q.t).toLocaleDateString()} · ${q.kind === 'myquestion' ? 'Question for you' : q.kind === 'thinking' ? 'His thinking' : 'Asked Professor Hoot'}:</span> ${esc(q.text)}${q.answer ? ` <span class="muted">(his answer: ${esc(q.answer)})</span>` : ''}</li>`).join('')}</ul>` : '<p class="muted">Nothing yet.</p>'}</section>
  <section class="card" style="margin-top:16px"><h2>12-week plan to the next report</h2>
    <ol>
      <li><b>Weeks 1–4 · Confidence.</b> Easy level in the units taught in class. Memory Gym daily (2 games). Praise effort and trying again. Aim: 80% on Easy everywhere.</li>
      <li><b>Weeks 5–8 · Strategies and reasoning.</b> Medium level. Ask "How did you work it out?" and "How do you know?" every session. One Wonder Tree question a day. Start Times table gym and Fractions before school teaches them.</li>
      <li><b>Weeks 9–12 · Brave thinking.</b> Hard level and Brave challenges. He makes a question for you every evening. Check memory scores are rising. Revise any unit under 70%.</li>
    </ol>
    <p class="muted small">Talking points for ${esc(CFG.teacher || 'the teacher')}: ask which strategies they want practised at home, whether any screening will be repeated, and whether questions are being asked more often in class.</p>
  </section>
  <section class="card" style="margin-top:16px"><h2>Move progress between devices</h2><p class="muted small">${db ? 'This version saves progress online. To bring in progress from the tablet site, copy it there and paste it here.' : 'This tablet version saves progress on this device only. To keep it online (so Claude can analyse it), copy it here and paste it into the Claude version.'}</p>
    <div class="row"><button class="btn sun" id="copyProg">Copy my progress</button><span id="cpMsg" class="small"></span></div>
    <textarea id="progIn" rows="2" style="margin-top:10px" placeholder="Paste progress here to bring it into this version"></textarea>
    <div class="row" style="margin-top:6px"><button class="btn" id="importProg">Bring it in</button><span id="ipMsg" class="small"></span></div></section>
  <section class="card" style="margin-top:16px"><h2>Send the report to Claude</h2><p class="muted small">Progress on this device stays here. To get Claude's analysis, copy the report and paste it into a chat with Claude.</p><div class="row"><button class="btn sun" id="copyReport">Copy report</button><button class="btn ghost" id="replayTour">Replay the kids' tour</button><span id="repMsg" class="small"></span></div></section>
  <section class="card" style="margin-top:16px"><h2>Voice settings</h2>
    <p class="muted small">Choose how Professor Hoot sounds. ${TTS ? 'This version uses Claude voices.' : 'This uses the voices installed on this device. On an iPad you can add more natural ones: Settings → Accessibility → Spoken Content → Voices → English, then download a voice marked "Enhanced" or "Premium" (for example Serena, Ava or Daniel), and choose it here.'}</p>
    <div class="row" style="margin-top:8px"><label for="vSel"><b>Voice</b></label>
      <select id="vSel" style="font:inherit;padding:10px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);max-width:100%">${TTS ? ['buttery', 'airy', 'glassy', 'rounded'].map(v => `<option value="${v}" ${(S.claudeVoice || 'buttery') === v ? 'selected' : ''}>${v[0].toUpperCase() + v.slice(1)}</option>`).join('') : `<option value="">Best available (automatic)</option>` + (loadVoices(), VOICES).map(v => `<option value="${esc(v.name)}" ${S.voiceName === v.name ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></div>
    <div class="row" style="margin-top:10px"><label for="vRate"><b>Speed</b></label><input type="range" id="vRate" min="0.75" max="1.2" step="0.05" value="${S.rate || 0.95}" style="width:220px"><span id="vRateV" class="small">${S.rate || 0.95}</span></div>
    <div class="row" style="margin-top:10px"><button class="btn sun" id="vTest">🔊 Test the voice</button></div>
  </section>
  <section class="card" style="margin-top:16px"><h2>Reset</h2><p class="muted small">Clears progress saved on this device only.</p><button class="btn ghost" id="resetLocal">Clear this device</button> <span id="rmsg" class="small"></span></section>`;
  bindWaiting();
  $('#copyReport').onclick = () => navigator.clipboard.writeText(reportText()).then(() => { $('#repMsg').textContent = 'Copied! Paste it into a chat with Claude.'; }).catch(() => { $('#repMsg').textContent = 'Could not copy on this device.'; });
  $('#copyProg').onclick = () => { const data = { v: 1, sessions: S.sessions, trophies: S.trophies || {}, pathStep: S.pathStep || 0, stars: S.stars, brave: S.brave, replies: S.replies || {}, name: S.name || '' }; const code = 'BRAVE1:' + btoa(unescape(encodeURIComponent(JSON.stringify(data)))); navigator.clipboard.writeText(code).then(() => { $('#cpMsg').textContent = `Copied ${S.sessions.length} activities. Paste it into the other version's Grown-ups page.`; }).catch(() => { $('#progIn').value = code; $('#cpMsg').textContent = 'Could not copy automatically: the code is in the box below. Select it and copy it.'; }); };
  $('#importProg').onclick = async () => {
    const raw = $('#progIn').value.trim(); if (!raw.startsWith('BRAVE1:')) { $('#ipMsg').textContent = 'That does not look like a progress code.'; return; }
    let d; try { d = JSON.parse(decodeURIComponent(escape(atob(raw.slice(7))))); } catch (e) { $('#ipMsg').textContent = 'Sorry, that code could not be read.'; return; }
    const seen = new Set(S.sessions.map(x => x.id)); const add = (d.sessions || []).filter(x => x && x.id && !seen.has(x.id));
    S.sessions = S.sessions.concat(add).sort((a, b) => a.t - b.t);
    S.trophies = Object.assign({}, d.trophies || {}, S.trophies || {}); S.pathStep = Math.max(S.pathStep || 0, d.pathStep || 0);
    S.stars = Math.max(S.stars, d.stars || 0); S.brave = Math.max(S.brave, d.brave || 0); S.replies = Object.assign({}, d.replies || {}, S.replies || {}); if (!S.name && d.name) S.name = d.name;
    saveLocal(); await saveState(); refreshPills();
    if (db) { $('#ipMsg').textContent = 'Saving online…'; for (const x of add) { try { await db.collection('sessions').doc(x.id).set(x); } catch (e) {} } }
    $('#ipMsg').textContent = `Brought in ${add.length} new activities${db ? ' and saved them online' : ''}.`; $('#progIn').value = '';
  };
  $('#replayTour').onclick = () => { S.tourDone = false; saveLocal(); location.hash = 'today'; };
  $('#vSel').onchange = e => { if (TTS) S.claudeVoice = e.target.value; else S.voiceName = e.target.value; saveLocal(); };
  $('#vRate').oninput = e => { S.rate = +e.target.value; $('#vRateV').textContent = S.rate; saveLocal(); };
  $('#vTest').onclick = () => say('Hello! I am Professor Hoot. Why is the sky blue? Sunlight is made of all the colours of the rainbow! Your turn to think: why does the sky look black at night?');
  drawMem();
  const ro = new ResizeObserver(drawMem); ro.observe($('#memfig')); stopAll = () => ro.disconnect();
  let armed = false; $('#resetLocal').onclick = () => { if (!armed) { armed = true; $('#rmsg').textContent = 'Click again to confirm.'; return; } S = { stars: 0, brave: 0, levels: {}, mission: {}, sessions: [], sound: S.sound }; saveLocal(); refreshPills(); $('#rmsg').textContent = 'Cleared on this device.'; };
}

function waitingList() { return S.sessions.filter(s => (s.kind === 'wonder' && !s.answered && !replyFor(s.id)) || (s.kind === 'thinking' && !replyFor(s.id))); }
function waitingHTML() {
  const w = waitingList();
  if (!w.length) return '<p class="muted">Nothing waiting. Every question and answer has a reply from Professor Hoot.</p>';
  return `<p class="muted small">Questions Professor Hoot couldn't answer yet, and "Your turn" answers waiting to be checked. Type a reply as Professor Hoot (he sees it at the Wonder Tree), or copy them all and paste them to Claude in a chat.${db ? ' The nightly update also answers and checks these automatically.' : ''}</p>
    <div class="row" style="margin:8px 0"><button class="btn sun" id="copyQs">Copy all for Claude</button><span id="copyMsg" class="small"></span></div>
    ${w.map(q => `<div style="border-top:1px dashed var(--line);padding:10px 0"><p style="margin:0 0 6px"><span class="small muted">${new Date(q.t).toLocaleDateString()} · ${q.kind === 'thinking' ? 'His answer to check' : 'His question'}</span><br>${q.kind === 'thinking' ? `<b>Question:</b> ${esc(q.q || '')}<br><b>He said:</b> ${esc(q.a || q.text)}` : `<b>${esc(q.text)}</b>`}</p><textarea rows="2" data-reply="${esc(q.id)}" placeholder="${q.kind === 'thinking' ? 'Professor Hoot\'s feedback: praise, right or nearly, the correct idea, one small next question' : 'Professor Hoot\'s answer: 2–3 short sentences, then a question back'}"></textarea><button class="btn" data-send="${esc(q.id)}" style="margin-top:6px">Send reply</button></div>`).join('')}`;
}
function bindWaiting() {
  const c = $('#copyQs');
  if (c) c.onclick = () => { const txt = 'My son (Year 2, age 7) is using his learning app. For each item below: if it is a QUESTION, answer it in 2-3 simple sentences with a fun fact and ask him one question back. If it is an ANSWER to check, praise his thinking, say if he is right or nearly right, gently explain the correct idea, and ask one small next question.\n' + waitingList().map((q, i) => q.kind === 'thinking' ? `${i + 1}. ANSWER TO CHECK – question: ${q.q} – he said: ${q.a}` : `${i + 1}. QUESTION: ${q.text}`).join('\n'); navigator.clipboard.writeText(txt).then(() => { $('#copyMsg').textContent = 'Copied! Paste it into a chat with Claude.'; }).catch(() => { $('#copyMsg').textContent = 'Could not copy. Select the questions and copy them by hand.'; }); };
  main.querySelectorAll('[data-send]').forEach(b => b.onclick = async () => {
    const id = b.dataset.send, ta = main.querySelector(`[data-reply="${CSS.escape(id)}"]`), a = ta.value.trim(); if (!a) return;
    S.replies = S.replies || {}; S.replies[id] = a.slice(0, 800); saveLocal();
    if (db) { try { await db.collection('replies').doc(id).set({ answer: a.slice(0, 800), t: Date.now(), by: 'grown-up' }); } catch (e) {} }
    b.replaceWith(Object.assign(document.createElement('p'), { innerHTML: '<b style="color:var(--leaf)">Sent! He will see it at the Wonder Tree.</b>' })); ta.disabled = true;
  });
}
function drawMem() {
  const fig = $('#memfig'); if (!fig) return; const svg = fig.querySelector('svg'); const W = fig.clientWidth, H = fig.clientHeight;
  const games = Object.keys(GAMES), colors = ['#ef5d4b', '#0f6f78', '#3c9a4b', '#c99a1a', '#7a4fb5'];
  const data = games.map(g => S.sessions.filter(s => s.kind === 'memory' && s.game === g).slice(-30).map(s => s.score));
  const maxN = Math.max(2, ...data.map(d => d.length)), maxY = Math.max(5, ...data.flat());
  const L = 36, R = 12, T = 12, B = 28, X = i => L + (W - L - R) * (maxN === 1 ? 0 : i / (maxN - 1)), Y = v => T + (H - T - B) * (1 - v / maxY);
  let s = '';
  for (let v = 0; v <= maxY; v += Math.ceil(maxY / 5)) s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="var(--soft)">${v}</text>`;
  s += `<text x="${L}" y="${H - 6}" font-size="12" fill="var(--soft)">older</text><text x="${W - R}" y="${H - 6}" text-anchor="end" font-size="12" fill="var(--soft)">newest session</text>`;
  data.forEach((d, gi) => { if (!d.length) return; s += `<polyline fill="none" stroke="${colors[gi]}" stroke-width="3" points="${d.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/>` + d.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${colors[gi]}"/>`).join(''); });
  if (!data.flat().length) s += `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--soft)" font-size="15">Scores will appear after the first Memory Gym games.</text>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s;
}


/* =================== SPELLING BEE (English) =================== */
const BEE = [
  ['because', 'I smiled because I was happy.', 'becuase', 'becos'], ['made', 'We made a cake.', 'maed', 'mayd'], ['like', 'I like the sea.', 'lyke', 'liek'],
  ['home', 'We walked home.', 'hoam', 'hom'], ['rain', 'The rain is falling.', 'rane', 'rayn'], ['great', 'You did a great job.', 'graet', 'grayt'],
  ['happily', 'The dog wagged its tail happily.', 'happyly', 'hapily'], ['unhappy', 'The whale was unhappy.', 'unhapy', 'onhappy'], ['careful', 'Be careful on the ice.', 'carefull', 'carful'],
  ['quickly', 'She ran quickly.', 'quikly', 'quickley'], ['biggest', 'The biggest wave crashed.', 'bigest', 'biggist'], ['mice', 'Three mice ran away.', 'mise', 'mices'],
  ['blew', 'The wind blew hard.', 'blue', 'bloo'], ['tail', 'The dog wagged its tail.', 'tale', 'tayl'], ['night', 'The stars shine at night.', 'nite', 'nigt'],
  ['friend', 'My best friend is kind.', 'freind', 'frend'], ['said', '"Hello," said Noi.', 'sed', 'siad'], ['people', 'Stone Age people hunted.', 'peeple', 'pepole'],
  ['water', 'Fish live in water.', 'worter', 'watter'], ['there', 'The cave is over there.', 'thare', 'ther'], ['could', 'Could you help me?', 'cud', 'culd'],
  ['beautiful', 'A beautiful butterfly flew by.', 'beutiful', 'beautifull'], ['whale', 'The whale swam away.', 'wale', 'whail'], ['jumped', 'The frog jumped.', 'jumpt', 'jumpped'],
  ['disappear', 'Watch the magic coin disappear.', 'dissapear', 'disapear']
];
function beeQuiz() { return shuffle(BEE).slice(0, 8).map(w => ({ q: 'Listen, then pick the correct spelling.', sayText: `${w[0]}. ${w[1]} ${w[0]}.`, ans: w[0], opts: shuffle([w[0], w[2], w[3]]), why: `"${w[0]}" – as in: ${w[1]}` })); }
function spellingBee(box) { runQuiz(box, 'english', D.english[0], 'bee', { questions: beeQuiz(), rebuild: beeQuiz, back: () => { box.innerHTML = ''; } }); }

/* =================== ROBOT CODER (ICT) =================== */
function robotCoder(box) {
  let level = 1, alive = true; stopAll = () => { alive = false; };
  const DIRS = { up: [0, -1, '↑'], down: [0, 1, '↓'], left: [-1, 0, '←'], right: [1, 0, '→'] };
  const make = () => {
    const N = level < 4 ? 5 : 6;
    for (let tries = 0; tries < 200; tries++) {
      const rocks = new Set(), s = [ri(0, N - 1), ri(0, N - 1)], g = [ri(0, N - 1), ri(0, N - 1)];
      if (Math.abs(s[0] - g[0]) + Math.abs(s[1] - g[1]) < Math.min(2 + level, 2 * N - 3)) continue;
      while (rocks.size < Math.min(level + 1, 8)) { const r = ri(0, N - 1) + ',' + ri(0, N - 1); if (r !== s.join() && r !== g.join()) rocks.add(r); }
      const seen = new Set([s.join()]), q = [s]; let ok = false;
      while (q.length) { const [x, y] = q.shift(); if (x === g[0] && y === g[1]) { ok = true; break; } for (const d of Object.values(DIRS)) { const nx = x + d[0], ny = y + d[1], k = nx + ',' + ny; if (nx >= 0 && ny >= 0 && nx < N && ny < N && !rocks.has(k) && !seen.has(k)) { seen.add(k); q.push([nx, ny]); } } }
      if (ok) return { N, s, g, rocks };
    }
    return { N: 5, s: [0, 4], g: [4, 0], rocks: new Set() };
  };
  let P, prog = [];
  const draw = (pos, msg) => {
    const cell = (x, y) => { const k = x + ',' + y; const robot = pos[0] === x && pos[1] === y; return `<div class="cell" style="display:grid;place-items:center;font-size:28px;${P.rocks.has(k) ? 'background:#8a7f72;border-color:#8a7f72' : ''}">${robot ? '🤖' : x === P.g[0] && y === P.g[1] ? '⭐' : ''}</div>`; };
    box.innerHTML = `<div class="card"><h3>Robot coder · level ${level}</h3><p class="muted">Tap arrows to write your algorithm. Grey squares are rocks – go around them!</p>
      <div class="mgrid" style="grid-template-columns:repeat(${P.N},1fr);max-width:${P.N * 64}px">${[...Array(P.N * P.N)].map((_, i) => cell(i % P.N, Math.floor(i / P.N))).join('')}</div>
      <div class="row" style="justify-content:center">${Object.entries(DIRS).map(([k, d]) => `<button class="btn ghost" data-d="${k}" style="font-size:26px;min-width:64px" aria-label="${k}">${d[2]}</button>`).join('')}</div>
      <p style="text-align:center;font:800 26px 'Baloo 2';min-height:40px;letter-spacing:4px">${prog.map(k => DIRS[k][2]).join(' ') || '<span class="muted small" style="letter-spacing:0">Your program appears here</span>'}</p>
      <div class="row" style="justify-content:center"><button class="btn coral" id="run">Run</button><button class="btn ghost" id="undo">Undo</button><button class="btn ghost" id="clear">Clear</button></div>
      <p id="rmsg2" style="text-align:center;font-weight:700">${msg || ''}</p></div>`;
    box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (prog.length < 20) { prog.push(b.dataset.d); sfx.click(); draw(P.s); } });
    $('#undo').onclick = () => { prog.pop(); draw(P.s); }; $('#clear').onclick = () => { prog = []; draw(P.s); };
    $('#run').onclick = run;
  };
  const run = async () => {
    let pos = P.s.slice();
    for (let i = 0; i < prog.length; i++) {
      if (!alive) return; const d = DIRS[prog[i]], nx = pos[0] + d[0], ny = pos[1] + d[1];
      if (nx < 0 || ny < 0 || nx >= P.N || ny >= P.N || P.rocks.has(nx + ',' + ny)) { sfx.oops(); draw(pos, `Bug found at step ${i + 1} (${d[2]}): the robot would ${P.rocks.has(nx + ',' + ny) ? 'bump into a rock' : 'fall off the edge'}. Debug it and run again!`); return; }
      pos = [nx, ny]; draw(pos); sfx.click(); await sleep(380);
    }
    if (pos[0] === P.g[0] && pos[1] === P.g[1]) {
      sfx.good(); addStars(1); await logSession({ kind: 'memory', game: 'robot', score: level }); markMission('memory');
      box.querySelector('#rmsg2').innerHTML = `<b style="color:var(--leaf)">The robot reached the star in ${prog.length} steps! </b><button class="btn" id="nextL">Next level</button>`;
      $('#nextL').onclick = () => { level++; P = make(); prog = []; draw(P.s); };
    } else { sfx.oops(); box.querySelector('#rmsg2').textContent = 'The robot stopped before the star. Add more steps!'; }
  };
  P = make(); draw(P.s);
}

/* =================== handbook + thinking skills for grown-ups =================== */
function handbookHTML() {
  const subjKey = { English: 'english', Maths: 'maths', Science: 'science', ICT: 'ict' };
  return Object.entries(D.objectives).map(([subj, strands]) => {
    const n = strands.reduce((a, s) => a + s[2].length, 0);
    return `<details class="card" style="margin-top:10px;box-shadow:none;border:2px solid var(--line)"><summary style="cursor:pointer;font:800 22px 'Baloo 2'">${subj} · ${n} objectives</summary>${strands.map(([name, uid, objs]) => {
      const f = findUnit(uid), st = f ? unitStats(uid) : {}, best = [st.hard, st.medium, st.easy].find(x => x != null);
      return `<div style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3>${esc(name)}</h3>${f ? `<a class="btn ghost small" href="#${f.subj}-unit-${uid}">Practise: ${esc(f.unit.title)} ${best != null ? '· ' + best + '%' : ''}</a>` : ''}</div><ul style="margin:6px 0 0">${objs.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>`;
    }).join('')}</details>`;
  }).join('');
}
function twmHTML() {
  const agg = {};
  S.sessions.forEach(s => { if (s.twm) for (const [k, v] of Object.entries(s.twm)) { const a = agg[k] || [0, 0]; a[0] += v[0]; a[1] += v[1]; agg[k] = a; } });
  const keys = Object.keys(TWM_INFO).concat(['Questioning']);
  return `<div class="scroll"><table class="stack"><thead><tr><th>Thinking skill</th><th>What it means</th><th class="num">Answered</th><th class="num">Right first time</th></tr></thead><tbody>${keys.map(k => { const a = agg[k]; return `<tr><td><b>${k}</b></td><td>${esc(TWM_INFO[k] || 'asking good questions')}</td><td class="num">${a ? a[1] : 0}</td><td class="num">${a ? Math.round(100 * a[0] / a[1]) + '%' : '–'}</td></tr>`; }).join('')}</tbody></table></div>`;
}



/* ---------- fun facts: "Did you know?" + a guessing question ---------- */
const FACTS = window.FUN_FACTS || {};
function factCardHTML(id, title = 'Did you know? 🤯') { return `<div class="card fact" data-fact="${esc(id)}"><div class="row" style="justify-content:space-between"><h3>${title}</h3><span class="row" style="gap:6px"><button class="btn ghost small f-hear" aria-label="Read the fun fact">🔊</button><button class="btn ghost small f-next">Another fact</button></span></div><div class="f-body"></div></div>`; }
function bindFacts(root = main, pool = null, startAt = 0) {
  root.querySelectorAll('.fact').forEach(card => {
    const list = pool || FACTS[card.dataset.fact] || []; if (!list.length) { card.remove(); return; }
    let k = startAt % list.length;
    const show = () => {
      const [fact, q, opts, ci] = list[k], order = shuffle(opts.map((o, i) => [o, i]));
      card.querySelector('.f-body').innerHTML = `<p class="f-fact">${esc(fact)}</p><p style="margin:10px 0 6px"><b>Quick question:</b> ${esc(q)}</p><div class="row f-opts">${order.map(([o, i]) => `<button class="btn ghost" data-i="${i}">${esc(o)}</button>`).join('')}</div><p class="f-res small" style="min-height:20px;margin:6px 0 0"></p>`;
      card.querySelectorAll('.f-opts button').forEach(b => b.onclick = () => {
        const right = +b.dataset.i === ci; card.querySelectorAll('.f-opts button').forEach(x => { x.disabled = true; if (+x.dataset.i === ci) x.style.background = 'var(--ok)', x.style.color = '#fff'; });
        if (right) { sfx.good(); addStars(1); card.querySelector('.f-res').innerHTML = '<b style="color:var(--leaf)">Yes! +1 star. You are a fact detective!</b>'; }
        else { sfx.oops(); card.querySelector('.f-res').innerHTML = `<b>Good guess!</b> The answer is "${esc(opts[ci])}".`; }
      });
    };
    card.querySelector('.f-hear').onclick = () => { const [fact, q] = list[k]; say(`Did you know? ${fact} Quick question: ${q}`); };
    card.querySelector('.f-next').onclick = () => { k = (k + 1) % list.length; show(); };
    show();
  });
}
function focusFacts() { return ['basics', 'place', 'bonds', 'subtract', 'inverse', 'measure', 'shapes', 'tables', 'fractions', 'timemoney', 'memories', 'archaeology', 'stoneage', 'historyskills'].flatMap(id => FACTS[id] || []); }

/* =================== TODAY · SUPERPOWERS · TROPHIES · TOUR =================== */
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
const emo = (n, e, cls = '') => Array.from({ length: n }, () => `<span class="em ${cls}">${e}</span>`).join('');
const grp = (n, e) => `<span class="grp">${emo(n, e)}</span>`;
let pendingStart = null, pendingGame = null;

/* ---------- Maths Superpowers: the five operations, from the very beginning ---------- */
const POWERS = {
  add: { name: 'Adding', sym: '+', col: '#3c9a4b', idea: 'put together', words: 'altogether, total, sum, plus, more' },
  sub: { name: 'Subtracting', sym: '−', col: '#ef5d4b', idea: 'take away or find the difference', words: 'left, take away, fewer, difference, minus' },
  mul: { name: 'Multiplying', sym: '×', col: '#0f6f78', idea: 'equal groups added again and again', words: 'groups of, lots of, each, times, rows' },
  div: { name: 'Dividing', sym: '÷', col: '#7a4fb5', idea: 'share equally or make equal groups', words: 'share, each, equally, groups of, split' },
  frac: { name: 'Fractions', sym: '½', col: '#c98a00', idea: 'equal parts of a whole', words: 'half, quarter, equal parts, whole' }
};
function superpowersCard() {
  const row = (k, pic, sum) => { const p = POWERS[k]; return `<div class="sp" style="border-color:${p.col}"><div class="sp-h" style="background:${p.col}"><span class="sp-sym">${p.sym}</span><b>${p.name}</b></div><div class="sp-b"><div class="sp-pic">${pic}</div><div><b>${sum}</b><br><span class="small muted">It means: ${p.idea}.</span><br><span class="small">Story words: <i>${p.words}</i></span></div></div></div>`; };
  return `<div class="card"><h2>The five maths superpowers</h2><p class="muted">Same apples, five different jobs! Each superpower changes the apples in its own way.</p>
    <div class="sps">
      ${row('add', `${grp(3, '🍎')} + ${grp(2, '🍎')}`, '3 + 2 = 5')}
      ${row('sub', `${emo(3, '🍎')}${emo(2, '🍎', 'gone')}`, '5 − 2 = 3')}
      ${row('mul', `${grp(2, '🍎')}${grp(2, '🍎')}${grp(2, '🍎')}`, '3 groups of 2: 3 × 2 = 6')}
      ${row('div', `${grp(3, '🍎')}${grp(3, '🍎')}`, '6 shared between 2: 6 ÷ 2 = 3 each')}
      ${row('frac', `${grp(3, '🍎')}<span class="half-line"></span>${grp(3, '🍎')}`, 'Half of 6 is 3: ½ of 6 = 3')}
    </div>
    <p class="small muted" style="margin-top:8px">Secret link: subtracting undoes adding, dividing undoes multiplying, and finding a half is the same as dividing by 2!</p></div>`;
}
const BASICS = [
  { key: 'add', title: 'Adding means putting together', icon: '➕', intro: ['When we **add**, we put groups **together** to make a bigger group.', 'The sign is **+** (plus). The answer is called the **total** or **sum**.', 'Story words: **altogether**, **in total**, **how many now**.'], ex: () => `${grp(3, '🍎')} <b class="op">+</b> ${grp(2, '🍎')} <b class="op">=</b> ${grp(5, '🍎')}`, exText: '3 apples and 2 more apples make 5 apples altogether.',
    gen: t => { const a = ri(1, t > 1 ? 9 : 5), b = ri(1, t > 1 ? 9 : 4), e = pick(['🍎', '⭐', '🐟', '🚗']); return { q: `How many altogether? ${a} + ${b}`, vis: `<div class="emvis">${grp(a, e)} <b class="op">+</b> ${grp(b, e)}</div>`, ans: a + b, opts: numOpts(a + b, [a + b + 1, a + b - 1, Math.abs(a - b)]), why: `Put them together: ${a} + ${b} = ${a + b}.` }; } },
  { key: 'add', title: 'Adding by counting on', icon: '🦘', intro: ['A quick way to add: start with the **bigger number** in your head.', 'Then **count on** the smaller number, one jump at a time.', 'For 8 + 3, say "8" then count on: 9, 10, **11**.'], ex: () => `<div class="jumps">8 <span>→9</span><span>→10</span><span>→11</span></div>`, exText: 'Start at 8, jump 3 times: 9, 10, 11. So 8 + 3 = 11.',
    gen: t => { const a = ri(t > 1 ? 15 : 5, t > 1 ? 60 : 15), b = ri(2, t > 1 ? 9 : 5); return { q: `Start at ${a} and count on ${b}. Where do you land?`, vis: V.seq([a, ...Array.from({ length: b - 1 }, () => '·'), '?']), ans: a + b, opts: numOpts(a + b, [a + b - 1, a + b + 1, a + b + 10]), why: `${a} + ${b} = ${a + b}.` }; } },
  { key: 'sub', title: 'Subtracting means taking away', icon: '➖', intro: ['When we **subtract**, we **take some away**, so the group gets **smaller**.', 'The sign is **−** (minus).', 'Story words: **left**, **eaten**, **flew away**, **how many are left**.'], ex: () => `${emo(3, '🍪')}${emo(2, '🍪', 'gone')} <b class="op">→</b> ${grp(3, '🍪')}`, exText: '5 cookies, 2 are eaten. 5 − 2 = 3 cookies left.',
    gen: t => { const a = ri(4, t > 1 ? 15 : 9), b = ri(1, a - 1); return { q: `There are ${a} cookies. ${b} are eaten. How many are left?`, vis: `<div class="emvis">${emo(a - b, '🍪')}${emo(b, '🍪', 'gone')}</div>`, ans: a - b, opts: numOpts(a - b, [a + b, a - b + 1, a - b - 1]), why: `Take away: ${a} − ${b} = ${a - b}.` }; } },
  { key: 'sub', title: 'Subtracting can find the difference', icon: '⚖️', intro: ['Subtracting also tells us **how many more** one group has than another.', 'Line the groups up and count the **extra** ones. That is the **difference**.', 'Story words: **how many more**, **how many fewer**, **difference**.'], ex: () => `<div class="rows"><div>${emo(6, '🐟')}</div><div>${emo(4, '🐠')}</div></div>`, exText: '6 fish and 4 fish: the difference is 6 − 4 = 2.',
    gen: t => { const a = ri(4, t > 1 ? 12 : 8), b = ri(1, a - 1); return { q: `Row 1 has ${a} fish. Row 2 has ${b}. How many MORE fish are in row 1?`, vis: `<div class="rows"><div>${emo(a, '🐟')}</div><div>${emo(b, '🐠')}</div></div>`, ans: a - b, opts: numOpts(a - b, [a + b, a, b]), why: `The difference: ${a} − ${b} = ${a - b}.` }; } },
  { key: 'mix1', title: 'Add or subtract? Be a detective!', icon: '🕵️', intro: ['Read the story and look for **clue words**.', '**Altogether, in total, more arrive** → usually **add**.', '**Left, flew away, how many more, difference** → usually **subtract**.'], ex: () => `<div class="clue"><span style="background:#bfe9c7">altogether ➕</span><span style="background:#ffb4a8">left ➖</span></div>`, exText: '"5 birds, 2 fly away. How many are left?" → subtract: 5 − 2 = 3.',
    gen: () => { const c = pick([['There are 6 ducks. 3 more ducks arrive. How many ducks altogether?', 'Add +'], ['Mia has 9 stickers. She gives away 4. How many are left?', 'Subtract −'], ['Tom has 7 cars and Leo has 3. How many more does Tom have?', 'Subtract −'], ['A box has 5 red pens and 4 blue pens. How many pens in total?', 'Add +'], ['10 balloons, 2 pop. How many balloons are left?', 'Subtract −'], ['Sam read 8 pages, then 6 more. How many pages altogether?', 'Add +']]); return { q: `Which superpower? "${c[0]}"`, ans: c[1], opts: ['Add +', 'Subtract −'], why: c[1].startsWith('Add') ? 'Clue words like "altogether", "more arrive" and "in total" mean putting together.' : 'Clue words like "left", "gives away" and "how many more" mean subtracting.' }; } },
  { key: 'mul', title: 'Multiplying means equal groups', icon: '✖️', intro: ['**Multiplying** is a fast way to add **equal groups**.', '3 bags with 2 apples each: 2 + 2 + 2 = 6, or **3 × 2 = 6**.', 'The sign is **×** (times). Story words: **groups of**, **each**, **lots of**.'], ex: () => `${grp(2, '🍎')}${grp(2, '🍎')}${grp(2, '🍎')} <b class="op">=</b> 3 × 2 = 6`, exText: '3 groups of 2 apples: 3 × 2 = 6.',
    gen: t => { const g = ri(2, t > 1 ? 5 : 4), n = pick(t > 1 ? [2, 5, 10] : [2, 3, 5]), e = pick(['🍎', '🧦', '🍪', '⭐']); return { q: `${g} bags with ${n} in each. How many altogether?`, vis: `<div class="emvis">${Array.from({ length: g }, () => grp(Math.min(n, 10), e)).join('')}</div>`, ans: g * n, opts: numOpts(g * n, [g + n, g * n + n, g * n - n]), why: `${Array(g).fill(n).join(' + ')} = ${g * n}, so ${g} × ${n} = ${g * n}.` }; } },
  { key: 'mul', title: 'Multiplying with arrays', icon: '🔲', intro: ['An **array** is objects in neat **rows** and **columns**, like eggs in a box.', '2 rows of 4 = **2 × 4 = 8**.', 'Turn it round: 4 rows of 2 is still **8**. Multiplying works both ways!'], ex: () => V.array(2, 4), exText: '2 rows of 4 dots = 8 dots.',
    gen: t => { const r = ri(2, t > 1 ? 5 : 3), c = ri(2, t > 1 ? 6 : 5); return { q: `How many dots? (${r} rows of ${c})`, vis: V.array(r, c), ans: r * c, opts: numOpts(r * c, [r + c, r * c + 1, r * c - c]), why: `${r} × ${c} = ${r * c}.` }; } },
  { key: 'div', title: 'Dividing means sharing equally', icon: '➗', intro: ['When we **divide**, we **share** things so everyone gets the **same**.', '6 sweets shared between 2 friends: **6 ÷ 2 = 3** each.', 'The sign is **÷**. Story words: **share**, **equally**, **each**.'], ex: () => `${emo(6, '🍬')} <b class="op">→</b> ${grp(3, '🍬')}${grp(3, '🍬')}`, exText: '6 sweets shared equally between 2: 3 each.',
    gen: t => { const g = ri(2, t > 1 ? 5 : 3), each = ri(2, t > 1 ? 6 : 4), T = g * each; return { q: `Share ${T} sweets equally between ${g} friends. How many each?`, vis: `<div class="emvis">${emo(T, '🍬')}</div><div class="emvis">${Array.from({ length: g }, () => '<span class="plate">🍽️</span>').join('')}</div>`, ans: each, opts: numOpts(each, [T - g, each + 1, g]), why: `${T} ÷ ${g} = ${each}, because ${g} × ${each} = ${T}.` }; } },
  { key: 'div', title: 'Dividing can make equal groups', icon: '🧦', intro: ['Dividing also tells us **how many groups** we can make.', '10 socks in pairs (groups of 2): **10 ÷ 2 = 5 pairs**.', 'Count how many times the group fits!'], ex: () => `${grp(2, '🧦')}${grp(2, '🧦')}${grp(2, '🧦')}${grp(2, '🧦')}${grp(2, '🧦')}`, exText: '10 socks make 5 pairs.',
    gen: t => { const size = pick(t > 1 ? [2, 5, 10] : [2, 3]), k = ri(2, t > 1 ? 6 : 4), T = size * k; return { q: `${T} socks. Put them in groups of ${size}. How many groups?`, vis: `<div class="emvis">${emo(T, '🧦')}</div>`, ans: k, opts: numOpts(k, [T - size, k + 1, size]), why: `${T} ÷ ${size} = ${k} groups.` }; } },
  { key: 'mix2', title: 'Multiply or divide?', icon: '🕵️', intro: ['**Groups of, each bag has, rows of** and you want the **total** → **multiply**.', '**Share, split equally, how many each, how many groups** → **divide**.', 'They are opposites: 3 × 4 = 12, so 12 ÷ 4 = 3.'], ex: () => `<div class="clue"><span style="background:#bfe0e3">groups of ✖️</span><span style="background:#e2d4f5">share ➗</span></div>`, exText: '"4 boxes with 5 pens each" → 4 × 5 = 20. "20 pens shared by 4" → 20 ÷ 4 = 5.',
    gen: () => { const c = pick([['There are 4 plates with 3 cakes on each. How many cakes?', 'Multiply ×'], ['12 crayons are shared equally between 3 children. How many each?', 'Divide ÷'], ['5 cars each have 4 wheels. How many wheels?', 'Multiply ×'], ['20 children make teams of 5. How many teams?', 'Divide ÷'], ['3 rows of 6 chairs. How many chairs?', 'Multiply ×'], ['A pizza has 8 slices for 2 people to share equally. How many each?', 'Divide ÷']]); return { q: `Which superpower? "${c[0]}"`, ans: c[1], opts: ['Multiply ×', 'Divide ÷'], why: c[1].startsWith('Multiply') ? 'Equal groups and you want the total: multiply.' : 'Sharing equally or making groups: divide.' }; } },
  { key: 'frac', title: 'Fractions: halves', icon: '🍕', intro: ['A **fraction** is an **equal part** of a whole.', 'A **half** (**½**) is one of **2 equal parts**.', 'The parts must be the **same size**, or it is not fair!'], ex: () => V.frac('circle', 2, 1), exText: 'One of 2 equal parts is shaded: that is one half.',
    gen: t => { if (Math.random() < 0.5) { const eq = Math.random() < 0.6; return { q: 'Is this cut into two fair halves?', vis: V.frac('rect', 2, 1, eq), ans: eq ? 'Yes, equal parts' : 'No, not equal', opts: ['Yes, equal parts', 'No, not equal'], why: eq ? 'Both parts are the same size.' : 'One part is bigger, so they are not halves.' }; } const n = ri(1, t > 1 ? 10 : 5) * 2; return { q: `What is half of ${n}?`, vis: `<div class="emvis">${grp(n / 2, '🍓')}<span class="half-line"></span>${grp(n / 2, '🍓')}</div>`, ans: n / 2, opts: numOpts(n / 2, [n, n / 2 + 1, n - 2]), why: `Split ${n} into 2 equal groups: ${n / 2} each.` }; } },
  { key: 'frac', title: 'Fractions: quarters', icon: '🍰', intro: ['A **quarter** (**¼**) is one of **4 equal parts**.', '**Two quarters** make **one half**. **Four quarters** make a **whole**.', '**Three quarters** (**¾**) is 3 of the 4 parts.'], ex: () => V.frac('circle', 4, 1), exText: 'One of 4 equal parts is shaded: one quarter.',
    gen: t => { if (Math.random() < 0.5) { const c = pick([[4, 1, '¼'], [4, 3, '¾'], [2, 1, '½']]); return { q: 'What fraction is shaded?', vis: V.frac(pick(['circle', 'rect']), c[0], c[1]), ans: c[2], opts: ['½', '¼', '¾'], why: `${c[1]} of ${c[0]} equal parts are shaded.` }; } const n = pick(t > 1 ? [8, 12, 16, 20] : [4, 8]); return { q: `What is a quarter of ${n}?`, vis: `<div class="emvis">${Array.from({ length: 4 }, () => grp(n / 4, '🍇')).join('')}</div>`, ans: n / 4, opts: numOpts(n / 4, [n / 2, n / 4 + 1, n - 4]), why: `Share ${n} into 4 equal groups: ${n / 4} each.` }; } },
  { key: 'frac', title: 'Fractions and dividing are friends', icon: '🤝', intro: ['Finding **half** is the same as **dividing by 2**: half of 8 = 8 ÷ 2 = **4**.', 'Finding a **quarter** is the same as **dividing by 4**: ¼ of 8 = 8 ÷ 4 = **2**.', 'So fractions and sharing are best friends!'], ex: () => `<div class="emvis">${grp(4, '🍪')}<span class="half-line"></span>${grp(4, '🍪')}</div>`, exText: 'Half of 8 cookies = 8 ÷ 2 = 4 cookies.',
    gen: t => { if (Math.random() < 0.5) { const n = ri(2, t > 1 ? 10 : 6) * 2; return { q: `Half of ${n} is the same as ${n} ÷ ?`, ans: 2, opts: ['2', '4', String(n)], why: `Half means 2 equal parts, so we divide by 2: ${n} ÷ 2 = ${n / 2}.` }; } const n = pick([4, 8, 12, 16, 20]); return { q: `¼ of ${n} = ${n} ÷ 4 = ?`, ans: n / 4, opts: numOpts(n / 4, [n / 2, n - 4, n / 4 + 1]), why: `${n} ÷ 4 = ${n / 4}.` }; } },
  { key: 'mix3', title: 'Which superpower? All five!', icon: '🦸', intro: ['Now you know all **five superpowers**: + − × ÷ and fractions.', 'Read the story, find the **clue words**, then choose.', 'Use your notebook to draw the story if it helps!'], ex: () => '<div class="clue"><span style="background:#bfe9c7">+</span><span style="background:#ffb4a8">−</span><span style="background:#bfe0e3">×</span><span style="background:#e2d4f5">÷</span><span style="background:#ffe08a">½</span></div>', exText: 'Every story has clue words that tell you which superpower to use.',
    gen: () => { const c = pick([['There are 7 red balls and 5 blue balls. How many altogether?', 'Add +'], ['14 birds sit on a wire. 6 fly away. How many are left?', 'Subtract −'], ['There are 3 nests with 4 eggs in each. How many eggs?', 'Multiply ×'], ['15 sweets shared equally between 3 children. How many each?', 'Divide ÷'], ['Mum cuts a sandwich into 2 equal parts. What is each part called?', 'Fraction ½'], ['Leo has 12 marbles and Sam has 8. How many more does Leo have?', 'Subtract −'], ['Each spider has 8 legs. How many legs do 2 spiders have?', 'Multiply ×'], ['Half the 10 children wear hats. How many wear hats?', 'Fraction ½']]); return { q: `Which superpower? "${c[0]}"`, ans: c[1], opts: ['Add +', 'Subtract −', 'Multiply ×', 'Divide ÷', 'Fraction ½'], why: { 'Add +': 'Putting groups together.', 'Subtract −': 'Taking away or finding the difference.', 'Multiply ×': 'Equal groups, and you want the total.', 'Divide ÷': 'Sharing equally.', 'Fraction ½': 'Equal parts of a whole.' }[c[1]] }; } },
  { key: 'mix4', title: 'Superhero mixed challenge', icon: '🏆', intro: ['Time to use **all your superpowers** in one challenge!', 'Work out each question in your **notebook** first.', 'Check your answer using the **opposite** superpower.'], ex: () => '<div class="clue"><span style="background:#ffe08a">🦸 You can do it!</span></div>', exText: 'Mix of adding, subtracting, multiplying, dividing and fractions.',
    gen: t => BASICS[pick([0, 2, 3, 5, 6, 7, 8, 10, 11])].gen(t) }
];
function basicsTier() { return Math.floor((S.pathStep || 0) / BASICS.length) + 1; }
function basicsLesson() { const i = (S.pathStep || 0) % BASICS.length; return { i, L: BASICS[i], tier: basicsTier() }; }
function basicsQuestions(L, tier) {
  const out = [], seen = new Set(); let g = 0;
  while (out.length < 6 && g++ < 80) { const q = L.gen(tier); const k = q.q + q.ans; if (seen.has(k)) continue; seen.add(k); q.ans = String(q.ans); q.opts = shuffle(q.opts.map(String)); if (!q.opts.includes(q.ans)) q.opts[0] = q.ans; out.push(q); }
  return out;
}
function viewBasics() {
  const { i, L, tier } = basicsLesson();
  setTab('learn');
  main.innerHTML = `<a href="#today" class="small">← Today</a>
    <div class="lesson-hero"><div class="big-ico" aria-hidden="true">${L.icon}</div><div><span class="chip">Maths superpower ${i + 1} of ${BASICS.length}${tier > 1 ? ' · Level ' + tier : ''}</span><h1 style="margin-top:6px">${esc(L.title)}</h1></div></div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));margin-top:12px">
      <div class="card"><div class="row" style="justify-content:space-between"><h2>Let's learn</h2><button class="btn sun" id="bRead">🔊 Read it to me</button></div>
        <div class="story" style="margin-top:12px">${L.intro.map((s, k) => `<p data-n="${k + 1}">${rich(s)}</p>`).join('')}</div>
        <div class="example"><div class="emvis">${L.ex()}</div><p style="margin:8px 0 0;font-weight:700">${esc(L.exText)}</p></div>
        <button class="btn coral" id="bGo" style="font-size:21px;width:100%;margin-top:14px">I'm ready! Try 6 questions →</button></div>
      <div style="display:grid;gap:16px;align-content:start">${factCardHTML('basics')}${superpowersCard()}</div>
    </div><div id="bQuiz" style="margin-top:16px"></div>`;
  bindFacts(main);
  $('#bRead').onclick = () => say(L.intro.map(plain).join(' ') + ' For example: ' + L.exText);
  $('#bGo').onclick = () => { const box = $('#bQuiz'); box.scrollIntoView({ behavior: 'smooth' }); runQuiz(box, 'maths', { id: 'basics', title: 'Maths superpowers' }, 'path', { questions: basicsQuestions(L, tier), rebuild: () => basicsQuestions(L, tier), back: () => viewBasics(), onDone: (correct, total) => { if (correct >= Math.ceil(total * 0.8)) { S.pathStep = (S.pathStep || 0) + 1; saveState(); return `Superpower ${i + 1} unlocked! Tomorrow: "${BASICS[(i + 1) % BASICS.length].title}".`; } return 'Nearly there! Try this superpower again, or come back tomorrow.'; } }); };
}

/* ---------- Today: yesterday's report + today's missions ---------- */
function sessionsOn(day) { return S.sessions.filter(s => s.day === day); }
function lowestUnit(list) {
  const scored = list.map(u => { const st = unitStats(u.id), vals = [st.easy, st.medium, st.hard].filter(x => x != null); return { u, score: vals.length ? Math.min(...vals) : -1 }; });
  scored.sort((a, b) => a.score - b.score); return scored;
}
function todaysTasks() {
  const day = todayKey(); S.daily = S.daily || {};
  if (S.daily[day] && !S.daily[day].some(t => t.id === 'other' && t.subj !== 'humanities')) return S.daily[day];
  const rnd = seeded(day), dow = new Date().getDay();
  const mathsClass = D.maths.filter(u => u.status === 'class');
  const mPick = lowestUnit(mathsClass).slice(0, 3); const mu = mPick[Math.floor(rnd() * mPick.length)].u;
  const otherSubj = 'humanities'; /* focus areas: maths + humanities every day */
  const oList = SUBJ[otherSubj].units.filter(u => u.status === 'class'); const oPick = lowestUnit(oList.length ? oList : SUBJ[otherSubj].units).slice(0, 2); const ou = oPick[Math.floor(rnd() * oPick.length)].u;
  const games = ['pattern', 'simon', 'missing', 'story', 'robot']; const game = games[Math.floor(rnd() * games.length)]; void dow;
  const { i, L } = basicsLesson();
  const tasks = [
    { id: 'basics', icon: L.icon, title: `Maths superpower: ${L.title}`, sub: `Lesson ${i + 1} of ${BASICS.length}`, go: '#basics' },
    { id: 'maths', icon: '🔢', title: `Practise: ${mu.title}`, sub: `Number Jungle · ${LV[suggestLevel(mu.id)].split(' (')[0]}`, unit: mu.id, subj: 'maths', go: `#maths-unit-${mu.id}` },
    { id: 'memory', icon: '🧠', title: `Brain game: ${GAMES[game].name}`, sub: GAMES[game].skill, game, go: '#games' },
    { id: 'other', icon: '🦣', title: `History: ${ou.title}`, sub: `Time Cave · ${LV[suggestLevel(ou.id)].split(' (')[0]}`, unit: ou.id, subj: otherSubj, go: `#${otherSubj}-unit-${ou.id}` },
    { id: 'wonder', icon: '🦉', title: 'Answer a "Get ready for class" question', sub: 'Wonder Tree with Professor Hoot', go: '#wonder' }
  ];
  S.daily[day] = tasks; saveLocal(); return tasks;
}
function taskDone(t, day = todayKey()) {
  const ss = sessionsOn(day);
  if (t.id === 'basics') return ss.some(s => s.unit === 'basics');
  if (t.id === 'maths' || t.id === 'other') return ss.some(s => s.kind === 'quiz' && s.unit === t.unit);
  if (t.id === 'memory') return ss.some(s => s.kind === 'memory');
  if (t.id === 'wonder') return ss.some(s => s.kind === 'thinking' || s.kind === 'wonder');
  return false;
}
function trophyFor(n) { return n >= 5 ? { name: 'Gold trophy', e: '🏆', col: '#d9a400' } : n >= 3 ? { name: 'Silver medal', e: '🥈', col: '#8a9aa6' } : n >= 1 ? { name: 'Bronze medal', e: '🥉', col: '#b06a2b' } : null; }
function lastActiveDay() { const today = todayKey(); const days = [...new Set(S.sessions.map(s => s.day))].filter(d => d && d < today).sort(); return days[days.length - 1]; }
function dayReport(day) {
  const ss = sessionsOn(day), quiz = ss.filter(s => s.kind === 'quiz');
  const tasks = (S.daily || {})[day] || [];
  const done = tasks.filter(t => taskDone(t, day)).length;
  let best = null; quiz.forEach(s => { const pct = s.correct / s.total; if (!best || pct > best.pct) best = { pct, s }; });
  const unitName = id => id === 'basics' ? 'Maths superpowers' : (findUnit(id) || { unit: { title: id } }).unit.title;
  const mem = ss.filter(s => s.kind === 'memory'); const memBestDay = mem.length ? mem.reduce((a, b) => b.score > a.score ? b : a) : null;
  const stars = quiz.reduce((a, s) => a + s.correct, 0) + mem.reduce((a, s) => a + Math.min(s.score, 5), 0);
  const praise = [];
  if (best) praise.push(`You got ${best.s.correct} out of ${best.s.total} in ${unitName(best.s.unit)}${best.pct >= 0.8 ? ' – superstar!' : ' – great effort!'}`);
  if (memBestDay) praise.push(`Your brain game score was ${memBestDay.score} in ${GAMES[memBestDay.game] ? GAMES[memBestDay.game].name : 'the Memory Gym'}.`);
  const qs = ss.filter(s => s.kind === 'wonder' || s.kind === 'thinking').length; if (qs) praise.push(`You asked or answered ${qs} brave question${qs > 1 ? 's' : ''}.`);
  if (ss.some(s => s.paper)) praise.push('You used your notebook and pencil for maths. Well done!');
  const kinds = new Set(ss.map(x => x.kind === 'thinking' ? 'wonder' : x.kind)).size;
  const score = tasks.length ? done : Math.min(5, kinds + (quiz.length > 1 ? 1 : 0) + (ss.some(x => x.paper) ? 1 : 0));
  return { day, done, total: tasks.length, hasTasks: !!tasks.length, trophy: trophyFor(score), stars, praise, rounds: quiz.length, acts: ss.length };
}
function niceDay(day) { const y = dayKey(new Date(Date.now() - 864e5)); if (day === y) return 'Yesterday'; const d = new Date(day + 'T12:00:00'); return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
function viewToday() {
  setTab('today');
  const tasks = todaysTasks(), doneN = tasks.filter(t => taskDone(t)).length;
  const last = lastActiveDay(), rep = last ? dayReport(last) : null;
  const hr = new Date().getHours(), hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const name = kidName();
  const shelf = Object.entries(S.trophies || {}).sort().slice(-7);
  main.innerHTML = `
  <section class="hello">
    <div class="hello-owl">${owl(96)}</div>
    <div class="bubble"><b>${hello}${name ? ', ' + esc(name) : ''}!</b> ${doneN === tasks.length ? 'You finished all of today\'s missions. You are a superstar!' : doneN ? `Brilliant! ${doneN} of ${tasks.length} missions done. Keep going!` : 'Ready for today\'s adventure? Tap the first mission to start!'}</div>
  </section>
  ${name ? '' : `<div class="card" style="margin:12px 0"><label for="nm"><b>What's your name, explorer?</b></label><div class="row" style="margin-top:8px"><input type="text" id="nm" maxlength="20" style="max-width:260px" placeholder="Your first name"><button class="btn" id="nmSave">Save</button></div></div>`}
  ${rep ? `<section class="card report" id="reportCard">
    <div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="chip">${esc(niceDay(rep.day))}'s report</span><h2 style="margin-top:6px">${rep.trophy ? `You won a ${rep.trophy.name}!` : 'Well done for trying!'}</h2></div><div class="trophy-big" aria-hidden="true">${rep.trophy ? rep.trophy.e : '⭐'}</div></div>
    <ul class="praise">${rep.praise.map(p => `<li>${esc(p)}</li>`).join('') || '<li>Every little bit of practice makes your brain stronger!</li>'}</ul>
    <p class="small muted" style="margin:6px 0 0">${rep.hasTasks ? `${rep.done} of ${rep.total} missions` : `${rep.acts} activities`} · ★ ${rep.stars} stars earned</p>
    <button class="btn ghost" id="hearReport" style="margin-top:8px">🔊 Hear my report</button></section>` : ''}
  <section class="card" id="todayTasks" style="margin-top:14px">
    <div class="row" style="justify-content:space-between"><h2>Today's missions</h2><span class="chip">${doneN} / ${tasks.length} done</span></div>
    <div class="progress" aria-label="${doneN} of ${tasks.length} missions done"><i style="width:${Math.round(doneN / tasks.length * 100)}%"></i></div>
    <div class="tasks">${tasks.map((t, k) => { const d = taskDone(t); return `<button class="task ${d ? 'done' : ''}" data-k="${k}"><span class="t-ico" aria-hidden="true">${d ? '✅' : t.icon}</span><span class="t-txt"><b>${esc(t.title)}</b><span class="small muted">${esc(t.sub)}</span></span><span class="t-go">${d ? 'Done!' : 'Go →'}</span></button>`; }).join('')}</div>
  </section>
  <div style="margin-top:14px">${factCardHTML('today', 'Fun fact of the day 🤯')}</div>
  <section class="card" style="margin-top:14px"><h3>My trophy shelf</h3>${shelf.length ? `<div class="shelf">${shelf.map(([d, tr]) => `<div class="cup"><span>${tr.e}</span><small>${new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short' })}</small></div>`).join('')}</div>` : '<p class="muted">Finish all of today\'s missions to win your first gold trophy!</p>'}</section>`;
  if ($('#nmSave')) $('#nmSave').onclick = () => { const v = $('#nm').value.trim().slice(0, 20); if (v) { S.name = v; saveLocal(); render(); } };
  { const pool = focusFacts(); bindFacts(main, pool, Math.floor(seeded(todayKey() + 'fact')() * pool.length)); }
  if ($('#hearReport')) $('#hearReport').onclick = () => say(`${niceDay(rep.day)}'s report! ${rep.trophy ? 'You won a ' + rep.trophy.name + '!' : ''} ${rep.praise.join(' ')} Today we will do: ${tasks.filter(t => !taskDone(t)).slice(0, 2).map(t => t.title).join(', and ')}.`);
  main.querySelectorAll('.task').forEach(b => b.onclick = () => { const t = tasks[+b.dataset.k]; if (t.unit) pendingStart = { unit: t.unit }; if (t.game) pendingGame = t.game; location.hash = t.go.slice(1); });
  if (!S.tourDone) setTimeout(startTour, 500);
}
function afterActivity() {
  const day = todayKey(), tasks = (S.daily || {})[day]; if (!tasks) return;
  const n = tasks.filter(t => taskDone(t)).length;
  S.trophies = S.trophies || {};
  if (n === tasks.length && !(S.trophies[day] && S.trophies[day].e === '🏆')) { S.trophies[day] = { e: '🏆', n }; saveState(); setTimeout(() => celebrate('All missions done!', 'You won today\'s GOLD TROPHY! Come back tomorrow for new missions.'), 900); }
  else if (n >= 3 && !S.trophies[day]) { S.trophies[day] = { e: '🥈', n }; saveState(); }
  else if (n >= 1 && !S.trophies[day]) { S.trophies[day] = { e: '🥉', n }; saveState(); }
  else if (S.trophies[day] && n >= 3 && S.trophies[day].e === '🥉') { S.trophies[day] = { e: '🥈', n }; saveState(); }
}
function celebrate(title, msg) {
  const o = document.createElement('div'); o.className = 'modal';
  o.innerHTML = `<div class="modal-card" role="dialog" aria-label="${esc(title)}"><div style="font-size:96px;line-height:1">🏆</div><h2>${esc(title)}</h2><p style="font-size:19px">${esc(msg)}</p><button class="btn coral" style="font-size:20px">Yay!</button></div>`;
  document.body.appendChild(o); sfx.fanfare(); confetti(); say(`${title} ${msg}`);
  o.querySelector('button').onclick = () => { o.remove(); if (location.hash === '#today' || !location.hash) render(); };
}

/* ---------- Learn and Games hubs ---------- */
function viewLearn() {
  setTab('learn');
  const isl = [['maths', '🌴', 'Number Jungle', 'Numbers, calculating, shapes, measuring'], ['english', '📖', 'Word Workshop', 'Phonics, spelling, grammar, reading, writing'], ['science', '🔬', 'Science Lab', 'Materials, forces, animals, light, rocks'], ['humanities', '🦣', 'Time Cave', 'Memories, archaeology, the Stone Age'], ['ict', '🤖', 'Code Castle', 'Algorithms, loops, computers, staying safe']];
  const { i, L } = basicsLesson();
  main.innerHTML = `<h1>Learn</h1><p class="muted" style="font-size:18px">Pick an island to explore, or keep building your maths superpowers.</p>
  <a class="card power-cta" href="#basics"><span class="big-ico" aria-hidden="true">🦸</span><span><b style="font:800 22px 'Baloo 2'">Maths superpowers</b><br><span class="muted">Next: ${esc(L.title)} (${i + 1} of ${BASICS.length})</span></span><span class="t-go">Go →</span></a>
  <div class="islands">${isl.map(x => `<a class="island" href="#${x[0]}"><span class="i-ico" aria-hidden="true">${x[1]}</span><b>${x[2]}</b><span class="small muted">${x[3]}</span></a>`).join('')}</div>
  <div style="margin-top:16px">${superpowersCard()}</div>`;
}

/* ---------- Guided tour ---------- */
const TOUR = [
  { sel: null, text: 'Hoo-hoo! I am Professor Hoot, your learning buddy. Let me show you around!' },
  { sel: '#todayTasks', text: 'These are today\'s missions. Do them one by one, from the top. When all are done, you win a gold trophy!' },
  { sel: '#starPill', text: 'Every right answer gives you a star. Brave tries and good questions give you hearts!' },
  { sel: '#nav [data-v="learn"]', text: 'Learn has all your islands: maths, words, science, history and coding.' },
  { sel: '#nav [data-v="games"]', text: 'Games are brain workouts that make your memory super strong.' },
  { sel: '#nav [data-v="wonder"]', text: 'Ask Hoot is where you ask me anything. Type or say your question!' },
  { sel: '#nav [data-v="grownups"]', text: 'This one is for grown-ups. They can see how brilliantly you are doing.' },
  { sel: null, text: 'Remember: use your notebook and pencil for maths, and mistakes help your brain grow. Let\'s go!' }
];
function startTour() {
  if (document.querySelector('.tour')) return;
  let k = 0; const o = document.createElement('div'); o.className = 'tour'; document.body.appendChild(o);
  const show = () => {
    if (!o.isConnected) return;
    const st = TOUR[k], el = st.sel ? document.querySelector(st.sel) : null;
    if (el) el.scrollIntoView({ block: el.getBoundingClientRect().height > innerHeight * 0.5 ? 'start' : 'center' });
    setTimeout(() => {
      const r = el ? el.getBoundingClientRect() : null;
      o.innerHTML = `${r ? `<div class="spot" style="left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px"></div>` : '<div class="dim"></div>'}
        <div class="tour-card" style="top:30%">
          <div class="owl">${owl(56)}<p style="margin:0;font-size:19px;font-weight:700">${esc(st.text)}</p></div>
          <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn ghost" id="tSkip">Skip</button><span class="small muted">${k + 1} / ${TOUR.length}</span><button class="btn coral" id="tNext">${k === TOUR.length - 1 ? 'Start!' : 'Next →'}</button></div></div>`;
      { const c = o.querySelector('.tour-card'), ch = c.offsetHeight, pad = 12; let top;
        if (!r) top = (innerHeight - ch) / 2;
        else if (innerHeight - r.bottom - 20 >= ch + pad) top = r.bottom + 20;
        else if (r.top - 20 >= ch + pad) top = r.top - 20 - ch;
        else top = innerHeight - ch - pad;
        c.style.top = Math.max(pad, Math.min(top, innerHeight - ch - pad)) + 'px'; }
      say(st.text, { owl: k === 0 });
      const end = () => { o.remove(); hush(); S.tourDone = true; saveLocal(); removeEventListener('resize', onRot); };
      const onRot = () => show(); addEventListener('resize', onRot, { once: true });
      o.querySelector('#tSkip').onclick = end;
      o.querySelector('#tNext').onclick = () => { k++; if (k >= TOUR.length) end(); else show(); };
    }, el ? 120 : 0);
  };
  show();
}

/* ---------- report text for grown-ups to send to Claude ---------- */
function reportText() {
  const days = [...new Set(S.sessions.map(s => s.day))].sort().slice(-7);
  const lines = days.map(d => { const r = dayReport(d), ss = sessionsOn(d); const q = ss.filter(s => s.kind === 'quiz').map(s => `${s.unit === 'basics' ? 'superpowers' : s.unit}/${s.level} ${s.correct}/${s.total}`).join(', '); const m = ss.filter(s => s.kind === 'memory').map(s => `${s.game} ${s.score}`).join(', '); const w = ss.filter(s => s.kind === 'wonder' || s.kind === 'thinking').map(s => s.text).join(' | '); return `${d}: missions ${r.done}/${r.total}; quizzes: ${q || 'none'}; brain games: ${m || 'none'}; questions/answers: ${w || 'none'}`; });
  return `Brave Explorer report (last ${days.length} active days). Maths superpowers lesson reached: ${(S.pathStep || 0) + 1}.\n` + lines.join('\n') + '\nPlease analyse how he is doing and suggest what to focus on next.';
}

/* =================== init =================== */
$('#soundBtn').onclick = () => { S.sound = !S.sound; $('#soundBtn').textContent = S.sound ? 'Sound on' : 'Sound off'; $('#soundBtn').setAttribute('aria-pressed', S.sound); saveLocal(); };
$('#soundBtn').textContent = S.sound ? 'Sound on' : 'Sound off';
$('#helpBtn').onclick = () => { if (location.hash !== '#today' && location.hash !== '') { S.tourDone = false; saveLocal(); location.hash = 'today'; } else startTour(); };
refreshPills();
render();
connectDB();
}
