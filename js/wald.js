// Waldinsel: sortieren, Mengen auf einen Blick, dazukommen und wegfliegen, mit den Ohren zählen, mehr oder weniger. Dazu die Maschine der Eisinsel.
import { ROD, drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, ease, lerp, look, oval, path, poly, text } from './core.js';
import { MACH, imKorb, sum } from './logic.js';
import { form } from './spiegel.js';
import { Task, meadow } from './task.js';
import { petArt } from './things.js';
const EULE = 'owl';
/** Punkte wie auf dem Würfel, ab 7 in Fünferreihen. Mitte 0,0, Platz -1 bis 1. */
const WUERFEL = [[], [[0, 0]], [[-.5, -.5], [.5, .5]], [[-.6, -.6], [0, 0], [.6, .6]], [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]], [[-.6, -.6], [.6, -.6], [0, 0], [-.6, .6], [.6, .6]], [[-.5, -.65], [.5, -.65], [-.5, 0], [.5, 0], [-.5, .65], [.5, .65]]];
export const punkte = n => WUERFEL[n] || Array.from({ length: n }, (_, i) => [(i % 5 - 2) * .42, (Math.floor(i / 5) - (Math.ceil(n / 5) - 1) / 2) * .46]);
export const wuerfel = (c, n, r, col = INK) => punkte(n).forEach(([x, y]) => dot(c, x * r, y * r, r * (n > 6 ? .15 : .2), col));
/** Aufgaben mit einer Auswahl rechts: Ein Tipp ist die Antwort. Was nicht stimmt, wird blass. */
export class Wahl extends Task {
  constructor(kind, done, task) { super(kind, done, MACH[kind], task); this.ab = []; }
  tools() { return this.tiles(this.q.wahl.map((v, i) => ({ id: 'w' + i, act: () => this.nimm(i), draw: (c, w, h) => { c.globalAlpha = this.ab.includes(i) ? .22 : 1; this.karte(c, v, w, h); c.globalAlpha = 1; } }))); }
  karte(c, v, w, h) { const r = Math.min(w, h) / 2; if (this.q.zeig === 'punkte') wuerfel(c, v, r * .8); else text(c, v, 0, 0, r * 1.2); }
  async nimm(i) { if (this.busy || this.ab.includes(i)) return; const v = this.q.wahl[i], gut = this.judge(v).ok; this.antwort = v; if (gut) { const [x, y] = this.ort(); return this.win(x, y); } this.ab.push(i); await this.fail(); this.antwort = null; this.nochmal?.(); }
  ort() { const f = this.feld(); return [f.cx, f.cy]; }
  hint(solve) { const a = this.q.wahl, n = a.length; return this.tool('w' + (solve ? a.findIndex(v => this.judge(v).ok) : Math.floor(G.T / 2) % n)); }
}

/* ---------- Sortieren ---------- */
const COL = ['#ff6b5e', '#5aa9ff', '#ffd23f', '#7ed957'], OBST = ['apple', 'pear', 'melon', 'carrot'];
/** Ein Ding zum Sortieren, Mitte 0,0. */
const ding = (c, d, r) => { r *= [.5, .74, 1][d.g ?? 2]; if (OBST.includes(d.k)) spr(c, d.k, 0, 0, r / 27); else form(c, d.k, r, d.f === undefined ? '#c3d0e4' : COL[d.f], Math.max(2.5, r * .1)); };
/** Schild am Korb: nur das Merkmal, auf das es ankommt. */
const schild = (c, k, r) => { if (k.g !== undefined) return ding(c, { k: 'apple', g: k.g }, r * 1.1); if (k.k) return ding(c, k, r * .85); c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, q = r * (.82 + .14 * Math.sin(a * 5)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fillStyle = COL[k.f]; c.fill(); };
export class Sortier extends Task {
  constructor(done, task) { super('sortier', done, MACH.sortier, task); this.a = []; this.zug0 = null; this.fliegt = null; }
  sideW() { return 0; }
  get trayH() { return G.bottom; }
  tools() { return []; }
  geo() { const f = this.feld(), n = this.q.korb.length, w = Math.min(f.w / n, 210), h = clamp(f.h * .4, 90, 190); return { f, n, w, h, y: f.y + f.h - 4, r: clamp(f.h * .1, 26, 48), x: i => f.cx + (i - (n - 1) / 2) * w, px: f.cx, py: f.y + f.h * .32 }; }
  korbAt(X, Y) { const g = this.geo(); if (Y < g.y - g.h - 46) return -1; for (let i = 0; i < g.n; i++) if (Math.abs(X - g.x(i)) < g.w / 2) return i; return -1; }
  down(X, Y) { if (this.busy) return; const g = this.geo(); if (Math.hypot(X - g.px, Y - g.py) < g.r * 1.9) { this.zug0 = { x: X, y: Y }; sfx.pick(); return; } const i = this.korbAt(X, Y); if (i >= 0) this.lege(i, g.px, g.py); }
  move(X, Y) { if (this.zug0) this.zug0 = { x: X, y: Y }; }
  up(X, Y) { const z = this.zug0; this.zug0 = null; if (!z || this.busy) return; const i = this.korbAt(X, Y); if (i >= 0) this.lege(i, X, Y); }
  async lege(i, x, y) {
    const g = this.geo(), d = this.q.items[this.a.length], gut = imKorb(this.q.korb[i], d); this.busy = true; this.fliegt = { x, y, i, t: 0, gut }; await this.wait(330);
    if (!gut) { this.miss(); await this.wait(650); this.fliegt = null; this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.fliegt = null; this.a.push(i); sfx.count(this.a.length); if (this.judge(this.a).ok) return this.win(g.f.cx, g.f.cy); this.busy = false; this.idle = 0;
  }
  update(dt) { if (this.fliegt) this.fliegt.t += dt; }
  hint(solve) { const g = this.geo(), d = this.q.items[this.a.length]; if (!solve && G.T % 4 < 2) return { x: g.px, y: g.py }; const i = solve ? this.q.korb.findIndex(k => imKorb(k, d)) : Math.floor(G.T / 2) % g.n; return { x: g.x(i), y: g.y - g.h * .4 }; }
  draw(c) {
    const g = this.geo(), q = this.q, z = this.fliegt; meadow(c, G.H * .46); this.paar(c, EULE); const n = this.a.length, put = (d, x, y, r) => { c.save(); c.translate(x, y); ding(c, d, r); c.restore(); };
    for (let i = 0; i < g.n; i++) { const x = g.x(i) + (z && !z.gut && z.i === i && z.t > .33 ? Math.sin(z.t * 40) * 5 : 0), w = g.w * .42, y = g.y; oval(c, x, y, w, 9, 'rgba(36,64,90,.15)'); const in_ = q.items.filter((_, j) => this.a[j] === i); in_.forEach((d, j) => put(d, x + (j % 3 - Math.min(2, in_.length - 1) / 2) * w * .5, y - g.h * .8 - Math.floor(j / 3) * g.r * .6 - this.hop(j), g.r * .78)); poly(c, '#d9a066', 4, [x - w, y - g.h * .74], [x + w, y - g.h * .74], [x + w * .8, y], [x - w * .8, y]); path(c, 3, '#b97f45', [x - w * .93, y - g.h * .5], [x + w * .93, y - g.h * .5]); box(c, x - w * .5, y - g.h * .66, w, g.h * .56, 12, PAPER, 3); c.save(); c.translate(x, y - g.h * .38); schild(c, q.korb[i], Math.min(w * .36, g.h * .22)); c.restore(); }
    q.items.slice(n + 1).forEach((d, j) => put(d, g.px + g.r * 2.3 + j * g.r * 1.05, g.py - g.r * .2, g.r * .42)); const d = q.items[n]; if (!d) return; let x = this.zug0?.x ?? g.px, y = this.zug0?.y ?? g.py + Math.sin(G.T * 3) * 4; if (!this.zug0 && !z) { dot(c, x, g.py, g.r * 1.5, 'rgba(255,250,240,.75)'); }
    if (z) { const k = z.gut ? ease(clamp(z.t / .33, 0, 1)) : z.t < .33 ? ease(z.t / .33) : 1 - ease(clamp((z.t - .33) / .5, 0, 1)); x = lerp(z.x, g.x(z.i), k); y = lerp(z.y, g.y - g.h * .85, k) - Math.sin(k * Math.PI) * 30; } put(d, x, y, g.r);
  }
}

/* ---------- Glühwürmchen: auf einen Blick ---------- */
const wurm = (c, x, y, r) => { dot(c, x, y, r * 1.9, 'rgba(255,236,120,.25)'); oval(c, x - r * .6, y - r * .8, r * .7, r * .4, 'rgba(255,255,255,.75)'); oval(c, x + r * .6, y - r * .8, r * .7, r * .4, 'rgba(255,255,255,.75)'); dot(c, x, y, r, '#ffe45c', r * .16); dot(c, x - r * .3, y - r * .1, r * .13, INK); dot(c, x + r * .3, y - r * .1, r * .13, INK); };
export class Blick extends Wahl {
  constructor(done, task) { super('blick', done, task); this.auf = 0; this.vor = .7; }
  nochmal() { this.auf = this.dauer; }
  get dauer() { return [2.4, 2.2, 1.8, 1.8, 2][this.level ?? 0]; }
  geo() { const f = this.feld(), r = Math.min(f.h * .44, f.w * .3); return { f, x: f.x + f.w * .56, y: f.cy, r }; }
  ort() { const g = this.geo(); return [g.x, g.y]; }
  down(X, Y) { const g = this.geo(); if (!this.busy && Math.hypot(X - g.x, Y - g.y) < g.r * 1.2) { this.auf = this.dauer; sfx.pick(); } }
  update(dt) { if (this.vor > 0 && (this.vor -= dt) <= 0) { this.auf = this.dauer; sfx.ding(); } this.auf = Math.max(0, this.auf - dt); }
  /** Plätze der Glühwürmchen: verstreut, wie auf dem Würfel, oder in Fünferreihen. */
  plaetze(r) { const q = this.q; if (q.lage) return q.lage.map(i => [(i % 3 - 1) * r * .55 + Math.sin(i * 5) * r * .1, (Math.floor(i / 3) - 1) * r * .5 + Math.cos(i * 3) * r * .08]); if (q.g.length === 1) return punkte(q.g[0]).map(([x, y]) => [x * r * .8, y * r * .8]); const n = sum(q.g), zeilen = Math.ceil(n / 5); return Array.from({ length: n }, (_, i) => [(i % 5 - 2) * r * .33, (Math.floor(i / 5) - (zeilen - 1) / 2) * r * .36 + (n > 10 && i > 9 ? r * .1 : 0)]); }
  draw(c) {
    const g = this.geo(), { x, y, r } = g; meadow(c, G.H * .5); oval(c, x, y + r * .25, r * 1.5, r * 1.05, '#8a94a8'); oval(c, x - r * .7, y + r * .7, r * .6, r * .4, '#7c869b'); oval(c, x, y, r * 1.18, r * 1.02, INK); oval(c, x, y, r * 1.12, r * .96, '#22345c'); const zeig = this.auf > 0 || this.won;
    if (zeig) this.plaetze(r).forEach(([a, b], i) => wurm(c, x + a + Math.sin(G.T * 2 + i) * 2, y + b - this.hop(i) * .5, r * (sum(this.q.g) > 9 ? .085 : .11))); else { c.save(); c.translate(x, y); oval(c, 0, 0, r * .34, r * .22, PAPER); dot(c, 0, 0, r * .13, INK); dot(c, r * .04, -r * .04, r * .045, '#fff'); c.restore(); }
    this.paar(c, EULE); this.tray(c); if (this.won && this.q.g.length > 1) this.say(c, `${this.q.g.join(' + ')} = ${sum(this.q.g)}`);
  }
}

/* ---------- Vogelbaum: Wie viele sind es jetzt? ---------- */
export class Vogel extends Wahl {
  constructor(done, task) { super('vogel', done, task); this.plan(); this.nochmal(); }
  /** Jeder Vogel, der kommt oder geht, mit seiner Zeit. */
  plan() { this.ev = []; let t = 1.5, n = this.q.start; for (const d of this.q.d) { for (let i = 0; i < Math.abs(d); i++) { this.ev.push({ t, dir: Math.sign(d), i: d > 0 ? n + i : n - 1 - i }); t += Math.abs(d) > 3 ? .34 : .5; } n += d; t += .7; } this.ende = t + .3; }
  async nochmal() { this.zeit = 0; this.busy = true; const id = this.lauf = {}; await this.wait(this.ende * 1000); if (this.lauf === id && !this.won) { this.busy = false; this.idle = 0; } }
  geo() { const f = this.feld(), r = Math.min(f.h * .4, f.w * .36); return { f, x: f.x + f.w * .56, y: f.y + r * 1.02, r, u: f.y + f.h }; }
  ort() { const g = this.geo(); return [g.x, g.y]; }
  sitz(i) { const g = this.geo(); return [g.x + (i % 5 - 2) * g.r * .4, g.y - g.r * .5 + Math.floor(i / 5) * g.r * .42]; }
  down(X, Y) { const g = this.geo(); if (!this.busy && Math.hypot(X - g.x, Y - g.y) < g.r * 1.2) { sfx.leaf(); this.nochmal(); } }
  update(dt) { const a = this.zeit; this.zeit += dt; for (const e of this.ev) if (a < e.t && this.zeit >= e.t) (e.dir > 0 ? sfx.hop : sfx.leaf)(); }
  draw(c) {
    const g = this.geo(), { x, y, r } = g, q = this.q, T = this.zeit; meadow(c, G.H * .55); oval(c, x, g.u, r * .5, 8, 'rgba(36,64,90,.15)'); poly(c, '#a0744b', 4, [x - r * .14, y], [x + r * .14, y], [x + r * .2, g.u], [x - r * .2, g.u]); for (const [a, b, k] of [[-.6, .15, .62], [.6, .15, .62], [0, -.3, .78], [0, .3, .7]]) oval(c, x + a * r, y + b * r, r * k + 4, r * k * .84 + 4, INK); for (const [a, b, k] of [[-.6, .15, .62], [.6, .15, .62], [0, -.3, .78], [0, .3, .7]]) oval(c, x + a * r, y + b * r, r * k, r * k * .84, '#58b368');
    for (let j = 0; j < 3; j++) path(c, 6, '#8a5a3b', [x - r * (j === 1 ? 1 : .92), y - r * .36 + j * r * .42], [x + r * (j === 1 ? 1 : .92), y - r * .36 + j * r * .42]); const s = r / 190, vogel = (i, a, b, f = 1, h = 0) => spr(c, 'bird', a, b - h, s * 1.15, { flip: f }), da = new Map(Array.from({ length: q.start }, (_, i) => [i, 1]));
    const zu = q.laub && T > 1.2 && !this.won && this.antwort == null, laub = () => { for (const [a, b, k] of [[-.6, .15, .58], [.6, .15, .58], [0, -.25, .72], [0, .3, .62]]) oval(c, x + a * r, y + b * r, r * k, r * k * .8, '#3f9a55'); for (let i = 0; i < 12; i++) oval(c, x + Math.sin(i * 2.4) * r * .8, y + Math.cos(i * 1.7) * r * .42, r * .1, r * .05, '#6fc27d'); text(c, '?', x, y, r * .6, PAPER); };
    const flug = []; for (const e of this.ev) { const k = clamp((T - e.t) / .55, 0, 1), [a, b] = this.sitz(e.i); if (e.dir > 0) { if (k >= 1) da.set(e.i, 1); else if (k > 0) flug.push([lerp(g.f.x - 30, a, ease(k)), lerp(g.f.y + 10, b, ease(k)) - Math.sin(k * 3.1) * 20, 1]); } else if (k > 0) { da.delete(e.i); if (k < 1) flug.push([lerp(a, G.W + 40, ease(k)), lerp(b, g.f.y, ease(k)), 1]); } }
    if (!zu) for (const i of da.keys()) vogel(i, ...this.sitz(i), i % 2 ? 1 : -1, this.hop(i)); else laub(); flug.forEach(([a, b, f]) => vogel(0, a, b + Math.sin(G.T * 30) * 3, f)); this.paar(c, EULE); this.tray(c);
    if (this.won) this.say(c, [q.start, ...q.d.flatMap(d => [d < 0 ? '−' : '+', Math.abs(d)]), '=', q.start + sum(q.d)].join(' '));
  }
}

/* ---------- Specht: mit den Ohren zählen ---------- */
export class Specht extends Wahl {
  constructor(done, task) { super('specht', done, task); const gap = this.level > 2 ? .42 : .55; this.ev = []; let t = .9; for (const g of this.q.g) { for (let i = 0; i < g; i++) { this.ev.push(t); t += gap; } t += .9; } this.ende = t - .5; this.nochmal(); }
  async nochmal() { this.zeit = 0; this.busy = true; const id = this.lauf = {}; await this.wait(this.ende * 1000); if (this.lauf === id && !this.won) { this.busy = false; this.idle = 0; } }
  geo() { const f = this.feld(); return { f, x: f.x + f.w * .62, y: f.y + f.h * .5, s: f.h / 300 }; }
  ort() { const g = this.geo(); return [g.x, g.y]; }
  down(X) { if (!this.busy && X > this.feld().x && X < G.W) this.nochmal(); }
  update(dt) { const a = this.zeit; this.zeit += dt; for (const t of this.ev) if (a < t && this.zeit >= t) { sfx.drum(); this.tock = G.T; } }
  draw(c) {
    const g = this.geo(), { x, y, s } = g, k = clamp(1 - (G.T - (this.tock ?? -9)) * 6, 0, 1); meadow(c, G.H * .6); poly(c, '#a0744b', 5, [x + 30 * s, -10], [x + 120 * s, -10], [x + 140 * s, G.H + 10], [x + 10 * s, G.H + 10]); for (const [a, b] of [[60, -90], [90, -20], [64, 80]]) path(c, 4, '#7f5836', [x + a * s, y + b * s], [x + a * s, y + (b + 34) * s]); dot(c, x + 42 * s, y - 72 * s, 15 * s, '#5f3f26', 3);
    c.save(); c.translate(x - 26 * s + k * 20 * s, y + 6 * s); c.rotate(k * .22); spr(c, 'bird', 0, 0, 2.6 * s); c.restore(); if (k > .2) for (const a of [-1, -.35, .35, 1]) path(c, 5 * s, '#ffd23f', [x + 52 * s + Math.cos(a) * 24 * s, y - 72 * s + Math.sin(a) * 24 * s], [x + 52 * s + Math.cos(a) * 42 * s, y - 72 * s + Math.sin(a) * 42 * s]);
    if (!this.busy) { c.save(); c.translate(x - 96 * s, y - 110 * s); c.scale(s, s); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 14 + i * 13, -.7, .7); c.lineWidth = 6; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); } c.restore(); }
    if (this.won || this.antwort != null) { const n = sum(this.q.g), w = Math.min(34, (g.f.w - 10) / n); for (let i = 0; i < n; i++) dot(c, g.f.cx + (i - (n - 1) / 2) * w, g.f.y + g.f.h - 24 - this.hop(i), w * .38, i < this.q.g[0] ? '#ffd23f' : '#ff9ad0', 3); } this.paar(c, EULE); this.tray(c); if (this.won && this.q.g.length > 1) this.say(c, `${this.q.g.join(' + ')} = ${sum(this.q.g)}`);
  }
}

/* ---------- Wippe: Welche Seite geht nach unten? ---------- */
const brett = (c, w, rot, s = 1) => { poly(c, '#8a5a3b', 3 * s, [-w * .16, w * .3], [0, 0], [w * .16, w * .3]); c.save(); c.rotate(rot); box(c, -w, -w * .06, 2 * w, w * .12, w * .05, '#ffd23f', 3 * s); c.restore(); };
const NEIG = { l: -1, g: 0, r: 1 };
export class Wippe extends Wahl {
  constructor(done, task) { super('wippe', done, task); this.rot = 0; this.zeit = 0; if (this.q.vor) { this.busy = true; this.wait(2600).then(() => { this.busy = false; this.idle = 0; }); } }
  karte(c, v, w, h) { const r = Math.min(w * .38, h * .62); c.save(); c.translate(0, -r * .1); brett(c, r, NEIG[v] * .32); for (const d of [-1, 1]) { const a = NEIG[v] * .32; dot(c, Math.cos(a) * d * r * .75, Math.sin(a) * d * r * .75 - r * .24, r * .17, '#e8435a', 2.5); } c.restore(); }
  geo() { const f = this.feld(), w = Math.min(f.w * .44, f.h * .8); return { f, x: f.x + f.w * .54, y: f.y + f.h * .72, w }; }
  update(dt) { this.zeit += dt; const d = Math.sign(sum(this.q.b) - sum(this.q.a)), ziel = this.won || this.antwort != null ? d * .2 : 0; this.rot = lerp(this.rot, ziel, 1 - Math.exp(-dt * 6)); }
  seite(c, n, d, g) {
    const q = this.q, w = g.w * .84, t = q.vor ? ease(clamp((this.zeit - 1.3) / .8, 0, 1)) : 1, weit = lerp(.62, q.weit === (d < 0 ? 'l' : 'r') ? 1 : .62, t), reihe = 5, s = Math.min(w / reihe / 46, 1.15), mitte = d * g.w * .52; for (let i = 0; i < n; i++) { const neu = q.vor && i >= q.vor, r = Math.floor(i / reihe), m = Math.min(reihe, n - r * reihe), fall = neu ? (1 - ease(clamp((this.zeit - 1.9) / .5, 0, 1))) * 160 : 0; if (neu && this.zeit < 1.9) continue; spr(c, 'apple', mitte + (i % reihe - (m - 1) / 2) * w / reihe * weit, -g.w * .06 - 24 * s - r * 44 * s - fall - this.hop(i) * .5, s * .86); }
  }
  sack(c, n, x, y, r) { oval(c, x, y - r * .1, r * .9, r * .9, INK); oval(c, x, y - r * .1, r * .84, r * .84, '#d9a066'); box(c, x - r * .3, y - r * 1.25, r * .6, r * .34, 5, '#e8435a', 2.5); text(c, n, x, y - r * .05, r * .95); }
  draw(c) {
    const g = this.geo(), q = this.q; meadow(c, G.H * .5); oval(c, g.x, g.y + g.w * .3, g.w * .9, 10, 'rgba(36,64,90,.15)'); c.save(); c.translate(g.x, g.y); brett(c, g.w, this.rot); if (!this.won && this.antwort == null) for (const d of [-1, 1]) box(c, d * g.w * .86 - 9, g.w * .06, 18, g.w * .24, 4, '#8fa3b5', 3); c.rotate(this.rot);
    if (q.zahl) { const r = g.w * .2; q.a.forEach((n, i) => this.sack(c, n, -g.w * .5 + (i - (q.a.length - 1) / 2) * r * 2, -g.w * .06 - r * .72, r)); q.b.forEach((n, i) => this.sack(c, n, g.w * .5 + (i - (q.b.length - 1) / 2) * r * 2, -g.w * .06 - r * .72, r)); } else { this.seite(c, q.a[0], -1, g); this.seite(c, q.b[0], 1, g); }
    c.restore(); this.paar(c, EULE); this.tray(c); if (this.won) { const a = sum(q.a), b = sum(q.b); if (this.level > 1) this.say(c, `${q.a.join(' + ')} ${a > b ? '>' : a < b ? '<' : '='} ${b}`); }
  }
}

/* ---------- Maschine der Eisinsel: eins mehr, eins weniger ---------- */
export class Maschine extends Wahl {
  constructor(done, task) { super('maschine', done, task); this.zeit = 0; }
  geo() { const f = this.feld(), n = this.q.m.length, w = Math.min(f.w / (n + 2.1), f.h * .5, 170); return { f, n, w, y: f.y + f.h * .5, x: i => f.cx + (i - (n + 1) / 2) * w * 1.08 }; }
  update(dt) { if (this.won) this.zeit += dt; }
  teller(c, n, x, y, r, frage) { oval(c, x, y + r * .8, r * .8, r * .14, 'rgba(36,64,90,.15)'); box(c, x - r * .76, y - r * .86, r * 1.52, r * 1.6, 14, frage ? '#ffe27a' : PAPER, 4); if (frage) return text(c, '?', x, y - r * .05, r); c.save(); c.translate(x, y - r * .26); if (n <= 10) { punkte(n).forEach(([a, b]) => dot(c, a * r * .56, b * r * .5, r * (n > 6 ? .09 : .13), '#ff9ad0', 2)); c.restore(); text(c, n, x, y + r * .48, r * .42); } else { c.restore(); text(c, n, x, y, r * .8); } }
  draw(c) {
    const g = this.geo(), q = this.q, { w, y } = g, W = this.won, rein = q.rein ?? q.raus - sum(q.m), raus = rein + sum(q.m); c.fillStyle = '#bfe2f5'; c.fillRect(0, 0, G.W, G.H); c.fillStyle = '#eef7fc'; c.fillRect(0, G.H * .62, G.W, G.H); box(c, g.x(0) - w * .6, y + w * .46, g.x(g.n + 1) - g.x(0) + w * 1.2, 20, 10, '#8fa3b5', 4);
    for (let i = 0; i < 9; i++) dot(c, lerp(g.x(0) - w * .5, g.x(g.n + 1) + w * .5, ((i / 9 + G.T * .04) % 1)), y + w * .46 + 10, 4, PAPER); this.teller(c, rein, g.x(0), y, w * .5, q.rein === null && !W);
    q.m.forEach((m, i) => { const x = g.x(i + 1), k = W ? Math.sin(G.T * 30) * 2 : 0; box(c, x - w * .46 + k, y - w * .62, w * .92, w * 1.08, 18, m > 0 ? '#7ed957' : '#ff8f70', 4); box(c, x - w * .14 + k, y - w * .9, w * .28, w * .3, 6, '#8fa3b5', 4); dot(c, x + k, y - w * .12, w * .33, PAPER, 4); text(c, (m > 0 ? '+' : '−') + Math.abs(m), x + k, y - w * .12, w * .34); for (const d of [-1, 1]) dot(c, x + d * w * .24 + k, y + w * .3, w * .06, '#ffd23f', 2.5); if (W) oval(c, x + Math.sin(G.T * 5) * 6, y - w * (1 + this.zeit * .3 % .4), w * .14, w * .1, 'rgba(255,255,255,.8)'); });
    this.teller(c, raus, g.x(g.n + 1), y, w * .5, q.raus === null && !W); this.paar(c, 'seal'); this.tray(c); if (W) this.say(c, `${rein} ${q.m.map(m => (m < 0 ? '− ' : '+ ') + Math.abs(m)).join(' ')} = ${raus}`);
  }
}

/* ---------- So sieht es auf der Insel aus ---------- */
const mini = (c, k, x, y, r) => { c.save(); c.translate(x, y); ding(c, k, r); c.restore(); };
export const ORTE_WALD = {
  sortier: { art: c => { for (const [x, k] of [[-48, 'apple'], [48, 'pear']]) { for (const d of [-16, 14]) spr(c, k, x + d, -50, .62); poly(c, '#d9a066', 4, [x - 42, -42], [x + 42, -42], [x + 34, 0], [x - 34, 0]); } }, zeichen: c => { mini(c, { k: 'kreis', f: 0 }, -22, -43, 14); mini(c, { k: 'dreieck', f: 1 }, 20, -42, 16); } },
  blick: { art: c => { oval(c, 0, -34, 100, 48, '#8a94a8'); oval(c, 0, -30, 72, 36, INK); oval(c, 0, -28, 67, 31, '#22345c'); [[-30, -34], [6, -20], [34, -38]].forEach(([x, y]) => wurm(c, x, y, 7)); }, zeichen: c => { oval(c, 0, -43, 24, 15, '#fff'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); dot(c, 0, -43, 9, INK); dot(c, 3, -46, 3, '#fff'); } },
  vogel: { art: c => { spr(c, 'tree2', 0, 0, 1.15); spr(c, 'bird', -26, -74, .7); spr(c, 'bird', 24, -60, .7, { flip: -1 }); }, zeichen: c => { spr(c, 'bird', -18, -43, .7); path(c, 5, INK, [14, -43], [32, -43]); path(c, 5, INK, [23, -52], [23, -34]); } },
  specht: { art: c => { poly(c, '#a0744b', 4, [-20, -120], [30, -120], [40, 0], [-32, 0]); dot(c, -2, -66, 11, '#5f3f26', 3); spr(c, 'bird', -46 + Math.max(0, Math.sin(G.T * 9)) * 8, -62, 1); }, zeichen: c => { for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-16, -43, 10 + i * 11, -.8, .8); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); } } },
  wippe: { art: c => { c.save(); c.translate(0, -34); brett(c, 88, .16); spr(c, 'apple', -60, -32, .7); spr(c, 'apple', 50, -12, .7); spr(c, 'apple', 74, -8, .7); c.restore(); }, zeichen: c => text(c, '<  =  >', 0, -43, 24) },
};
export const ORT_MASCHINE = { art: c => { box(c, -50, -84, 100, 84, 14, '#7ed957', 4); box(c, -12, -108, 24, 26, 5, '#8fa3b5', 4); dot(c, 0, -46, 26, PAPER, 4); text(c, '+1', 0, -46, 26); box(c, -96, -12, 46, 12, 5, '#8fa3b5', 3); box(c, 50, -12, 46, 12, 5, '#8fa3b5', 3); dot(c, -74, -24, 11, '#ff9ad0', 3); dot(c, 64, -24, 11, '#ff9ad0', 3); dot(c, 86, -24, 11, '#ff9ad0', 3); }, zeichen: c => text(c, '+1 −1', 0, -43, 26) };
/** Kleines Bild für die Seekarte. */
export const kartenbild = c => { spr(c, 'tree2', -104, 22, .85); spr(c, 'pine', -58, 8, .6); oval(c, 10, 34, 62, 30, '#8a94a8'); oval(c, 10, 38, 42, 21, '#22345c'); wurm(c, -6, 36, 6); wurm(c, 18, 44, 6); wurm(c, 30, 32, 6); petArt(c, EULE, 'smile', 98, 46, .62); };
