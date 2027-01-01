// Spiegelinsel: Ecken suchen. Schmetterling, Muster und das Loch im Weg stehen in falter.js und steine.js. Dazu ein Entdeckerort: Spiegelachsen durch Falten finden.
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, dot, neu, oval, path, poly, sky, text } from './core.js';
import { ACHSEN, MACH, achse, passt, save } from './logic.js';
import { Shapes, lupe } from './steine.js';
import { Task } from './task.js';
const KROETE = 'turtle', BUNT = ['#ff6b5e', '#3f9bea', '#ffc933', '#7ed957', '#a06be0', '#ff9a4d'];
const wiese = (c, y) => { sky(c, '#a9c8f5', '#f0e6fb', y); for (const [x, r] of [[.15, .32], [.6, .42], [.97, .3]]) oval(c, G.W * x, y, G.W * r, y * .24, '#cbb8ea'); c.fillStyle = '#dccdf2'; c.fillRect(0, y, G.W, G.H); };
/** Schmetterling wie in der Aufgabe, mit gespiegelten Kacheln. Mitte x,y, Flügelweite etwa 2·s, t: Flügelschlag. */
export const falter = (c, x, y, s, t = 0) => {
  c.save(); c.translate(x, y); const k = 1 - Math.abs(Math.sin(t)) * .35, q = s * .32;
  for (const d of [-1, 1]) { c.save(); c.scale(d * k, 1); c.beginPath(); c.moveTo(0, -s * .45); c.bezierCurveTo(s * .4, -s * .9, s * 1.1, -s * .8, s, -s * .1); c.bezierCurveTo(s * 1.15, s * .25, s, s * .85, 0, s * .48); c.closePath(); c.fillStyle = '#cdb9f2'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#6b4fb0'; c.stroke(); [['#ff6b5e', .14, -.38], ['#3f8efc', .52, -.38], ['#ffd23f', .14, 0], ['#ff6b5e', .52, 0]].forEach(([f, a, b]) => box(c, a * s, b * s, q, q, q * .25, f, 2.5)); c.restore(); }
  box(c, -s * .07, -s * .5, s * .14, s * 1.05, s * .07, '#6b4a8f', 2.5); dot(c, 0, -s * .52, s * .12, '#6b4a8f', 2.5); path(c, 3, INK, [-s * .04, -s * .62], [-s * .2, -s * .82]); path(c, 3, INK, [s * .04, -s * .62], [s * .2, -s * .82]); c.restore();
};
/** Form mit Umkreis r um 0,0. */
const ECKEN = { dreieck: [[0, -1], [.87, .5], [-.87, .5]], rdreieck: [[-.7, -.85], [.8, .65], [-.7, .65]], quadrat: [[-.75, -.75], [.75, -.75], [.75, .75], [-.75, .75]], rechteck: [[-1, -.55], [1, -.55], [1, .55], [-1, .55]], raute: [[0, -1], [.62, 0], [0, 1], [-.62, 0]], trapez: [[-.5, -.55], [.5, -.55], [1, .55], [-1, .55]], ...Object.fromEntries([['fuenfeck', 5], ['sechseck', 6]].map(([k, n]) => [k, Array.from({ length: n }, (_, i) => [Math.sin(i * 2 * Math.PI / n), -Math.cos(i * 2 * Math.PI / n)])])) };
export const form = (c, k, r, col, lw = 4) => k === 'kreis' ? dot(c, 0, 0, r * .85, col, lw) : poly(c, col, lw, ...ECKEN[k].map(([x, y]) => [x * r, y * r]));

/* ---------- Formen fangen ---------- */
class Ecken extends Task {
  constructor(done, task) { super('form', done, MACH.form, task); this.a = []; this.bad = null; }
  sideW() { return 0; }
  get trayH() { return G.bottom; }
  tools() { return []; }
  platz(i) { const f = this.feld(), n = this.q.list.length, kw = Math.min(150, f.w * .24), w = f.w - kw - 16, rows = w / f.h > 2.3 && n < 9 ? 2 : n < 6 && w > f.h ? 2 : n > 7 ? w > f.h * 1.3 ? 2 : 3 : 2, cols = Math.ceil(n / rows), row = Math.floor(i / cols), m = Math.min(cols, n - row * cols), cw = w / cols, ch = f.h / rows; return { x: f.x + kw + 16 + cw * (i % cols + .5 + (cols - m) / 2), y: f.y + ch * (row + .5) + Math.sin(G.T * 1.5 + i * 2) * 4, r: Math.min(cw * .5, ch * .44), kw, f }; }
  down(X, Y) {
    if (this.busy) return; const i = this.q.list.findIndex((_, i) => { const p = this.platz(i); return Math.hypot(X - p.x, Y - p.y) < Math.max(28, p.r * 1.1); }); if (i < 0 || this.a.includes(i)) return; const p = this.platz(i);
    if (!passt(this.q.want, this.q.list[i].k)) { this.bad = { i, t: .8 }; this.miss(); this.wait(900).then(() => { this.mood = 'smile'; }); return; } this.a.push(i); sfx.count(this.a.length); burst(p.x, p.y, 8); if (this.judge(this.a).ok) this.win(G.W / 2, G.H * .4);
  }
  update(dt) { if (this.bad && (this.bad.t -= dt) < 0) this.bad = null; }
  hint(solve) { const q = this.q, i = solve ? q.list.findIndex((f, i) => passt(q.want, f.k) && !this.a.includes(i)) : Math.floor(G.T / 2) % q.list.length, p = this.platz(i); return { x: p.x, y: p.y }; }
  draw(c) {
    const q = this.q, { f, kw } = this.platz(0); wiese(c, G.H * .34); this.paar(c, KROETE); box(c, f.x, f.y, kw, f.h, 20, PAPER, 4); const r = Math.min(kw * .34, f.h * .2), cx = f.x + kw / 2, cy = f.y + f.h * .36; c.save(); c.translate(cx, cy);
    if (q.want.k) form(c, q.want.k, r, '#b9a2e6', 5); else if (q.want.recht) { path(c, 8, INK, [-r * .7, -r], [-r * .7, r * .7], [r, r * .7]); path(c, 5, '#ff6b5e', [-r * .7, 0], [0, 0], [0, r * .7]); dot(c, -r * .35, r * .35, 5, '#ff6b5e'); } else { text(c, q.want.ecken, 0, 0, r * 1.15); for (let i = 0; i < q.want.ecken; i++) { const a = i * 2 * Math.PI / q.want.ecken + (q.want.ecken === 4 ? Math.PI / 4 : 0); dot(c, Math.sin(a) * r * 1.15, -Math.cos(a) * r * 1.15, 8, '#ff6b5e', 2.5); } } c.restore();
    const n = q.sol.length, d = Math.min(26, (kw - 16) / n); for (let i = 0; i < n; i++) { dot(c, cx + (i - (n - 1) / 2) * d, f.y + f.h * .78, d * .36, i < this.a.length ? '#7ed957' : '#e6dcf5', 2.5); }
    q.list.forEach((o, i) => { const p = this.platz(i), got = this.a.includes(i), b = this.bad?.i === i; c.save(); c.translate(p.x + (b ? Math.sin(G.T * 40) * 6 : 0), p.y - (got ? this.hop(i) : 0)); if (got) dot(c, 0, 0, p.r * 1.12, 'rgba(126,217,87,.5)'); c.save(); c.rotate(o.rot * Math.PI / 180); form(c, o.k, p.r * o.s, BUNT[o.c], 4); c.restore();
      if ((got || b) && !q.want.k && o.k !== 'kreis') { c.save(); c.rotate(o.rot * Math.PI / 180); for (const [x, y] of ECKEN[o.k]) dot(c, x * p.r * o.s, y * p.r * o.s, 5, '#fff', 2.5); c.restore(); } c.restore(); });
  }
}

/** Formen: den passenden Stein ins Loch legen wie in Fuchsinseln, später auch Ecken und rechte Winkel suchen. */
export function Form(done, q = neu('form')) { return new (q.list ? Ecken : Shapes)(done, q); }

/* ---------- Entdeckerort: falten und Spiegelachsen finden ---------- */
export class Achsen extends Task {
  constructor(done) { const F = G.P.found.achsen; super('achsen', done, null, ACHSEN[F.i % ACHSEN.length]); this.F = F; this.n = this.q.w.filter(w => achse(this.q.p, w)).length; if (F.list.length >= this.n) F.list = []; this.falt = null; }
  sideW() { return 0; }
  get trayH() { return G.bottom; }
  tools() { return []; }
  geo() { const f = this.feld(), R = f.h / 2 - 24; return { f, x: f.cx - 20, y: f.cy, R, r: R * .68 }; }
  griff(j, k = 1) { const g = this.geo(), a = this.q.w[j] * Math.PI / 180; return [g.x + Math.cos(a) * g.R * k, g.y - Math.sin(a) * g.R * k]; }
  async down(X, Y) {
    if (this.busy) return; let j = -1, best = 44; this.q.w.forEach((_, i) => { for (const k of [1, -1]) { const [x, y] = this.griff(i, k), d = Math.hypot(X - x, Y - y); if (d < best) { best = d; j = i; } } }); if (j < 0 || this.F.list.includes(j)) return;
    this.busy = true; this.falt = { j, t: 0 }; sfx.hop(); await this.wait(900); const ok = achse(this.q.p, -this.q.w[j]); if (ok) { this.F.list.push(j); save(); sfx.gift(); const g = this.geo(); burst(g.x, g.y, 20); } else sfx.boing(); G.P.first.achsen = 1; await this.wait(ok ? 500 : 900); this.falt = null;
    if (this.F.list.length < this.n) { this.busy = false; this.idle = 0; return; } this.won = G.T; this.mood = 'joy'; sfx.win(); burst(G.W / 2, G.H * .4, 40, { v: 420 }); await this.wait(2400); const F = this.F, last = F.i === ACHSEN.length - 1, gold = last && !F.done; if (!last) { F.i++; F.list = []; } if (gold) F.done = true; save(); this.done(gold ? 'gold' : null);
  }
  update(dt) { if (this.falt) this.falt.t = Math.min(1, this.falt.t + dt * 1.3); }
  hint(solve) { const w = this.q.w, j = solve ? w.findIndex((a, i) => achse(this.q.p, -a) && !this.F.list.includes(i)) : Math.floor(G.T / 2) % w.length, [x, y] = this.griff(Math.max(0, j)); return { x, y }; }
  draw(c) {
    const g = this.geo(), q = this.q; wiese(c, G.H * .34); this.paar(c, KROETE); dot(c, g.x, g.y, g.R + 20, 'rgba(255,255,255,.55)'); const eck = k => q.p.map(([x, y]) => [x * g.r * k, y * g.r * k]);
    q.w.forEach((_, j) => { const got = this.F.list.includes(j), on = this.falt?.j === j, a = this.griff(j), b = this.griff(j, -1); path(c, got ? 6 : 2.5, got ? '#f0b400' : on ? INK : 'rgba(110,85,165,.35)', a, b); });
    c.save(); c.translate(g.x, g.y); if (!this.falt) poly(c, '#ff9ac4', 4, ...eck(1)); else { const a = -q.w[this.falt.j] * Math.PI / 180, L = g.R * 2, halb = (oben, k, col) => { c.save(); c.rotate(a); c.scale(1, k); c.beginPath(); c.rect(-L, oben ? -L : 0, L * 2, L); c.clip(); c.rotate(-a); poly(c, col, 4, ...eck(1)); c.restore(); }; halb(false, 1, '#ff9ac4'); const k = Math.cos(this.falt.t * Math.PI); halb(true, Math.abs(k) < .02 ? .02 : k, k < 0 ? 'rgba(255,214,110,.85)' : '#ff9ac4'); } c.restore();
    for (const j of this.F.list) path(c, 6, '#f0b400', this.griff(j), this.griff(j, -1)); q.w.forEach((_, j) => { const got = this.F.list.includes(j); for (const k of [1, -1]) { const [x, y] = this.griff(j, k); dot(c, x, y, 13, got ? '#ffc933' : '#fff', 3.5); } });
    for (let i = 0; i < this.n; i++) dot(c, g.f.x + g.f.w - 22, g.f.cy + (i - (this.n - 1) / 2) * 44, 15, i < this.F.list.length ? '#ffc933' : 'rgba(255,255,255,.7)', 3);
  }
}

/* ---------- So sieht es auf der Insel aus ---------- */
const perle = (c, k, r) => form(c, k ? 'quadrat' : 'kreis', r, k ? '#3f8efc' : '#ff6b5e', 2.5);
export const ORTE_SPIEGEL = {
  spiegel: { art: c => { falter(c, 0, -62, 66, G.T * 1.4); }, zeichen: c => { box(c, -28, -52, 18, 18, 4, '#ff6b9a', 2.5); box(c, 10, -52, 18, 18, 4, '#ff6b9a', 2.5); path(c, 4, '#3f9bea', [0, -62], [0, -24]); } },
  muster: { art: c => { box(c, -92, -18, 184, 20, 10, '#35b0c6', 3); [0, 1, 0, 1].forEach((k, i) => { const x = -66 + i * 44; box(c, x - 19, -50, 38, 46, 8, '#c3d0e4', 3); oval(c, x, -48, 16, 4, '#58b368'); c.save(); c.translate(x, -27); perle(c, k, 12); c.restore(); }); }, zeichen: c => { [0, 1, 0].forEach((k, i) => { c.save(); c.translate(-28 + i * 19, -43); perle(c, k, 9); c.restore(); }); text(c, '?', 30, -43, 24); } },
  fehler: { art: c => { box(c, -92, -18, 184, 20, 10, '#35b0c6', 3); [0, 1, 1, 1].forEach((k, i) => { const x = -66 + i * 44, w = i === 2 ? Math.sin(G.T * 9) * 2.5 : 0; box(c, x - 19 + w, -50, 38, 46, 8, '#c3d0e4', 3); oval(c, x + w, -48, 16, 4, '#58b368'); c.save(); c.translate(x + w, -27); perle(c, k, 12); c.restore(); }); }, zeichen: c => { lupe(c, -18, -46, .9); path(c, 6, '#e8435a', [12, -53], [30, -35]); path(c, 6, '#e8435a', [30, -53], [12, -35]); } },
  form: { art: c => { box(c, -92, -50, 184, 52, 8, '#fff1d6', 3.5); for (const x of [-56, 56]) path(c, 2.5, 'rgba(120,80,50,.35)', [x, -48], [x, 0]); c.save(); c.translate(0, -24); form(c, 'quadrat', 24, '#7d5238', 3.5); c.restore(); c.save(); c.translate(-50, -78); c.rotate(.15); form(c, 'dreieck', 23, '#8edb6a', 3.5); c.restore(); c.save(); c.translate(48, -78); c.rotate(-.12); form(c, 'quadrat', 24, '#ff8f6b', 3.5); c.restore(); }, zeichen: c => { c.save(); c.translate(-17, -42); form(c, 'dreieck', 14, '#8edb6a', 2.5); c.translate(34, 0); form(c, 'quadrat', 14, '#ff8f6b', 2.5); c.restore(); } },
  achsen: { zeichen: c => { c.save(); c.translate(-10, -79); form(c, 'quadrat', 21, '#ff9ac4', 2.5); path(c, 3, INK, [-22, -22], [22, 22]); c.restore(); text(c, '?', 28, -78, 28); } },
};
