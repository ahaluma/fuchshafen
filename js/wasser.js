// Wasserinsel: Krüge füllen, Säcke wiegen und das Wasserwerk. Dazu ein Entdeckerort: mit zwei Krügen ohne Striche abmessen.
import { num } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, lerp, oval, path, poly, text } from './core.js';
import { MACH, UMFUELLEN, giess, giessWeg, save, sum } from './logic.js';
import { Task, meadow } from './task.js';
import { petArt } from './things.js';
import { frac } from './wasserwerk.js';
const FROSCH = 'frog', NASS = '#35b0c6';
/** Schild mit Text, Mitte bei x,y. */
const schild = (c, s, x, y, f, fill = PAPER) => { const w = s.length * f * .56 + f * .9; box(c, x - w / 2, y - f * .75, w, f * 1.5, f * .4, fill, 3); text(c, s, x, y, f); };
/** Glas mit Wasser: Fuß bei x,y, Breite w, Höhe h, voll von 0 bis 1. Ein Henkel macht daraus einen Krug. */
function glas(c, x, y, w, h, voll, henkel) {
  if (henkel) { c.beginPath(); c.ellipse(x + w / 2, y - h * .52, w * .2, h * .26, 0, -1.5, 1.5); c.lineWidth = w * .1; c.strokeStyle = INK; c.stroke(); c.lineWidth = w * .1 - 5; c.strokeStyle = '#e4f4fa'; c.stroke(); }
  box(c, x - w / 2, y - h, w, h, Math.min(w, h) * .12, 'rgba(235,248,253,.85)', 0); const H = (h - 6) * clamp(voll, 0, 1); if (H > 1) { box(c, x - w / 2 + 3, y - 3 - H, w - 6, H, Math.min(w * .1, H / 2), NASS, 0); oval(c, x, y - 3 - H, w / 2 - 4, Math.min(5, w * .05), '#7fd6e4'); } box(c, x - w / 2, y - h, w, h, Math.min(w, h) * .12, null, 4);
}
/** Gewicht mit Griff, Fuß bei x,y. */
const gewicht = (c, x, y, s, name) => { dot(c, x, y - s * .92, s * .17, '#8fa3b5', 3); poly(c, '#6b7f92', 3, [x - s * .38, y - s * .8], [x + s * .38, y - s * .8], [x + s * .52, y], [x - s * .52, y]); if (name) text(c, name, x, y - s * .37, Math.min(s * .36, s * 1.35 / name.length), '#fff'); };
const sack = (c, x, y, s, name) => { c.beginPath(); c.moveTo(x - s * .2, y - s); c.quadraticCurveTo(x - s * .75, y - s * .5, x - s * .55, y); c.lineTo(x + s * .55, y); c.quadraticCurveTo(x + s * .75, y - s * .5, x + s * .2, y - s); c.closePath(); c.fillStyle = '#dcb47c'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); path(c, 5, '#e8435a', [x - s * .2, y - s * .94], [x + s * .2, y - s * .94]); poly(c, '#dcb47c', 3, [x - s * .16, y - s * .98], [x - s * .28, y - s * 1.18], [x + s * .28, y - s * 1.18], [x + s * .16, y - s * .98]); if (name) { const f = Math.min(s * .36, s * 1.9 / name.length), w = name.length * f * .56 + 12; box(c, x - w / 2, y - s * .5 - f * .68, w, f * 1.36, 7, PAPER, 2.5); text(c, name, x, y - s * .5, f); } };

/** Stücke zusammenstellen, bis die Menge genau stimmt. Ist es zu viel, kommt das letzte zurück. Ein Tipp auf die Mitte nimmt eins weg. */
class Mess extends Task {
  constructor(kind, done, task) { super(kind, done, MACH[kind], task); this.a = []; this.v = 0; }
  name(v) { return this.q.namen[this.q.stuecke.indexOf(v)]; }
  tools() { return this.tiles(this.q.stuecke.map((v, i) => ({ id: 's' + i, act: () => this.dazu(v), draw: (c, w, h) => this.stueck(c, v, i, w, h) }))); }
  async dazu(v) {
    if (this.busy) return; this.a.push(v); sfx.count(this.a.length); const t = this.judge(this.a); this.mood = 'smile';
    if (t.ok) { this.busy = true; await this.wait(500); const [x, y] = this.mitte(); return this.win(x, y); }
    if (t.diff > 0) { this.busy = true; await this.wait(500); await this.fail(); this.a.pop(); }
  }
  weg() { if (!this.a.length) return; this.a.pop(); sfx.boing(); }
  update(dt) { this.v = lerp(this.v, sum(this.a) / this.q.n, 1 - Math.exp(-dt * 7)); }
  hint(solve) { const r = this.q.n - sum(this.a), s = this.q.stuecke; return this.tool('s' + (solve ? s.findIndex(v => v <= r) : Math.floor(G.T / 2) % s.length)); }
  /** Für den Durchspieltest: ein Stück, das noch nicht zum Ziel führt. */
  falsch() { const r = this.q.n - sum(this.a), s = this.q.stuecke, i = s.findIndex(v => v > r); return this.tool('s' + (i >= 0 ? i : Math.max(0, s.findIndex(v => v !== r)))); }
  fertig(c) { if (this.won) this.say(c, `${this.a.map(v => this.name(v)).join(' + ')} = ${this.q.schild.join(' + ')}`); }
}
/** Krug genau bis zum Strich füllen. */
export class Krug extends Mess {
  constructor(done, task) { super('krug', done, task); }
  geo() { const f = this.feld(), h = Math.min(f.h * .86, 330), w = Math.min(h * .78, f.w * .42); return { f, h, w, x: f.cx, y: f.y + f.h - 12, ziel: h * .74 }; }
  mitte() { const g = this.geo(); return [g.x, g.y - g.ziel]; }
  down(X, Y) { const g = this.geo(); if (!this.busy && Math.abs(X - g.x) < g.w * .7 && Y > g.y - g.h && Y < g.y + 10) this.weg(); }
  stueck(c, v, i, w, h) { const s = Math.min(w * .5, h * .58) * (1 - i * .16); glas(c, -w * .2, h * .32, s * .8, s, .86); const n = this.name(v), f = Math.min(h * .3, w * .78 / n.length, 24); text(c, n, w * .2, 0, f); }
  draw(c) {
    const g = this.geo(), { x, y, w, h, ziel } = g; meadow(c, G.H * .55); this.paar(c, FROSCH); oval(c, x, y, w * .8, 12, 'rgba(36,64,90,.15)'); glas(c, x, y, w, h, this.v * ziel / h, true);
    // Je Becher ein Strich, damit zu sehen ist, was schon drin ist
    let s = 0; if (!this.busy || this.won) for (const v of this.a.slice(0, -1)) { s += v; const Y = y - 3 - s / this.q.n * ziel; path(c, 2, 'rgba(255,255,255,.7)', [x - w * .44, Y], [x + w * .44, Y]); }
    const Y = y - 3 - ziel, rot = this.mood === 'sad', F = clamp(h * .11, 20, 34); c.setLineDash([12, 8]); path(c, 5, '#e8435a', [x - w * .5, Y], [x + w * .5, Y]); c.setLineDash([]); schild(c, this.q.schild[0], x - w * .5 - this.q.schild[0].length * F * .28 - F * .5, Y, F, rot ? '#ffd0c8' : '#ffe27a'); this.tray(c); this.fertig(c);
  }
}
/** Balkenwaage: Gewichte auflegen, bis beide Seiten gleich schwer sind. */
export class Waage extends Mess {
  constructor(done, task) { super('waage', done, task); this.kipp = -.17; }
  geo() { const f = this.feld(), b = Math.min(f.w * .32, 230, f.h * .62), s = Math.min(b * .52, f.h * .24); return { f, b, s, x: f.cx, y: f.y + f.h - 8, top: f.y + f.h - Math.min(f.h * .78, 300), hang: Math.min(f.h * .46, 180) }; }
  mitte() { const g = this.geo(); return [g.x, g.top]; }
  update(dt) { super.update(dt); const d = (sum(this.a) - this.q.n) / this.q.n; this.kipp = lerp(this.kipp, d ? clamp(d * .3, -.17, .17) + Math.sign(d) * .03 : 0, 1 - Math.exp(-dt * 5)); }
  down(X, Y) { const g = this.geo(); if (!this.busy && X > g.x + g.b * .4 && X < g.x + g.b * 1.6 && Y > g.top) this.weg(); }
  stueck(c, v, i, w, h) { gewicht(c, 0, h * .4, Math.min(w * .62, h * .78) * (1 - i * .1), this.name(v)); }
  draw(c) {
    const g = this.geo(), { x, y, top, b, hang, s } = g, t = this.kipp; meadow(c, G.H * .55); this.paar(c, FROSCH); oval(c, x, y, b * .5, 10, 'rgba(36,64,90,.15)'); box(c, x - b * .3, y - 16, b * .6, 16, 6, '#a5673f', 4); box(c, x - 7, top, 14, y - top - 14, 5, '#c98f5e', 4);
    for (const d of [-1, 1]) { const X = x + d * Math.cos(t) * b, Y = top + d * Math.sin(t) * b, P = Y + hang; path(c, 3, INK, [X - b * .48, P], [X, Y], [X + b * .48, P]); if (d < 0) { const n = this.q.schild, k = n.length > 1 ? .82 : 1.15; n.forEach((m, i) => sack(c, X + (i - (n.length - 1) / 2) * s * 1.05, P, s * k, m)); } else this.a.forEach((v, i) => { const r = Math.floor(i / 3), m = Math.min(3, this.a.length - r * 3), q = s * .62; gewicht(c, X + (i % 3 - (m - 1) / 2) * q * 1.08, P - r * q * 1.06, q, this.name(v)); }); poly(c, d < 0 ? '#ffd23f' : '#5aa9ff', 4, [X - b * .56, P], [X + b * .56, P], [X + b * .4, P + 14], [X - b * .4, P + 14]); }
    path(c, 14, INK, [x - Math.cos(t) * b, top - Math.sin(t) * b], [x + Math.cos(t) * b, top + Math.sin(t) * b]); path(c, 7, '#ffd23f', [x - Math.cos(t) * b, top - Math.sin(t) * b], [x + Math.cos(t) * b, top + Math.sin(t) * b]); dot(c, x, top, 11, this.won ? '#7ed957' : '#e8435a', 4); this.tray(c); this.fertig(c);
  }
}
/* ---------- Entdeckerort: umfüllen ---------- */
/** Zwei Krüge ohne Striche: füllen, ausleeren, umgießen, bis in einem genau z Liter sind. */
export class Umfuell extends Task {
  constructor(done) { const F = G.P.found.umfuellen; super('umfuell', done, null, UMFUELLEN[F.i]); this.F = F; this.s = [0, 0]; this.v = [0, 0]; }
  sideW() { return 0; }
  get trayH() { return G.bottom; }
  geo() { const f = this.feld(), u = Math.min((f.h - 104) / this.q.a, 52), w = Math.min(f.w * .2, 130), cx = f.x + f.w * .44, d = Math.min(f.w * .25, 175); return { f, u, w, y: f.y + f.h - 50, r: 25, x: [cx - d, cx + d], cx }; }
  tools() {
    const g = this.geo(), { r, y, u } = g, um = [this.q.a, this.q.b], kn = (id, x, Y, d, fill = '#fff') => ({ id, x, y: Y, r, act: () => this.tu(id), draw: c => { dot(c, 0, 0, r, fill, 4); d(c); } }), pfeil = d => c => { path(c, 6, INK, [-12 * d, 0], [10 * d, 0]); path(c, 6, INK, [2 * d, -9], [11 * d, 0], [2 * d, 9]); };
    return [...[0, 1].flatMap(i => [kn('f' + 'ab'[i], g.x[i], y - um[i] * u - 34, c => { oval(c, 0, 4, 9, 10, NASS); poly(c, NASS, 0, [-8, 1], [0, -16], [8, 1]); }, '#e4f7fb'), kn('e' + 'ab'[i], g.x[i], y + 27, c => { path(c, 6, INK, [0, -12], [0, 10]); path(c, 6, INK, [-9, 2], [0, 11], [9, 2]); })]), kn('ab', g.cx, y - 2.1 * u - 30, pfeil(1), '#ffe27a'), kn('ba', g.cx, y - 2.1 * u + 30, pfeil(-1), '#ffe27a')];
  }
  async tu(z) {
    if (this.busy) return; const n = giess(this.q, this.s, z); if (n.join() === this.s.join()) return sfx.no(); this.s = n; sfx.rod(.5); if (!n.includes(this.q.z)) return;
    this.busy = true; await this.wait(700); const g = this.geo(), last = this.F.i === UMFUELLEN.length - 1, gold = last && !this.F.done; this.won = G.T; this.mood = 'joy'; G.P.first.umfuell = 1; sfx.win(); burst(g.x[n.indexOf(this.q.z)], g.y - this.q.z * g.u, 36, { v: 400 }); this.F.i = last ? 0 : this.F.i + 1; if (gold) this.F.done = true; save(); await this.wait(2400); this.done(gold ? 'gold' : null);
  }
  update(dt) { this.v = this.v.map((v, i) => lerp(v, this.s[i], 1 - Math.exp(-dt * 7))); }
  hint(solve) { return this.tool(solve ? giessWeg(this.q, this.s)[0] : ['fa', 'ab', 'eb'][Math.floor(G.T / 2) % 3]); }
  draw(c) {
    const g = this.geo(), { u, w, y, f } = g, um = [this.q.a, this.q.b]; meadow(c, G.H * .5); this.paar(c, FROSCH);
    um.forEach((n, i) => { glas(c, g.x[i], y, w, n * u, this.v[i] / n); schild(c, `${n} l`, g.x[i] + (i ? 1 : -1) * (w / 2 + 26), y - n * u + 18, 21); const s = this.s[i]; if (s) num(c, String(s), g.x[i], y - 3 - s * u / 2, Math.min(u * .9, 34), '#fff'); });
    const X = f.x + f.w * .91, W = Math.min(f.w * .16, 104); box(c, X - W / 2, f.y + 4, W, W * 1.15, 14, this.won ? '#d5f5c0' : '#ffe27a', 4); text(c, `${this.q.z} l`, X, f.y + 4 + W * .35, W * .36); text(c, this.won ? '✓' : '?', X, f.y + 4 + W * .82, W * .4); UMFUELLEN.forEach((_, i) => dot(c, X + (i - 1) * 24, f.y + W * 1.15 + 22, 8, this.F.done || i < UMFUELLEN.indexOf(this.q) + (this.won ? 1 : 0) ? '#ffd23f' : PAPER, 2.5));
  }
}
/* ---------- So sieht es auf der Insel aus ---------- */
export const ORTE_WASSER = {
  bruch: { art: c => { oval(c, 0, -4, 96, 20, NASS); box(c, -74, -60, 148, 34, 14, '#e4f4fa', 4); box(c, -70, -56, 88, 26, 10, NASS, 0); for (const x of [-37, 0, 37]) path(c, 3, INK, [x, -58], [x, -29]); path(c, 9, INK, [74, -43], [88, -43], [88, -12]); path(c, 4, '#8fa3b5', [74, -43], [88, -43], [88, -12]); }, zeichen: c => frac(c, 3, 4, 0, -43, 22) },
  krug: { art: c => { glas(c, -28, 0, 84, 108, .55 + Math.sin(G.T) * .1, true); glas(c, 62, 0, 34, 44, .8); }, zeichen: c => text(c, '½ l', 0, -42, 30) },
  waage: { art: c => { const t = Math.sin(G.T) * .09; box(c, -30, -10, 60, 12, 4, '#a5673f', 3); box(c, -5, -104, 10, 96, 3, '#c98f5e', 3); for (const d of [-1, 1]) { const Y = -104 + d * Math.sin(t) * 66; path(c, 2.5, INK, [d * 66 - 24, Y + 62], [d * 66, Y], [d * 66 + 24, Y + 62]); if (d < 0) sack(c, -66, Y + 62, 36); else { gewicht(c, 54, Y + 62, 26); gewicht(c, 80, Y + 62, 26); } box(c, d * 66 - 30, Y + 60, 60, 9, 4, '#ffd23f', 3); } path(c, 9, INK, [-66, -104 - Math.sin(t) * 66], [66, -104 + Math.sin(t) * 66]); }, zeichen: c => text(c, 'kg', 0, -42, 32) },
  umfuellen: { zeichen: c => { glas(c, -24, -66, 20, 34, .6); glas(c, 24, -66, 20, 22, .9); path(c, 4, INK, [-8, -82], [8, -82]); path(c, 4, INK, [3, -88], [9, -82], [3, -76]); } },
};
/** Kleines Bild für die Seekarte. */
export const kartenbild = c => { c.save(); c.translate(-30, 36); c.scale(.85, .85); ORTE_WASSER.krug.art(c); c.restore(); oval(c, 70, 50, 54, 14, NASS); petArt(c, FROSCH, 'smile', 72, 48, .62); };
