// Spiegelinsel: Mosaike spiegeln, Muster fortsetzen, Formen fangen. Dazu ein Entdeckerort: Spiegelachsen durch Falten finden.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, look, okBtn, oval, path, poly, sky, text } from './core.js';
import { ACHSEN, MACH, achse, passt, save } from './logic.js';
import { Task } from './task.js';
const KROETE = 'turtle', STEIN = ['#ffffff', '#ff6b9a', '#3f9bea', '#ffc933'], BUNT = ['#ff6b5e', '#3f9bea', '#ffc933', '#7ed957', '#a06be0', '#ff9a4d'];
const wiese = (c, y) => { sky(c, '#a9c8f5', '#f0e6fb', y); for (const [x, r] of [[.15, .32], [.6, .42], [.97, .3]]) oval(c, G.W * x, y, G.W * r, y * .24, '#cbb8ea'); c.fillStyle = '#dccdf2'; c.fillRect(0, y, G.W, G.H); };
/** Schmetterling, Mitte x,y, Flügelweite etwa 2·s, auf: 0 bis 1 Flügelschlag. */
export const falter = (c, x, y, s, t = 0) => { c.save(); c.translate(x, y); const k = 1 - Math.abs(Math.sin(t)) * .55; for (const d of [-1, 1]) { c.save(); c.scale(d * k, 1); oval(c, s * .48, -s * .28, s * .46, s * .38, '#ff8fc0', 4); oval(c, s * .38, s * .34, s * .34, s * .3, '#8fb7ff', 4); dot(c, s * .5, -s * .3, s * .15, '#ffe27a'); dot(c, s * .38, s * .34, s * .1, '#fff'); c.restore(); } box(c, -s * .07, -s * .5, s * .14, s * 1.05, s * .07, INK); path(c, 3.5, INK, [0, -s * .45], [-s * .2, -s * .78]); path(c, 3.5, INK, [0, -s * .45], [s * .2, -s * .78]); c.restore(); };
/** Form mit Umkreis r um 0,0. */
const ECKEN = { dreieck: [[0, -1], [.87, .5], [-.87, .5]], rdreieck: [[-.7, -.85], [.8, .65], [-.7, .65]], quadrat: [[-.75, -.75], [.75, -.75], [.75, .75], [-.75, .75]], rechteck: [[-1, -.55], [1, -.55], [1, .55], [-1, .55]], raute: [[0, -1], [.62, 0], [0, 1], [-.62, 0]], trapez: [[-.5, -.55], [.5, -.55], [1, .55], [-1, .55]], ...Object.fromEntries([['fuenfeck', 5], ['sechseck', 6]].map(([k, n]) => [k, Array.from({ length: n }, (_, i) => [Math.sin(i * 2 * Math.PI / n), -Math.cos(i * 2 * Math.PI / n)])])) };
export const form = (c, k, r, col, lw = 4) => k === 'kreis' ? dot(c, 0, 0, r * .85, col, lw) : poly(c, col, lw, ...ECKEN[k].map(([x, y]) => [x * r, y * r]));

/* ---------- Mosaik spiegeln ---------- */
export class Spiegel extends Task {
  constructor(done, task) { super('spiegel', done, MACH.spiegel, task); this.a = this.q.g.map(r => [...r]); this.falsch = false; }
  sideW() { return 116; }
  tools() { const p = this.panel(), r = Math.min(46, p.h * .3); return [okBtn(p.cx, p.y + p.h / 2, r, () => this.check())]; }
  geo() { const f = this.feld(), q = this.q, s = Math.min((f.w - 20) / q.w, (f.h - 20) / q.h, 84); return { s, x: f.cx - s * q.w / 2, y: f.cy - s * q.h / 2 }; }
  /** Ein Tipp färbt den Stein, jeder weitere nimmt die nächste Farbe, am Ende ist er wieder leer. */
  down(X, Y) { if (this.busy) return; const g = this.geo(), q = this.q, x = Math.floor((X - g.x) / g.s), y = Math.floor((Y - g.y) / g.s); if (x < 0 || y < 0 || x >= q.w || y >= q.h) return; if (q.fest[y][x]) { sfx.no(); return; } this.a[y][x] = (this.a[y][x] + 1) % (q.farben + 1); this.a[y][x] ? sfx.count(this.a[y][x]) : sfx.boing(); }
  async check() { if (this.busy) return; if (this.judge(this.a).ok) { const f = this.feld(); return this.win(f.cx, f.cy); } this.falsch = true; await this.fail(); this.falsch = false; }
  soll(x, y) { const q = this.q; return q.g[q.hoch && y >= q.h / 2 ? q.h - 1 - y : y][q.quer && x >= q.w / 2 ? q.w - 1 - x : x]; }
  hint(solve) { const g = this.geo(), q = this.q; for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (!q.fest[y][x] && (solve ? this.a[y][x] !== this.soll(x, y) : true)) return { x: g.x + (x + .5) * g.s, y: g.y + (y + .5) * g.s }; return this.tool('ok'); }
  draw(c) {
    const q = this.q, { s, x: X, y: Y } = this.geo(); wiese(c, G.H * .34); this.paar(c, KROETE); box(c, X - 9, Y - 9, s * q.w + 18, s * q.h + 18, 16, '#8a6fc0', 4);
    for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const v = this.a[y][x], bad = this.falsch && v !== this.soll(x, y), d = bad ? Math.sin(G.T * 40) * 4 : 0; box(c, X + x * s + 3 + d, Y + y * s + 3 - this.hop(x + y) * .3, s - 6, s - 6, s * .16, v ? STEIN[v] : q.fest[y][x] ? '#cfc2e6' : '#f8f4ff', v ? 3 : 2, v ? INK : '#a592cc'); if (v) { c.fillStyle = 'rgba(255,255,255,.45)'; oval(c, X + x * s + s * .34 + d, Y + y * s + s * .28, s * .13, s * .07, 'rgba(255,255,255,.55)'); } }
    const linie = (...p) => { path(c, 13, INK, ...p); path(c, 7, '#bff0ff', ...p); }; if (q.quer) linie([X + s * q.w / 2, Y - 16], [X + s * q.w / 2, Y + s * q.h + 16]); if (q.hoch) linie([X - 16, Y + s * q.h / 2], [X + s * q.w + 16, Y + s * q.h / 2]);
    if (this.won) { const t = G.T - this.won; falter(c, X + s * q.w / 2 + Math.sin(t * 3) * 60, Y + s * q.h * .5 - t * 50, 44, G.T * 9); } this.tray(c);
  }
}

/* ---------- Muster und Folgen ---------- */
const PERLE = [['kreis', '#ff6b9a'], ['quadrat', '#3f9bea'], ['dreieck', '#ffc933'], ['sechseck', '#7ed957']];
export class Muster extends Task {
  constructor(done, task) { super('muster', done, MACH.muster, task); this.a = [...this.q.seq]; this.bad = []; }
  get luecke() { return this.a.indexOf(null); }
  bild(c, v, r) { if (this.q.zahl) text(c, v, 0, 0, r * (String(v).length > 2 ? .95 : 1.2)); else form(c, PERLE[v][0], r, PERLE[v][1], Math.max(2.5, r * .12)); }
  tools() { return this.tiles(this.q.wahl.map(v => ({ id: 'w' + v, act: () => this.setze(v), draw: (c, w, h) => this.bild(c, v, Math.min(w, h) * .34) }))); }
  /** Ist die letzte Lücke voll, wird sofort geprüft. Was nicht passt, fällt wieder heraus. */
  async setze(v) {
    if (this.busy) return; this.a[this.luecke] = v; sfx.count(this.a.filter(x => x !== null).length); if (this.luecke >= 0) return; if (this.judge(this.a).ok) { const f = this.feld(); return this.win(f.cx, f.cy); }
    this.bad = this.a.map((x, i) => this.q.seq[i] === null && x !== this.soll(i)); await this.fail(); this.a = this.a.map((x, i) => this.bad[i] ? null : x); this.bad = []; }
  soll(i) { const q = this.q; if (q.p) return this.q.seq.find((v, j) => v !== null && j % q.p === i % q.p); let v = q.seq[0]; for (let j = 1; j <= i; j++) v = v * q.m + q.d[(j - 1) % q.d.length] + (q.inc || 0) * (j - 1); return v; }
  hint(solve) { return this.tool('w' + (solve ? this.soll(this.luecke) : this.q.wahl[Math.floor(G.T / 2) % this.q.wahl.length])); }
  draw(c) {
    const f = this.feld(), n = this.a.length, s = Math.min(f.w / n, 84), y0 = f.y + f.h * .46; wiese(c, G.H * .34); this.paar(c, KROETE); const at = i => [f.cx + (i - (n - 1) / 2) * s, y0 + Math.sin(i / (n - 1) * Math.PI) * f.h * .16]; path(c, 6, '#8a6fc0', [at(0)[0] - s, y0 - 14], ...this.a.map((_, i) => at(i)), [at(n - 1)[0] + s, y0 - 14]);
    this.a.forEach((v, i) => { const [x, y] = at(i), gap = this.q.seq[i] === null, on = i === this.luecke, r = s * .46; c.save(); c.translate(x + (this.bad[i] ? Math.sin(G.T * 40) * 4 : 0), y - this.hop(i) + (this.bad[i] ? 10 : 0)); dot(c, 0, 0, r, on ? '#ffe27a' : gap ? '#f1e9ff' : PAPER, on ? 4 : 2.5); if (v !== null) this.bild(c, v, r * (this.q.zahl ? .82 : .62)); else if (on) text(c, '?', 0, 0, r); c.restore(); }); this.tray(c);
  }
}

/* ---------- Formen fangen ---------- */
export class Form extends Task {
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
export const ORTE_SPIEGEL = {
  spiegel: { art: c => { falter(c, 0, -62, 66, G.T * 1.4); }, zeichen: c => { box(c, -28, -52, 18, 18, 4, '#ff6b9a', 2.5); box(c, 10, -52, 18, 18, 4, '#ff6b9a', 2.5); path(c, 4, '#3f9bea', [0, -62], [0, -24]); } },
  muster: { art: c => { path(c, 5, '#8a6fc0', [-84, -70], [0, -40], [84, -70]); box(c, -90, -84, 9, 84, 3, '#a0744b', 2.5); box(c, 81, -84, 9, 84, 3, '#a0744b', 2.5); [-56, -19, 19, 56].forEach((x, i) => { c.save(); c.translate(x, -44 - Math.abs(x) * .2); form(c, PERLE[i % 2][0], 17, PERLE[i % 2][1], 3); c.restore(); }); }, zeichen: c => { [0, 1, 0].forEach((k, i) => { c.save(); c.translate(-28 + i * 19, -43); form(c, PERLE[k][0], 9, PERLE[k][1], 2); c.restore(); }); text(c, '?', 30, -43, 24); } },
  form: { art: c => { box(c, -76, -24, 152, 26, 8, '#c49a6c', 4); [['quadrat', -48, '#3f9bea'], ['kreis', 0, '#ff6b5e'], ['dreieck', 48, '#7ed957']].forEach(([k, x, col]) => { c.save(); c.translate(x, -46); form(c, k, 25, col); c.restore(); }); }, zeichen: c => { c.save(); c.translate(-17, -42); form(c, 'dreieck', 14, '#7ed957', 2.5); c.translate(34, 0); form(c, 'quadrat', 14, '#3f9bea', 2.5); c.restore(); } },
  achsen: { zeichen: c => { c.save(); c.translate(-10, -79); form(c, 'quadrat', 21, '#ff9ac4', 2.5); path(c, 3, INK, [-22, -22], [22, 22]); c.restore(); text(c, '?', 28, -78, 28); } },
};
