// Krakeninsel: Strategie, Glücksrad und Fischfang. Dazu ein Entdeckerort: Auf wie viele Arten zeigen zwei Würfel eine Summe?
import { drawFox } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, lerp, look, okBtn, oval, path, poly, text } from './core.js';
import { AUGEN, MACH, nimZug, save, sum, wuerfe } from './logic.js';
import { Task, meadow } from './task.js';
import { petArt } from './things.js';
import { frac } from './wasserwerk.js';
const KRAKE = 'krake', GOLD = '#ffc933', BLAU = '#8fc7ea', TAU = Math.PI * 2;
/** Perle, Mitte bei x,y. */
const perle = (c, x, y, r, col = '#ff9ad0') => { dot(c, x, y, r, col, Math.max(2, r * .14)); oval(c, x - r * .32, y - r * .36, r * .24, r * .16, 'rgba(255,255,255,.85)'); };

/* ---------- Perlen nehmen ---------- */
/** Abwechselnd 1 bis k Perlen nehmen. Wer die letzte nimmt, gewinnt. Das Kind beginnt und kann immer gewinnen. */
export class Nim extends Task {
  constructor(done, task) { super('nim', done, MACH.nim, task); this.zuege = []; this.weg = []; }
  get rest() { return this.q.n - sum(this.zuege); }
  tools() { return this.tiles(Array.from({ length: this.q.k }, (_, i) => ({ id: 'n' + (i + 1), act: () => this.zug(i + 1), draw: (c, w, h) => { const n = i + 1, r = Math.min(h * .24, w * .66 / (2.1 * this.q.k), 15); c.globalAlpha = n > this.rest ? .3 : 1; text(c, n, -w * .36, 0, Math.min(h * .6, 34)); for (let j = 0; j < n; j++) perle(c, w * .13 + (j - (n - 1) / 2) * r * 2.1, 0, r); c.globalAlpha = 1; } }))); }
  nimm(v, wer) { const n = this.rest; for (let i = 0; i < v; i++) this.weg.push({ i: n - 1 - i, t: 0, wer }); this.zuege.push(v); sfx.count(v); }
  async zug(v) {
    if (this.busy || v > this.rest) return sfx.no(); this.busy = true; this.mood = 'smile'; this.nimm(v, 1); await this.wait(650); if (!this.rest) { const f = this.feld(); if (this.judge(this.zuege).ok) return this.win(f.cx, f.cy); }
    this.denkt = true; await this.wait(750); this.denkt = false; const { k, klug } = this.q, rest = this.rest, z = klug && nimZug(rest, k) || 1 + Math.floor(Math.random() * Math.min(k, rest)); this.nimm(z, 0); await this.wait(650);
    if (this.rest) { this.busy = false; this.idle = 0; return; } await this.fail(); this.zuege = []; this.weg = [];
  }
  update(dt) { for (const w of this.weg) w.t += dt * 2; }
  hint(solve) { const r = this.rest; return this.tool('n' + (solve ? nimZug(r, this.q.k) || 1 : 1 + Math.floor(G.T / 2) % Math.min(r, this.q.k))); }
  falsch() { const r = this.rest, g = nimZug(r, this.q.k); for (let v = 1; v <= Math.min(r, this.q.k); v++) if (v !== g) return this.tool('n' + v); return this.tool('n1'); }
  /** Nach einem verlorenen Spiel liegen die Perlen in Gruppen zu k + 1. Daran lässt sich der Trick entdecken. */
  geo() { const f = this.feld(), { n, k } = this.q, per = k + 1, grp = this.misses > 0, rows = grp ? Math.min(3, Math.ceil(n / per)) : Math.ceil(n / 9), cols = grp ? Math.ceil(Math.ceil(n / per) / rows) * (per + .8) : Math.min(9, n), r = Math.min(f.w * .7 / cols / 2.2, f.h * .6 / rows / 2.4, 27), d = r * 2.2; return { f, r, at: i => { if (!grp) { const q = Math.floor(i / 9), m = Math.min(9, n - q * 9); return [f.cx + (i % 9 - (m - 1) / 2) * d, f.y + f.h * .46 + (q - (rows - 1) / 2) * d * 1.1]; } const q = Math.floor(i / per), R = q % rows, C = Math.floor(q / rows); return [f.cx + (C * (per + .8) + i % per - (cols - 1.8) / 2) * d, f.y + f.h * .46 + (R - (rows - 1) / 2) * d * 1.15]; }, per, grp }; }
  draw(c) {
    const g = this.geo(), { f, r } = g, k = clamp(f.h / 420, .5, .95), kx = G.W - 70 * k, ky = G.H - this.trayH - 10; meadow(c, G.H * .42); oval(c, f.cx, f.y + f.h * .47, f.w * .44, f.h * .42, '#f2dca6');
    if (g.grp) for (let q = 0; q * g.per < this.rest; q++) { const m = Math.min(g.per, this.rest - q * g.per), [a, y] = g.at(q * g.per), [b] = g.at(q * g.per + m - 1); box(c, a - r * 1.15, y - r * 1.2, b - a + r * 2.3, r * 2.4, r, m === g.per ? 'rgba(255,255,255,.55)' : 'rgba(255,226,122,.9)', 2); }
    for (let i = 0; i < this.rest; i++) { const [x, y] = g.at(i); perle(c, x, y, r, i === 0 ? GOLD : '#ff9ad0'); }
    for (const w of this.weg) if (w.t < 1) { const [x, y] = g.at(w.i), q = w.t * w.t; perle(c, lerp(x, w.wer ? 50 : kx, q), lerp(y, ky - 40, q) - Math.sin(w.t * 3.14) * 40, r, w.i === 0 ? GOLD : '#ff9ad0'); }
    const s = this.btnR() / 46; petArt(c, KRAKE, this.won ? 'smile' : this.mood === 'sad' ? 'joy' : 'smile', kx, ky, k); if (this.denkt) { dot(c, kx - 44 * k, ky - 124 * k, 5, PAPER, 2); box(c, kx - 78 * k, ky - 176 * k, 74 * k, 42 * k, 18, PAPER, 3); for (let i = 0; i < 3; i++) dot(c, kx - 58 * k + i * 17 * k, ky - 155 * k - Math.max(0, Math.sin(G.T * 8 - i)) * 4, 4, INK); } drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', 60 * s, ky - this.hop(1), s); box(c, f.cx - 30, f.y + 2, 60, 36, 12, PAPER, 3); text(c, this.rest, f.cx, f.y + 20, 24); this.tray(c);
  }
}

/* ---------- Glücksrad ---------- */
/** Bild der gesuchten Chance, Mitte bei 0,0, etwa 2r breit. */
function soll(c, s, r) {
  if (Array.isArray(s)) { frac(c, s[0], s[1], -r * .42, 0, r * .68); dot(c, r * .48, 0, r * .36, GOLD, 3); return; }
  if (s === 'sicher' || s === 'nie') { dot(c, -r * .4, 0, r * .42, GOLD, 3); if (s === 'sicher') path(c, r * .2, '#35b36b', [r * .2, 0], [r * .45, r * .28], [r * .9, -r * .32]); else for (const d of [-1, 1]) path(c, r * .2, '#e8435a', [r * .25, -r * .3 * d], [r * .85, r * .3 * d]); return; }
  const k = { mehr: [.46, .24], weniger: [.24, .46], halb: [.36, .36] }[s]; dot(c, -r * .78, 0, r * k[0], GOLD, 3); dot(c, r * .78, 0, r * k[1], BLAU, 3); text(c, { mehr: '>', weniger: '<', halb: '=' }[s], 0, 0, r * .8);
}
/** Rad mit Feldern, Mitte bei x,y. */
function rad(c, x, y, r, a, w = 0) { const n = a.length; a.forEach((g, i) => { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, w + (i / n - .25) * TAU, w + ((i + 1) / n - .25) * TAU); c.closePath(); c.fillStyle = g ? GOLD : BLAU; c.fill(); c.lineWidth = Math.max(2, r * .03); c.strokeStyle = INK; c.stroke(); }); dot(c, x, y, r * .12, PAPER, 3); }
/** Felder antippen, bis die Chance auf Gold stimmt. Danach dreht sich das Rad. */
export class Rad extends Task {
  constructor(done, task) { super('rad', done, MACH.rad, task); this.a = [...this.q.start]; this.w = 0; }
  sideW() { return 104; }
  tools() { const p = this.panel(), r = Math.min(40, p.w / 2 - 4, p.h / 2); return [okBtn(p.cx, p.y + p.h / 2, r, () => this.check())]; }
  geo() { const f = this.feld(), r = Math.min(f.h * .44, f.w * .28); return { f, r, x: f.x + f.w * .69, y: f.y + f.h * .53, sx: f.x + f.w * .2, sy: f.y + f.h * .26, sr: Math.min(f.w * .135, f.h * .22, 72) }; }
  feldAn(X, Y) { const g = this.geo(), d = Math.hypot(X - g.x, Y - g.y); if (d > g.r + 8 || d < g.r * .1) return -1; return Math.floor((((Math.atan2(Y - g.y, X - g.x) / TAU + .25) % 1 + 1) % 1) * this.q.n); }
  down(X, Y) { if (this.busy) return; const i = this.feldAn(X, Y); if (i < 0) return; this.a[i] = !this.a[i]; sfx.pick(); }
  async check() {
    if (this.busy) return; if (!this.judge(this.a).ok) return this.fail(); this.busy = true; const a = this.w, gold = this.a.map((g, i) => g ? i : -1).filter(i => i >= 0), i = Math.random() * this.q.n < gold.length ? gold[Math.floor(Math.random() * gold.length)] : Math.max(0, this.a.indexOf(false)), ziel = TAU * 4 - (i + .5) / this.q.n * TAU;
    for (let k = 1; k <= 110; k++) { const q = 1 - (1 - k / 110) ** 3; this.w = a + ziel * q; if (k % Math.ceil(4 + k / 9) === 0) sfx.tap(); await this.wait(16); } const g = this.geo(); this.win(g.x, g.y - g.r);
  }
  hint(solve) { const g = this.geo(), at = i => { const w = ((i + .5) / this.q.n - .25) * TAU; return { x: g.x + Math.cos(w) * g.r * .66, y: g.y + Math.sin(w) * g.r * .66 }; }; if (!solve) return at(Math.floor(G.T / 2) % this.q.n); if (this.judge(this.a).ok) return this.tool('ok'); const d = this.soll - this.a.filter(Boolean).length; return at(this.a.indexOf(d < 0)); }
  /** So viele goldene Felder führen sicher zum Ziel. */
  get soll() { const n = this.q.n; for (let g = 0; g <= n; g++) if (this.judge(Array.from({ length: n }, (_, i) => i < g)).ok) return g; }
  falsch() { if (this.judge(this.a).ok) return this.hintFeld(0); return this.tool('ok'); }
  hintFeld(i) { const g = this.geo(), w = ((i + .5) / this.q.n - .25) * TAU; return { x: g.x + Math.cos(w) * g.r * .66, y: g.y + Math.sin(w) * g.r * .66 }; }
  draw(c) {
    const g = this.geo(), { x, y, r, sx, sy, sr } = g; meadow(c, G.H * .55); this.paar(c, KRAKE); path(c, 16, '#a5673f', [x - r * .6, G.H - this.trayH - 6], [x, y], [x + r * .6, G.H - this.trayH - 6]); dot(c, x, y, r + 7, INK); rad(c, x, y, r, this.a, this.w); poly(c, '#e8435a', 4, [x - 13, y - r - 17], [x + 13, y - r - 17], [x, y - r + 12]);
    box(c, sx - sr * 1.4, sy - sr * .95, sr * 2.8, sr * 1.9, 18, this.mood === 'sad' ? '#ffd0c8' : PAPER, 4); c.save(); c.translate(sx, sy); soll(c, this.q.soll, sr); c.restore();
    // Nach einem Fehler: wie viel schon golden ist, als Streifen unter dem Schild
    if (this.misses && !this.won) { const n = this.q.n, h = this.a.filter(Boolean).length, w = sr * 2.8 / n; for (let i = 0; i < n; i++) box(c, sx - sr * 1.4 + i * w, sy + sr * 1.15, w, 16, 2, i < h ? GOLD : BLAU, 2); } this.tray(c); if (this.won) this.say(c, `${this.a.filter(Boolean).length} / ${this.q.n}`);
  }
}

/* ---------- Entdeckerort: zwei Würfel ---------- */
const PUNKTE = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
const wuerfel = (c, n, x, y, r, col) => { box(c, x - r, y - r, 2 * r, 2 * r, r * .3, col, Math.max(2, r * .09)); for (const [a, b] of PUNKTE[n]) dot(c, x + a * r * .5, y + b * r * .5, r * .17, '#fff', 0); };
const ROT = '#e8435a', DBL = '#3f8efc';
/** Die Würfel antippen, bis zusammen n Augen zu sehen sind, und alle Arten finden. Rot 1 und Blau 3 ist etwas anderes als Rot 3 und Blau 1. */
export class Augen extends Task {
  constructor(done) { const F = G.P.found.augen; super('augen', done, null, { n: AUGEN[F.i] }); this.F = F; this.all = wuerfe(this.q.n); if (F.list.length >= this.all.length) F.list = []; this.w = [1, 1]; }
  sideW() { return 104; }
  tools() { const p = this.panel(); return [okBtn(p.cx, p.y + p.h / 2, Math.min(40, p.w / 2 - 4, p.h / 2), () => this.check())]; }
  geo() { const f = this.feld(), r = Math.min(f.h * .2, f.w * .11, 62), x = f.x + f.w * .36; return { f, r, y: f.y + f.h * .58, x: [x - r * 1.35, x + r * 1.35], cx: x }; }
  down(X, Y) { if (this.busy) return; const g = this.geo(); g.x.forEach((x, i) => { if (Math.abs(X - x) < g.r + 9 && Math.abs(Y - g.y) < g.r + 9) { this.w[i] = this.w[i] % 6 + 1; sfx.count(this.w[i]); } }); }
  async check() {
    if (this.busy) return; const g = this.geo(), k = this.w.join(''); if (!this.all.includes(k) || this.F.list.includes(k)) { this.doppelt = this.F.list.indexOf(k); this.busy = true; this.mood = 'sad'; sfx.no(); this.misses++; await this.wait(900); this.mood = 'smile'; this.doppelt = -1; this.busy = false; this.idle = 0; return; }
    this.F.list.push(k); G.P.first.augen = 1; save(); sfx.gift(); burst(g.cx, g.y, 18); if (this.F.list.length < this.all.length) return; this.busy = true; this.won = G.T; this.mood = 'joy'; sfx.win(); burst(G.W / 2, G.H * .4, 40, { v: 420 }); await this.wait(2600); const last = this.F.i === AUGEN.length - 1, gold = last && !this.F.done; if (!last) { this.F.i++; this.F.list = []; } if (gold) this.F.done = true; save(); this.done(gold ? 'gold' : null);
  }
  hint(solve) { const g = this.geo(), i = Math.floor(G.T / 2) % 2; if (!solve) return { x: g.x[i], y: g.y }; const k = this.all.find(k => !this.F.list.includes(k)); if (!k) return null; const j = [0, 1].find(j => +k[j] !== this.w[j]); return j === undefined ? this.tool('ok') : { x: g.x[j], y: g.y }; }
  draw(c) {
    const g = this.geo(), { f, r } = g, n = this.q.n; meadow(c, G.H * .4); this.paar(c, KRAKE); const F = Math.min(r * .9, 44); box(c, g.cx - F * 1.5, f.y + 4, F * 3, F * 1.5, 14, '#ffe27a', 4); text(c, n, g.cx, f.y + 4 + F * .75, F); this.w.forEach((w, i) => wuerfel(c, w, g.x[i], g.y, r, i ? DBL : ROT)); text(c, '+', g.cx, g.y, r * .6);
    const X = f.x + f.w * .81, H = Math.min(52, f.h / this.all.length), W = Math.min(f.w * .3, 170), y0 = f.cy - H * this.all.length / 2; this.all.forEach((_, i) => { const k = this.F.list[i], y = y0 + i * H; box(c, X - W / 2, y, W, H - 6, 10, k ? this.doppelt === i ? '#ffd0c8' : '#fff4dc' : 'rgba(255,255,255,.5)', k ? 3 : 2); if (k) { wuerfel(c, +k[0], X - W * .2, y + H / 2 - 3, H * .33, ROT); wuerfel(c, +k[1], X + W * .2, y + H / 2 - 3, H * .33, DBL); } }); this.tray(c);
  }
}
/* ---------- So sieht es auf der Insel aus ---------- */
export const ORTE_KRAKE = {
  nim: { art: c => { oval(c, 0, -2, 90, 24, '#e9cf9c'); [[-54, -8], [-24, -16], [6, -8], [36, -16], [62, -6], [-38, 8], [20, 10]].forEach(([x, y], i) => perle(c, x, y, 15, i === 3 ? GOLD : '#ff9ad0')); box(c, -40, -66, 80, 40, 12, '#c98f5e', 4); oval(c, 0, -64, 36, 8, '#8a5a3b'); [-20, 0, 20].forEach((x, i) => perle(c, x, -68 - i % 2 * 6, 11)); }, zeichen: c => { for (let i = 0; i < 3; i++) perle(c, -24 + i * 24, -43, 11, i === 2 ? GOLD : '#ff9ad0'); } },
  rad: { art: c => { path(c, 11, '#a5673f', [-40, 0], [0, -66], [40, 0]); dot(c, 0, -66, 54, INK); rad(c, 0, -66, 50, [1, 0, 1, 0, 0, 1], G.T * .5); poly(c, ROT, 3, [-8, -126], [8, -126], [0, -106]); }, zeichen: c => { dot(c, -20, -43, 15, GOLD, 3); text(c, '?', 16, -43, 34); } },
  fang: { art: c => { oval(c, 0, 0, 96, 18, '#35b0c6'); [[-48, 3], [0, 2], [48, 4]].forEach(([x, n]) => { for (let i = 0; i < n; i++) { const y = -12 - i * 24; oval(c, x, y, 17, 9, ['#ff914d', '#5aa9ff', '#7ed957'][(x + 48) / 48]); poly(c, INK, 0, [x + 13, y], [x + 24, y - 7], [x + 24, y + 7]); dot(c, x - 8, y - 2, 2.5, INK); } }); }, zeichen: c => { [[-22, 18], [0, 30], [22, 12]].forEach(([x, h], i) => box(c, x - 8, -27 - h, 16, h, 3, ['#ff914d', '#5aa9ff', '#7ed957'][i], 2.5)); } },
  augen: { zeichen: c => { wuerfel(c, 3, -19, -79, 15, ROT); wuerfel(c, 4, 19, -79, 15, DBL); } },
};
/** Kleines Bild für die Seekarte. */
export const kartenbild = c => { c.save(); c.translate(-62, 34); c.scale(.8, .8); ORTE_KRAKE.rad.art(c); c.restore(); petArt(c, KRAKE, 'smile', 50, 42, .95); };
