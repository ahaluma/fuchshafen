// Strandinsel: nach Plan legen, Stufen ordnen, der Erste bis Zehnte, den Beutel mit der besten Chance finden.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, ease, lerp, look, oval, path, poly, sky, text, waves } from './core.js';
import { MACH } from './logic.js';
import { Task } from './task.js';
const PIP = 'parrot';
export const strand = (c, y) => { sky(c, '#6fc8f2', '#e2f5f5', y); c.fillStyle = '#3fb4c9'; c.fillRect(0, y * .72, G.W, G.H); waves(c, y * .78, y); c.fillStyle = '#f2dca6'; c.fillRect(0, y, G.W, G.H); c.fillStyle = '#e5ca8b'; for (let i = 0; i < 22; i++) c.fillRect((i * 197) % G.W, y + 14 + (i * 71) % Math.max(20, G.H - y), 12, 4); };
/** Strandsachen, Mitte 0,0: Seestern, Muschel, Ball, Eimer. */
export const sache = (c, k, r) => {
  const l = Math.max(2.5, r * .1);
  if (k === 0) { poly(c, '#ff8f4a', l, ...Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return [Math.cos(a) * q, Math.sin(a) * q]; })); dot(c, -r * .15, -r * .05, r * .08, INK); dot(c, r * .15, -r * .05, r * .08, INK); }
  if (k === 1) { c.beginPath(); c.moveTo(-r * .25, r * .8); c.lineTo(-r * .95, -r * .1); c.arc(0, -r * .1, r * .95, Math.PI, 0); c.lineTo(r * .25, r * .8); c.closePath(); c.fillStyle = '#ff9ad0'; c.fill(); c.lineWidth = l; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); for (const x of [-.5, 0, .5]) path(c, l * .7, INK, [x * r * .2, r * .6], [x * r, -r * .75]); }
  if (k === 2) { dot(c, 0, 0, r * .92, PAPER); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * .92, i * 2.094, i * 2.094 + 1.047); c.closePath(); c.fillStyle = ['#e8435a', '#3f8efc', '#ffd23f'][i]; c.fill(); } c.beginPath(); c.arc(0, 0, r * .92, 0, 7); c.lineWidth = l; c.strokeStyle = INK; c.stroke(); }
  if (k === 3) { c.beginPath(); c.arc(0, -r * .4, r * .62, Math.PI, 0); c.lineWidth = l; c.strokeStyle = INK; c.stroke(); poly(c, '#35b36b', l, [-r * .8, -r * .4], [r * .8, -r * .4], [r * .56, r * .9], [-r * .56, r * .9]); path(c, l * 1.6, '#ffd23f', [-r * .64, r * .1], [r * .64, r * .1]); }
};
const ding = (c, k, x, y, r) => { c.save(); c.translate(x, y); sache(c, k, r); c.restore(); };
/** Aufgaben ohne Auswahl am Rand: Getippt oder gezogen wird direkt in der Szene. */
class Frei extends Task { sideW() { return 0; } get trayH() { return G.bottom; } tools() { return []; } }

/* ---------- Nach Plan legen ---------- */
export class Plan extends Frei {
  constructor(done, task) { super('plan', done, MACH.plan, task); this.a = []; this.hold = null; this.fliegt = null; this.auf = this.q.merk ? 4.5 : 0; }
  geo() { const f = this.feld(), { w, h } = this.q, karte = f.w * .36, a = Math.min((karte - 24) / w, (f.h * .62 - 24) / h, 74), B = Math.min((f.w * .58) / w, (f.h - 16) / h, 130); return { f, a, kx: f.x + karte / 2, ky: f.y + f.h * .32, B, bx: f.x + f.w * .41 + (f.w * .58 - w * B) / 2, by: f.y + (f.h - h * B) / 2, sx: f.x + Math.min(f.h * .12, 42) * 1.5, sy: f.y + f.h * .83, r: Math.min(f.h * .12, 42) }; }
  platz(i) { const g = this.geo(); return [g.bx + (i % this.q.w + .5) * g.B, g.by + (Math.floor(i / this.q.w) + .5) * g.B]; }
  feldAt(X, Y) { const g = this.geo(), x = Math.floor((X - g.bx) / g.B), y = Math.floor((Y - g.by) / g.B); return x >= 0 && y >= 0 && x < this.q.w && y < this.q.h ? y * this.q.w + x : -1; }
  down(X, Y) { if (this.busy) return; const g = this.geo(), i = this.feldAt(X, Y); if (i >= 0) return this.lege(i, g.sx, g.sy); if (Math.hypot(X - g.sx, Y - g.sy) < g.r * 2) { this.hold = { x: X, y: Y }; sfx.pick(); } else if (this.q.merk && X < g.bx - 10 && X > g.f.x) { this.auf = 3; sfx.pick(); } }
  move(X, Y) { if (this.hold) this.hold = { x: X, y: Y }; }
  up(X, Y) { const h = this.hold; this.hold = null; if (!h || this.busy) return; const i = this.feldAt(X, Y); if (i >= 0) this.lege(i, X, Y); }
  async lege(i, x, y) {
    if (this.a.includes(i)) return sfx.no(); const k = this.q.folge[this.a.length], gut = this.q.plan[i] === k; this.busy = true; this.fliegt = { x, y, i, t: 0, gut }; await this.wait(300);
    if (!gut) { this.miss(); if (this.q.merk) this.auf = 3; await this.wait(650); this.fliegt = null; this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.fliegt = null; this.a.push(i); sfx.count(this.a.length); if (this.judge(this.a).ok) { const g = this.geo(); return this.win(g.bx + this.q.w * g.B / 2, g.by + this.q.h * g.B / 2); } this.busy = false; this.idle = 0;
  }
  update(dt) { if (this.fliegt) this.fliegt.t += dt; this.auf = Math.max(0, this.auf - dt); }
  hint(solve) { const g = this.geo(), k = this.q.folge[this.a.length], i = solve ? this.q.plan.findIndex((p, i) => p === k && !this.a.includes(i)) : -1; const [x, y] = i >= 0 ? this.platz(i) : Math.floor(G.T / 2) % 2 ? [g.sx, g.sy] : [g.kx, g.ky]; return { x, y }; }
  draw(c) {
    const g = this.geo(), q = this.q, { a, B } = g; strand(c, G.H * .24); this.paar(c, PIP); const W = q.w * a + 24, H = q.h * a + 24, zu = q.merk && !this.auf && !this.won; box(c, g.kx - W / 2, g.ky - H / 2, W, H, 16, '#dff1fb', 4); if (zu) text(c, '?', g.kx, g.ky, Math.min(W, H) * .5, '#8fb9cf');
    for (let i = 0; i < q.w * q.h; i++) { const x = i % q.w, y = Math.floor(i / q.w); if (!zu) { box(c, g.kx - W / 2 + 12 + x * a + 2, g.ky - H / 2 + 12 + y * a + 2, a - 4, a - 4, 8, '#f2dca6', 2, '#c9a765'); if (q.plan[i] !== null) ding(c, q.plan[i], g.kx - W / 2 + 12 + (x + .5) * a, g.ky - H / 2 + 12 + (y + .5) * a, a * .36); } box(c, g.bx + x * B + 3, g.by + y * B + 3, B - 6, B - 6, 14, '#fbeec9', 3, '#c9a765'); }
    this.a.forEach((i, j) => { const [x, y] = this.platz(i); ding(c, q.folge[j], x, y - this.hop(j), B * .36); }); const k = q.folge[this.a.length]; if (k === undefined) return; q.folge.slice(this.a.length + 1).forEach((k, j) => ding(c, k, g.sx + g.r * 2 + j * Math.min(g.r * 1.05, (g.bx - 14 - g.sx - g.r * 2.4) / Math.max(1, q.folge.length - 2)), g.sy + g.r * .3, g.r * .42)); const z = this.fliegt; let x = this.hold?.x ?? g.sx, y = this.hold?.y ?? g.sy + Math.sin(G.T * 3) * 4, r = g.r; if (!this.hold && !z) dot(c, g.sx, g.sy, g.r * 1.45, 'rgba(255,250,240,.8)');
    if (z) { const t = z.gut || z.t < .3 ? ease(clamp(z.t / .3, 0, 1)) : 1 - ease(clamp((z.t - .4) / .5, 0, 1)), [X, Y] = this.platz(z.i); x = lerp(z.x, X, t) + (!z.gut && z.t > .3 && z.t < .45 ? Math.sin(z.t * 60) * 5 : 0); y = lerp(z.y, Y, t); r = lerp(g.r, B * .36, t); } ding(c, k, x, y, r);
  }
}

/* ---------- Treppe: Stufen der Reihe nach ---------- */
const HOLZ = ['#ff9ad0', '#ff6b5e', '#7ed957', '#b06be0', '#ffd23f', '#1fa38a', '#6a6ab0', '#c07a4a', '#3f9efc', '#ff914d'];
export class Treppe extends Task {
  constructor(done, task) { super('treppe', done, MACH.treppe, task); this.a = []; this.neu = 1; this.lauf = 0; this.falsch = null; }
  sideW() { return this.q?.v.length > 5 ? 190 : 158; }
  get rest() { return this.q.v; }
  geo() { const f = this.feld(), n = this.q.v.length, max = Math.max(...this.q.v), w = Math.min((f.w - 90) / n, 110), x = f.cx - w * n / 2 + 20, u = f.y + f.h - 14; return { f, n, w, x, u, s: (f.h * .74) / max }; }
  tools() { const m = Math.max(...this.q.v); return this.tiles(this.q.v.map((v, i) => ({ id: 's' + i, act: () => this.nimm(i), draw: (c, w, h) => { c.globalAlpha = this.a.includes(v) ? .15 : 1; if (this.q.zahl) { box(c, -Math.min(w * .36, 34), -h * .36, Math.min(w * .72, 68), h * .72, 9, '#e8b878', 3); text(c, v, 0, 0, h * .46); } else if (G.phone) { const L = (w - 16) * v / m; box(c, -(w - 16) / 2, -Math.min(h * .2, 13), L, Math.min(h * .4, 26), 6, HOLZ[v % 10], 3); } else { const L = (h - 16) * v / m; box(c, -w * .2, (h - 16) / 2 - L, w * .4, L, 6, HOLZ[v % 10], 3); } c.globalAlpha = 1; } }))); }
  async nimm(i) {
    const v = this.q.v[i], q = this.q; if (this.busy || this.a.includes(v)) return; const offen = q.v.filter(x => !this.a.includes(x)), gut = v === (q.ab ? Math.max : Math.min)(...offen); this.busy = true; this.neu = 0;
    if (!gut) { this.falsch = v; this.miss(); await this.wait(1000); this.falsch = null; this.neu = 1; this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.a.push(v); sfx.rod(v / Math.max(...q.v)); await this.wait(260); if (!this.judge(this.a).ok) { this.busy = false; this.idle = 0; return; } const g = this.geo(); this.win(g.f.cx, g.f.cy);
  }
  update(dt) { this.neu = Math.min(1, this.neu + dt * 4); if (this.won) this.lauf = Math.min(this.q.v.length, this.lauf + dt * 3.4); }
  hint(solve) { const q = this.q, offen = q.v.filter(x => !this.a.includes(x)); if (!solve) return this.tool('s' + q.v.indexOf(offen[Math.floor(G.T / 2) % offen.length])); return this.tool('s' + q.v.indexOf((q.ab ? Math.max : Math.min)(...offen))); }
  draw(c) {
    const g = this.geo(), q = this.q, { w, x, u, s } = g, max = Math.max(...q.v), n = this.a.length; strand(c, G.H * .5); box(c, x - 14, u - 4, w * g.n + 28, 14, 6, '#c98f5e', 3);
    // Gestrichelte Treppe: So soll es werden, kleiner oder größer
    c.setLineDash([8, 8]); for (let i = n; i < g.n; i++) { const t = (q.ab ? g.n - i : i + 1) / g.n * .92, h = max * s * t; box(c, x + i * w + 3, u - h - 4, w - 6, h, 7, i === n ? 'rgba(255,250,240,.7)' : 'rgba(255,250,240,.3)', i === n ? 3.5 : 2); } c.setLineDash([]);
    const stufe = (v, i, k, dx = 0) => { const h = v * s * k; box(c, x + i * w + 3 + dx, u - h - 4, w - 6, h, 7, q.zahl ? '#e8b878' : HOLZ[v % 10], 4); if (q.zahl) text(c, v, x + (i + .5) * w + dx, u - Math.max(h / 2, 20) - 4, Math.min(w * .44, 34)); }; this.a.forEach((v, i) => stufe(v, i, i === n - 1 ? ease(this.neu) : 1)); if (this.falsch) stufe(this.falsch, n, ease(this.neu), Math.sin(G.T * 34) * 4);
    const auf = this.won ? Math.min(g.n - 1, Math.floor(this.lauf)) : -1, k = this.lauf % 1, r = clamp(w / 120, .42, .7), fx = auf < 0 ? x - 40 : x + (auf + .5) * w, fy = auf < 0 ? u : u - this.a[auf] * s - 4; this.paarPip(c); drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', fx, fy - (this.won ? Math.sin(k * Math.PI) * 18 : 0), r); this.tray(c);
  }
  paarPip(c) { const r = this.btnR(); spr(c, `${PIP}-${this.mood}`, G.left + r + 14, G.H - this.trayH - 8 - this.hop(1), r / 56); }
}

/* ---------- Der Erste, Zweite, Dritte ---------- */
export class Platz extends Frei {
  constructor(done, task) { super('platz', done, MACH.platz, task); this.fehl = -1; }
  geo() { const f = this.feld(), n = this.q.n, w = Math.min((f.w - 90) / n, 104), l = this.q.vorn === 'l', x = f.cx - w * n / 2 + (l ? 24 : -24); return { f, n, w, l, x, y: f.y + f.h * .8, s: w / 128, fahne: l ? x - 20 : x + w * n + 20 }; }
  mitte(i) { const g = this.geo(); return [g.x + (i + .5) * g.w, g.y]; }
  nr(i) { return this.q.vorn === 'l' ? i + 1 : this.q.n - i; }
  async down(X, Y) {
    if (this.busy) return; const g = this.geo(), i = Math.floor((X - g.x) / g.w); if (i < 0 || i >= g.n || Y < g.y - g.f.h * .5 || Y > g.y + 50) return; if (this.judge(i).ok) { this.treff = i; const [x, y] = this.mitte(i); return this.win(x, y - 60); }
    this.fehl = i; this.busy = true; this.miss(); this.zaehl = 0; for (let k = 1; k <= this.nr(i); k++) { this.zaehl = k; sfx.count(k); await this.wait(260); } await this.wait(900); this.fehl = -1; this.zaehl = 0; this.mood = 'smile'; this.busy = false; this.idle = 0;
  }
  hint(solve) { const g = this.geo(), i = solve ? g.l ? this.q.p - 1 : g.n - this.q.p : Math.floor(G.T / 1.5) % g.n, [x, y] = this.mitte(i); return { x, y: y - 20 }; }
  fahne(c, x, y, s) { path(c, 6 * s, INK, [x, y], [x, y - 92 * s]); poly(c, '#e8435a', 3 * s, [x, y - 92 * s], [x + 42 * s, y - 76 * s], [x, y - 60 * s]); }
  draw(c) {
    const g = this.geo(), q = this.q, { f, n, w } = g; strand(c, G.H * .46); this.paar(c, PIP); oval(c, f.cx, g.y + 4, w * n / 2 + 40, 16, '#e5ca8b'); this.fahne(c, g.fahne, g.y + 6, clamp(f.h / 300, .8, 1.3));
    for (let i = 0; i < n; i++) { const [x, y] = this.mitte(i), t = this.treff === i, m = t ? 'joy' : this.fehl === i ? 'sad' : 'smile', zahl = this.nr(i); spr(c, 'frog-' + m, x, y - (t ? this.hop(i) * 1.6 : Math.max(0, Math.sin(G.T * 2 + i * .9)) * 3), g.s); if ((this.zaehl && zahl <= this.zaehl) || (this.won && zahl <= q.p)) { dot(c, x, y - w * 1.02, Math.min(w * .3, 20), zahl === q.p ? '#7ed957' : PAPER, 3); text(c, zahl, x, y - w * 1.02, Math.min(w * .36, 24)); } }
    const W = q.karte ? Math.min(f.w * .7, 62 + n * 34) : 176, H = 58, x = f.cx - W / 2, y = f.y; box(c, x, y, W, H, 16, '#dff1fb', 4); if (q.karte) { this.fahne(c, x + 20, y + 50, .46); for (let i = 0; i < n; i++) { const X = x + 62 + i * (W - 78) / n, on = i + 1 === q.p; if (on) box(c, X - 15, y + 8, 30, 42, 9, '#ffe27a', 3); dot(c, X, y + 29, 9, on ? '#58b368' : '#c5d6df', 2); } } else { const X = g.l ? x + 24 : x + W - 24; this.fahne(c, g.l ? X : X - 10, y + 50, .46); text(c, q.p + '.', f.cx, y + H / 2, 36); const d = g.l ? 1 : -1, ax = g.l ? x + W - 46 : x + 46; path(c, 5, '#2f74c9', [ax - 14 * d, y + 29], [ax + 14 * d, y + 29]); path(c, 5, '#2f74c9', [ax + 4 * d, y + 19], [ax + 15 * d, y + 29], [ax + 4 * d, y + 39]); }
  }
}

/* ---------- Glücksbeutel wie in Fuchsinseln: Aus welchem Beutel zieht Pip am ehesten eine goldene Kugel? ---------- */
const perle = (c, x, y, r, gold) => { dot(c, x, y, r, gold ? '#ffc933' : '#9fb4c4', Math.max(1.5, r * .14)); oval(c, x - r * .3, y - r * .35, r * .25, r * .16, 'rgba(255,255,255,.8)'); };
/** Beutel mit Schnur, unten Mitte bei x,y. */
const beutel = (c, x, y, w, h, hot, l = 4) => {
  const t = y - h; c.beginPath(); c.moveTo(x - w * .2, t + h * .17); c.bezierCurveTo(x - w * .62, t + h * .4, x - w * .56, y, x - w * .36, y); c.lineTo(x + w * .36, y); c.bezierCurveTo(x + w * .56, y, x + w * .62, t + h * .4, x + w * .2, t + h * .17); c.quadraticCurveTo(x + w * .3, t + h * .06, x + w * .27, t + 3); c.quadraticCurveTo(x, t + h * .09, x - w * .27, t + 3); c.quadraticCurveTo(x - w * .3, t + h * .06, x - w * .2, t + h * .17); c.closePath();
  c.fillStyle = hot ? '#f1e9ff' : PAPER; c.fill(); c.lineWidth = hot ? l * 1.5 : l; c.strokeStyle = hot ? '#6b4fb0' : INK; c.lineJoin = 'round'; c.stroke(); path(c, l * 1.7, '#c98512', [x - w * .22, t + h * .17], [x + w * .22, t + h * .17]);
};
const ZUEGE = 12;
export class Glueck extends Frei {
  constructor(done, task) {
    super('glueck', done, MACH.glueck, task); this.zug = []; this.wahl = -1;
    this.kugeln = this.q.k.map(([a, b]) => { const l = Array.from({ length: a + b }, (_, i) => i < a); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; });
  }
  get sicher() { return this.q.k.some(([, b]) => !b); }
  geo() { const f = this.feld(), n = this.q.k.length, tafel = 56, bar = clamp(f.h * .09, 20, 30), h = Math.min(f.h - tafel - bar - 20, 300), w = Math.min((f.w - (n - 1) * 12) / n, h * 1.1, 260), gap = Math.min(34, n > 1 ? (f.w - n * w) / (n - 1) : 0); return { f, n, tafel, bar, w, h, y: f.y + f.h - bar - 8, x: i => f.cx + (i - (n - 1) / 2) * (w + gap) }; }
  /** Plätze für n Kugeln. In allen Beuteln sind die Kugeln gleich groß. */
  plaetze(n, x, y) { const { w, h } = this.geo(), most = Math.max(...this.kugeln.map(k => k.length)); let r = 0, per = 1; for (let k = 1; k <= Math.max(3, most); k++) { const q = Math.min(w * .8 / k, h * .66 / Math.ceil(most / k), w * .27) / 2; if (q > r + .01 || (q > r - .01 && k < 4)) { r = q; per = k; } } return Array.from({ length: n }, (_, i) => { const row = Math.floor(i / per), k = Math.min(per, n - row * per); return [x + (i % per - (k - 1) / 2) * r * 2, y - h * .06 - r - row * r * 2, r * .92]; }); }
  async down(X, Y) {
    if (this.busy) return; const g = this.geo(), i = this.q.k.findIndex((_, i) => Math.abs(X - g.x(i)) < g.w / 2 + 5); if (i < 0 || Y < g.y - g.h - 6) return; this.busy = true; this.wahl = i;
    // Nach einem Fehler zeigen gleich lange Balken, wie groß der goldene Anteil in jedem Beutel ist.
    if (!this.judge(i).ok) { this.miss(); await this.wait(1500); this.wahl = -1; this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    // Gewertet ist schon. Erst jetzt zieht Pip, und jede Kugel kommt zurück: So sieht das Kind, wie oft Gold wirklich kommt.
    this.mood = 'joy'; sfx.pick(); const k = this.kugeln[i]; for (let j = 0; j < ZUEGE; j++) { const gold = k[Math.floor(Math.random() * k.length)]; this.zug.push(gold); (gold ? sfx.ding : sfx.tap)(); await this.wait(130); } this.win(g.x(i), g.y - g.h * .6);
  }
  hint(solve) { const g = this.geo(), i = solve ? this.q.k.findIndex((_, i) => this.judge(i).ok) : Math.floor(G.T / 2) % g.n; return { x: g.x(i), y: g.y - g.h * .3 }; }
  tafel(c) {
    const { f } = this.geo(), y = f.y + 28; if (this.zug.length) { const r = Math.min(f.w / ZUEGE / 2.5, 14), W = ZUEGE * r * 2.2 + 20; box(c, f.cx - W / 2, y - r - 8, W, r * 2 + 16, r + 8, PAPER, 3); this.zug.forEach((z, j) => perle(c, f.cx + (j - (ZUEGE - 1) / 2) * r * 2.2, y, r, z)); return; }
    // Gold mit Haken: kommt sicher. Gold mit Pfeil nach oben: die beste Chance.
    box(c, f.cx - 62, f.y, 124, 56, 16, PAPER, 4); perle(c, f.cx - 27, y, 18, true); const X = f.cx + 27; if (this.sicher) { c.lineCap = 'round'; path(c, 7, '#2f9e44', [X - 14, y], [X - 3, y + 11], [X + 15, y - 12]); } else { c.fillStyle = '#2f9e44'; c.beginPath(); for (const [a, b] of [[0, -20], [18, 0], [7, 0], [7, 19], [-7, 19], [-7, 0], [-18, 0]]) c.lineTo(X + a, y + b); c.fill(); }
  }
  draw(c) {
    const g = this.geo(), { w, h, y } = g; strand(c, G.H * .42); this.paar(c, PIP);
    this.q.k.forEach(([a, b], i) => { const on = this.wahl === i, x = g.x(i) + (on && this.mood === 'sad' ? Math.sin(G.T * 40) * 4 : 0); beutel(c, x, y, w, h, on); const l = this.kugeln[i]; this.plaetze(l.length, x, y).forEach(([X, Y, r], j) => perle(c, X, Y, r, l[j])); if (this.misses) { const W = w * .86, X = x - W / 2, Y = y + 7, A = W * a / (a + b); box(c, X, Y, W, g.bar - 6, 5, '#9fb4c4', 0); if (a) box(c, X, Y, A, g.bar - 6, 5, '#ffc933', 0); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(X, Y, W, g.bar - 6); if (a && b) path(c, 3, INK, [X + A, Y], [X + A, Y + g.bar - 6]); } });
    this.tafel(c);
  }
}

/* ---------- So sieht es auf der Insel aus ---------- */
export const ORTE_STRAND = {
  plan: { art: c => { for (let i = 0; i < 3; i++) box(c, -84 + i * 57, -46, 53, 44, 9, '#fbeec9', 3, '#c9a765'); ding(c, 0, -57, -24, 17); ding(c, 2, 57, -24, 16); }, zeichen: c => { ding(c, 0, -20, -43, 15); ding(c, 1, 20, -42, 15); } },
  treppe: { art: c => { [22, 44, 66, 88].forEach((h, i) => box(c, -84 + i * 42, -h, 40, h, 6, HOLZ[i + 1], 4)); }, zeichen: c => { [12, 22, 34].forEach((h, i) => box(c, -24 + i * 17, -27 - h, 15, h, 3, HOLZ[i + 1], 2.5)); } },
  platz: { art: c => { path(c, 6, INK, [-92, 0], [-92, -88]); poly(c, '#e8435a', 3, [-92, -88], [-54, -74], [-92, -60]); [0, 1, 2].forEach(i => spr(c, 'frog-smile', -50 + i * 60, 0 - Math.max(0, Math.sin(G.T * 3 + i)) * 6, .52)); }, zeichen: c => text(c, '3.', 0, -42, 32) },
  glueck: { art: c => { for (const [x, l] of [[-46, [1, 1, 0]], [46, [0, 1, 0]]]) { beutel(c, x, 0, 84, 96, false, 3); l.forEach((g, i) => perle(c, x + (i < 2 ? i * 28 - 14 : 0), i < 2 ? -20 : -45, 13, g)); } }, zeichen: c => { perle(c, -14, -43, 13, true); c.fillStyle = '#2f9e44'; c.beginPath(); for (const [a, b] of [[0, -14], [13, 0], [5, 0], [5, 14], [-5, 14], [-5, 0], [-13, 0]]) c.lineTo(17 + a, -43 + b); c.fill(); } },
};
/** Kleines Bild für die Seekarte. */
export const kartenbild = c => { spr(c, 'palm', -108, 20, .75); [18, 34, 50].forEach((h, i) => box(c, -62 + i * 30, 20 - h, 28, h, 5, HOLZ[i + 1], 3.5)); ding(c, 0, 48, 20, 17); ding(c, 2, 24, 50, 15); ding(c, 3, -40, 46, 15); spr(c, PIP + '-smile', 96, 48, .62); };
