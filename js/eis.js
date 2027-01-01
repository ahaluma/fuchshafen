// Eisinsel: Weg zum Eisladen, Zahlen auf Eisschollen, Eisbecher nach Karte. Dazu ein Entdeckerort für Größere.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, lerp, look, okBtn, oval, path, poly, sky, text, waves } from './core.js';
import { DIR, MACH, alleBecher, becherKey, becherZahl, kurz, lauf, save } from './logic.js';
import { Task } from './task.js';
export const SORTE = ['#ff9ad0', '#8a5a3c', '#fff0b0', '#8fe0a8'];
const SEAL = 'seal';
/** Eine Kugel Eis, Mitte bei x,y. */
export const kugel = (c, x, y, r, i) => { dot(c, x, y, r, SORTE[i], Math.max(1.5, r * .11)); c.beginPath(); c.ellipse(x - r * .34, y - r * .36, r * .24, r * .14, -.6, 0, 7); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(); if (i === 1 || i === 3) for (const [a, b] of [[.3, -.3], [.1, .35], [-.35, .2]]) dot(c, x + a * r, y + b * r, r * .09, i === 1 ? '#ffe3c2' : '#5a3a28'); };
/** Waffel mit Spitze unten bei x,y, Höhe h. */
export const waffel = (c, x, y, h) => { const w = h * .42; poly(c, '#e8b060', Math.max(2, h * .035), [x - w, y - h], [x + w, y - h], [x, y]); for (const k of [-.45, .1]) { path(c, Math.max(1, h * .02), '#b97f35', [x + w * k, y - h], [x + w * (k + .45) * .6, y - h * .45]); path(c, Math.max(1, h * .02), '#b97f35', [x - w * k, y - h], [x - w * (k + .45) * .6, y - h * .45]); } };
/** Eisladen, Fuß bei x,y. */
export const laden = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -44, -66, 88, 66, 6, '#fff4dc', 4); box(c, -32, -48, 64, 26, 4, '#bfe6fa', 3); for (let i = 0; i < 5; i++) poly(c, i % 2 ? PAPER : '#ff6b9a', 2.5, [-50 + i * 20, -78], [-30 + i * 20, -78], [-30 + i * 20, -58], [-40 + i * 20, -50], [-50 + i * 20, -58]); waffel(c, 0, -70, 30); kugel(c, 0, -106, 15, 0); c.restore(); };
const schnee = (c, y) => { sky(c, '#8fcdf2', '#eaf7ff', y); for (const [x, w, h] of [[.15, .5, .55], [.6, .7, .8], [1, .5, .5]]) { const a = G.W * x, H = y * h; poly(c, '#b9dcf0', 0, [a - G.W * w / 2, y], [a, y - H], [a + G.W * w / 2, y]); poly(c, '#fff', 0, [a - G.W * w * .13, y - H * .74], [a, y - H], [a + G.W * w * .13, y - H * .74], [a + G.W * w * .04, y - H * .66], [a - G.W * w * .05, y - H * .68]); } c.fillStyle = '#eef7fc'; c.fillRect(0, y, G.W, G.H); };
/** Pfeil in eine Richtung, Mitte 0,0. */
const pfeil = (c, d, s, col = INK) => { c.save(); c.rotate({ r: 0, u: Math.PI / 2, l: Math.PI, o: -Math.PI / 2 }[d]); path(c, s * .24, col, [-s * .5, 0], [s * .42, 0]); path(c, s * .24, col, [s * .08, -s * .38], [s * .46, 0], [s * .08, s * .38]); c.restore(); };
const zurueck = (c, s) => { c.beginPath(); c.arc(0, s * .05, s * .36, -Math.PI * .95, Math.PI * .55); c.lineWidth = s * .17; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); poly(c, INK, 0, [-s * .62, -s * .02], [-s * .12, -s * .02], [-s * .37, s * .34]); };

/* ---------- Weg zum Eisladen ---------- */
export class Weg extends Task {
  constructor(done, task) { super('weg', done, MACH.weg, task); this.s = []; this.p = [...this.q.start]; this.see = [...this.p]; this.got = new Set(); this.now = -1; }
  sideW() { return clamp(G.full * .28, 176, 210); }
  geo() { const f = this.feld(), q = this.q, strip = q.live ? 0 : 44, a = Math.min(f.w / q.w, (f.h - strip - 34) / q.h, 120); return { a, x: f.cx - a * q.w / 2, y: f.y + strip + 26 + (f.h - strip - 26 - a * q.h) / 2, f, strip }; }
  mitte(x, y) { const g = this.geo(); return [g.x + (x + .5) * g.a, g.y + (y + .5) * g.a]; }
  /** Pfeile wie ein Steuerkreuz. Mit Plan kommen Zurück und Haken dazu. */
  tools() {
    const p = this.panel(), live = this.q.live, cols = G.phone ? 3 : live ? 4 : 6, rows = G.phone ? (live ? 2 : 3) : 1, w = Math.min(p.w / cols, 112), h = Math.min(p.h / rows, 104), at = (x, y) => ({ x: p.cx + (x - (cols - 1) / 2) * w, y: p.y + p.h / 2 + (y - (rows - 1) / 2) * h, w: w - 7, h: h - 7 });
    const key = (id, x, y, act, d) => ({ id, ...at(x, y), act, draw: (c, b) => { box(c, -b.w / 2, -b.h / 2, b.w, b.h, 15, '#fff', 3); d(c, Math.min(b.w, b.h)); } }), pos = G.phone ? { l: [0, 1], r: [2, 1], o: [1, 0], u: [1, 1] } : { l: [0, 0], o: [1, 0], u: [2, 0], r: [3, 0] };
    const list = Object.keys(DIR).map(d => key(d, ...pos[d], () => this.step(d), (c, s) => pfeil(c, d, s * .62, '#2f74c9'))); if (live) return list;
    const k = at(...(G.phone ? [1.7, 2] : [5, 0])); return [...list, key('weg', ...(G.phone ? [.15, 2] : [4, 0]), () => { if (this.s.length) { this.s.pop(); sfx.boing(); } else sfx.no(); }, (c, s) => zurueck(c, s * .8)), okBtn(k.x, k.y, Math.min(k.w, k.h) / 2, () => this.check())];
  }
  step(d) {
    if (!this.q.live) { if (this.s.length >= this.q.max) return sfx.no(); this.s.push(d); sfx.count(this.s.length); return; }
    const e = lauf(this.q, [...this.s, d]); if (e.stop) { this.stoss = { d, t: 0 }; sfx.no(); return; } this.s.push(d); this.p = e.end; sfx.hop(); if (this.judge(this.s).ok) this.ziel(); else if (this.s.length >= this.q.max) { this.s = []; this.p = [...this.q.start]; this.misses++; }
  }
  ziel() { const [x, y] = this.mitte(...this.q.ziel); this.win(x, y - 30); }
  async check() {
    if (this.busy) return; if (!this.s.length) return sfx.no(); this.busy = true; const e = lauf(this.q, this.s); for (let i = 0; i < e.i; i++) { const t = lauf(this.q, this.s.slice(0, i + 1)); this.now = i; this.p = t.end; if (t.got.size > this.got.size) sfx.gift(); else sfx.hop(); this.got = t.got; await this.wait(330); }
    if (this.judge(this.s).ok) return this.ziel(); this.now = e.i;
    if (e.stop === 'loch') { this.p = e.end; await this.wait(300); this.nass = true; sfx.splash(); const [x, y] = this.mitte(...e.end); burst(x, y, 18, { cols: ['#8fd8f2', '#d5f3ff'] }); } else if (e.stop) { this.stoss = { d: this.s[e.i], t: 0 }; }
    await this.fail(); if (e.stop) this.s = this.s.slice(0, e.i); this.now = -1; this.nass = false; this.got = new Set(); this.p = [...this.q.start]; this.see = [...this.p];
  }
  update(dt) { const k = 1 - Math.exp(-dt * 14); this.see[0] = lerp(this.see[0], this.p[0], k); this.see[1] = lerp(this.see[1], this.p[1], k); if (this.stoss && (this.stoss.t += dt) > .35) this.stoss = null; }
  hint(solve) {
    if (!solve) return this.tool('lrou'[Math.floor(G.T / 2) % 4]); const q = this.q, e = lauf(q, this.s), rest = e.stop ? null : kurz(q, e.end, e.got); if (e.stop || (!q.live && this.s.length + rest.length > q.max)) return this.tool('weg'); return this.tool(rest.length ? rest[0] : 'ok');
  }
  draw(c) {
    const g = this.geo(), q = this.q, { a } = g; schnee(c, G.H * .2); box(c, g.x - 8, g.y - 8, q.w * a + 16, q.h * a + 16, 18, '#9fd6ee', 4);
    for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const X = g.x + x * a, Y = g.y + y * a, h = q.loch.some(p => p[0] === x && p[1] === y); box(c, X + 2, Y + 2, a - 4, a - 4, a * .16, h ? '#2f86b5' : (x + y) % 2 ? '#f3fbff' : '#e2f3fb', 2, h ? INK : '#b5d8e8'); if (h) { oval(c, X + a / 2, Y + a / 2, a * .32, a * .2, '#1f6a95'); oval(c, X + a * .42, Y + a * .44, a * .12, a * .04, 'rgba(255,255,255,.5)'); } }
    q.ball.forEach((p, i) => { if (!this.got.has(i) && !(q.live && lauf(q, this.s).got.has(i))) { const [x, y] = this.mitte(...p); kugel(c, x, y + Math.sin(G.T * 3 + i) * 3, a * .22, i * 2); } });
    const [zx, zy] = this.mitte(...q.ziel); laden(c, zx, zy + a * .44, a / 122); const d = this.stoss, k = d ? Math.sin(d.t / .35 * Math.PI) * .22 : 0, [fx, fy] = this.mitte(this.see[0] + (d ? DIR[d.d][0] * k : 0), this.see[1] + (d ? DIR[d.d][1] * k : 0)), s = a / 140;
    drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', fx, fy + a * .4 + (this.nass ? a * .16 : 0) - this.hop(), s, { alpha: this.nass ? .55 : 1 }); if (this.won) { waffel(c, fx + a * .36, fy + a * .2 - this.hop(), a * .32); kugel(c, fx + a * .36, fy - a * .16 - this.hop(), a * .15, 0); q.ball.forEach((_, i) => kugel(c, fx + a * .36, fy - a * (.38 + i * .22) - this.hop(), a * .14, i * 2)); }
    if (!q.live) { const n = q.max, w = Math.min(38, g.f.w / n); for (let i = 0; i < n; i++) { const x = g.f.cx + (i - (n - 1) / 2) * w, y = g.f.y + 18, on = i === this.now; box(c, x - w / 2 + 2, y - w / 2 + 2, w - 4, w - 4, 8, on ? '#ffe27a' : this.s[i] ? PAPER : 'rgba(255,255,255,.55)', 2); if (this.s[i]) { c.save(); c.translate(x, y); pfeil(c, this.s[i], w * .5, '#2f74c9'); c.restore(); } } }
    { const r = this.btnR(); spr(c, `${SEAL}-${this.mood}`, G.left + r + 14, G.H - this.trayH - 10 - this.hop(1), r / 56); } this.tray(c);
  }
}

/* ---------- Eisschollen: Zahlen der Reihe nach ---------- */
export class Zahl extends Task {
  constructor(done, task) { super('zahl', done, MACH.zahl, task); this.list = this.q.sol.slice(0, this.q.da); this.auf = []; this.bad = null; this.fx = null; }
  sideW() { return 0; }
  get trayH() { return G.bottom; }
  tools() { return []; }
  geo() { const f = this.feld(), n = this.q.floes.length, cols = n > 6 ? 4 : n > 4 ? 3 : n, rows = Math.ceil(n / cols), top = f.y + 62, W = f.w - 40, H = G.H - G.bottom - top - 10; return { f, n, cols, rows, top, cw: W / cols, ch: H / rows, r: Math.min(W / cols * .42, H / rows * .62, 74), x: f.x + 40 }; }
  platz(i) { const g = this.geo(), row = Math.floor(i / g.cols), m = Math.min(g.cols, g.n - row * g.cols); return [g.x + (i % g.cols + .5 + (g.cols - m) / 2) * g.cw + Math.sin(i * 7.3) * g.cw * .07, g.top + (row + .55) * g.ch + Math.sin(i * 4.1) * g.ch * .07 + Math.sin(G.T * 1.3 + i) * 2.5]; }
  down(X, Y) {
    if (this.busy) return; const g = this.geo(), i = this.q.floes.findIndex((_, i) => { const [x, y] = this.platz(i); return Math.abs(X - x) < Math.max(28, g.r * 1.05) && Math.abs(Y - y) < Math.max(28, g.r * .75); }); if (i < 0 || this.auf.includes(i)) return; const v = this.q.floes[i], next = this.q.a + this.list.length * this.q.step;
    if (v !== next) { this.bad = { i, t: 0 }; this.miss(); this.wait(900).then(() => { this.mood = 'smile'; }); return; } this.list.push(v); this.auf.push(i); sfx.count(this.list.length); if (this.judge(this.list).ok) { const [x, y] = this.platz(i); this.win(x, y - 40); }
  }
  update(dt) { if (this.bad && (this.bad.t += dt) > .9) this.bad = null; const t = this.auf.length ? this.platz(this.auf.at(-1)) : [G.left + this.btnR() + 20, G.H - G.bottom - 20]; this.fx ||= [...t]; const k = 1 - Math.exp(-dt * 9); this.hoch = Math.min(60, Math.hypot(t[0] - this.fx[0], t[1] - this.fx[1]) * .5); this.fx[0] = lerp(this.fx[0], t[0], k); this.fx[1] = lerp(this.fx[1], t[1], k); }
  hint(solve) { const i = this.q.floes.indexOf(solve ? this.q.a + this.list.length * this.q.step : this.q.floes[Math.floor(G.T / 2) % this.q.floes.length]), [x, y] = this.platz(i); return { x, y }; }
  draw(c) {
    const g = this.geo(), q = this.q, r = this.btnR(); c.fillStyle = '#4bb3d6'; c.fillRect(0, 0, G.W, G.H); waves(c, 20, G.H); const ufer = G.left + r * 2 + 26; c.fillStyle = '#eef7fc'; c.fillRect(0, 0, ufer, G.H); path(c, 6, '#b5d8e8', [ufer, 0], [ufer, G.H]); spr(c, `${SEAL}-${this.mood}`, G.left + r + 12, G.H - G.bottom - 108 - this.hop(1), r / 56);
    q.floes.forEach((v, i) => { const on = this.auf.includes(i), b = this.bad?.i === i ? this.bad.t : 0, [x, y] = this.platz(i), w = g.r, k = b ? Math.sin(b * 28) * 5 * (1 - b) : 0, Y = y + (b ? Math.sin(b / .9 * Math.PI) * w * .28 : 0), pts = Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 6.283, z = w * (.9 + Math.sin(i * 3 + j * 2.4) * .13); return [x + k + Math.cos(a) * z, Y + Math.sin(a) * z * .62]; }); poly(c, '#a8d4e8', 0, ...pts.map(([a, d]) => [a, d + 9])); poly(c, on ? '#fff3c4' : '#f6fcff', 3.5, ...pts); text(c, v, x + k, Y + (on ? w * .28 : 0), w * (on ? .5 : .82)); });
    const s = Math.min(.66, g.r / 84); drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', this.fx[0], this.fx[1] - this.hoch * .6 - this.hop(), s);
    const w = Math.min(64, (g.f.w - 8) / q.n), y = g.f.y + 22; for (let i = 0; i < q.n; i++) { const x = g.f.cx + (i - (q.n - 1) / 2) * w, v = this.list[i], on = i === this.list.length && !this.won; box(c, x - w / 2 + 3, y - 21, w - 6, 42, 11, v === undefined ? on ? '#ffe27a' : 'rgba(255,255,255,.55)' : PAPER, on ? 4 : 2.5); if (v !== undefined) text(c, v, x, y, 26); }
  }
}

/* ---------- Eisbecher nach Karte ---------- */
const turm = (c, list, x, y, h, r, pop = 0) => { waffel(c, x, y, h); list.forEach((i, j) => kugel(c, x, y - h - r * .55 - j * r * 1.25 - (j === list.length - 1 ? pop * 14 : 0), r, i)); };
export class Eis extends Task {
  constructor(done, task) { super('eis', done, MACH.eis, task); this.a = []; this.auf = this.q.show === 'kurz' ? 3.4 : 0; this.pop = 0; }
  get sorten() { return this.level === 0 ? 3 : 4; }
  tools() { return this.tiles([...SORTE.slice(0, this.sorten).map((_, i) => ({ id: 's' + i, act: () => this.add(i), draw: (c, w, h) => kugel(c, 0, 0, Math.min(w, h) * .36, i) })), { id: 'weg', act: () => { if (this.a.length) { this.a.pop(); sfx.boing(); } else sfx.no(); }, draw: (c, w, h) => zurueck(c, Math.min(w, h) * .72) }], () => this.check()); }
  add(i) { if (this.a.length >= 8) return sfx.no(); this.a.push(i); this.pop = 1; this.auf = 0; sfx.count(this.a.length); }
  geo() { const f = this.feld(), m = Math.max(this.q.n, 4) + 1, r = Math.min(f.h / (m * 1.25 + 3.2), f.w * .12, 40); return { f, r, h: r * 2.5, y: f.y + f.h - 6, kx: f.x + f.w * .25, x: f.x + f.w * .7, kw: f.w * .42 }; }
  down(X) { const g = this.geo(); if (!this.busy && this.q.show === 'kurz' && X < g.kx + g.kw / 2) { this.auf = 2.4; sfx.pick(); } }
  async check() { if (this.busy) return; if (!this.a.length) return sfx.no(); const g = this.geo(); if (this.judge(this.a).ok) return this.win(g.x, g.y - g.h - 60); this.auf = 2.5; await this.fail(); }
  update(dt) { this.pop = Math.max(0, this.pop - dt * 4); this.auf = Math.max(0, this.auf - dt); }
  hint(solve) {
    const q = this.q, n = this.a.length; if (!solve) return this.tool('s' + Math.floor(G.T / 2) % this.sorten); if (q.card) { const bad = this.a.some((v, i) => v !== q.card[i]); return this.tool(bad ? 'weg' : n < q.n ? 's' + q.card[n] : 'ok'); }
    const k = this.a.filter(v => v === q.c).length; return this.tool(n > q.n || k > q.k || n - k > q.n - q.k ? 'weg' : k < q.k ? 's' + q.c : n < q.n ? 's' + (q.c + 1) % 4 : 'ok');
  }
  draw(c) {
    const g = this.geo(), q = this.q, { f } = g; schnee(c, G.H * .55); this.paar(c, SEAL); box(c, g.kx - g.kw / 2, f.y, g.kw, f.h - 4, 20, '#dff1fb', 4); const zu = q.show === 'kurz' && !this.auf && !this.won;
    if (q.show === 'zahl') { const s = Math.min(g.kw / 5, f.h / 5.4), y = f.y + f.h * .3; waffel(c, g.kx - s * .9, y + s * .9, s * 1.1); dot(c, g.kx - s * .9, y - s * .55, s * .52, '#fff', 3); dot(c, g.kx - s * 1.15, y - s * .55, s * .09, INK); dot(c, g.kx - s * .9, y - s * .55, s * .09, INK); dot(c, g.kx - s * .65, y - s * .55, s * .09, INK); text(c, q.n, g.kx + s * .8, y, s * 1.35); path(c, 3, '#9cc7dc', [g.kx - g.kw * .38, f.y + f.h * .56], [g.kx + g.kw * .38, f.y + f.h * .56]); kugel(c, g.kx - s * .9, f.y + f.h * .76, s * .6, q.c); text(c, q.k, g.kx + s * .8, f.y + f.h * .76, s * 1.35); }
    else if (zu) { text(c, '?', g.kx, f.y + f.h / 2, Math.min(90, f.h * .4), '#8fb9cf'); } else turm(c, q.card, g.kx, g.y - 12, g.h, g.r);
    oval(c, g.x, g.y, g.r * 1.7, 9, 'rgba(36,64,90,.15)'); turm(c, this.a, g.x + (this.mood === 'sad' ? Math.sin(G.T * 30) * 4 : 0), g.y - this.hop() * .6, g.h, g.r, this.pop); this.tray(c);
    if (this.won && q.show === 'zahl') this.say(c, `${q.k} + ${q.n - q.k} = ${q.n}`);
  }
}

/* ---------- Entdeckerort: Wie viele verschiedene Becher mit zwei Kugeln gibt es? ---------- */
export class Becher extends Task {
  constructor(done) { const F = G.P.found.sorten; super('sorten', done, null, { n: F.n }); this.F = F; if (F.list.length >= becherZahl(F.n)) F.list = []; this.a = []; this.mark = null; }
  sideW() { return 120; }
  tools() { return this.tiles(SORTE.slice(0, this.q.n).map((_, i) => ({ id: 's' + i, act: () => this.add(i), draw: (c, w, h) => kugel(c, 0, 0, Math.min(w, h) * .36, i) }))); }
  zelle(i) { const f = this.feld(), n = becherZahl(this.q.n), cols = n > 6 ? 5 : 3, rows = Math.ceil(n / cols), W = f.w * .68; return [f.x + W / cols * (i % cols + .5), f.y + f.h / rows * (Math.floor(i / cols) + .5), Math.min(W / cols, f.h / rows) * .92]; }
  async add(i) {
    this.a.push(i); sfx.count(this.a.length * 2); if (this.a.length < 2) return; this.busy = true; await this.wait(450); const F = this.F, k = becherKey(this.a), old = F.list.indexOf(k); if (old < 0) { F.list.push(k); save(); sfx.gift(); const [x, y] = this.zelle(F.list.length - 1); burst(x, y, 16); this.mark = { i: F.list.length - 1, t: 1 }; } else { sfx.boing(); this.mark = { i: old, t: 1, old: true }; }
    G.P.first.sorten = 1; await this.wait(650); this.a = []; if (F.list.length < becherZahl(F.n)) { this.busy = false; this.idle = 0; return; }
    this.won = G.T; this.mood = 'joy'; sfx.win(); burst(G.W / 2, G.H * .4, 40, { v: 420 }); await this.wait(2400); const gold = F.n === 4 && !F.done; if (F.n < 4) { F.n++; F.list = []; } if (gold) F.done = true; save(); this.done(gold ? 'gold' : null);
  }
  update(dt) { if (this.mark) this.mark.t = Math.max(0, this.mark.t - dt); }
  hint(solve) { if (!solve) return this.tool('s' + Math.floor(G.T / 2) % this.q.n); const w = alleBecher(this.q.n).filter(b => !this.F.list.includes(becherKey(b))), b = w.find(b => !this.a.length || b.includes(this.a[0])); if (!b) return this.tool('s0'); return this.tool('s' + (this.a.length ? b[0] === this.a[0] ? b[1] : b[0] : b[0])); }
  draw(c) {
    const f = this.feld(), n = becherZahl(this.q.n); schnee(c, G.H * .55); this.paar(c, SEAL); for (let i = 0; i < n; i++) { const [x, y, s] = this.zelle(i), k = this.F.list[i], j = this.mark?.i === i ? this.mark.t : 0, dx = this.mark?.old ? Math.sin(j * 30) * 6 * j : 0; box(c, x - s / 2 + dx, y - s / 2, s, s, 14, k ? '#fff4dc' : 'rgba(255,255,255,.5)', k ? 3 : 2); if (k) turm(c, k.split('').map(Number), x + dx, y + s * .45, s * .38, s * .17); }
    const r = Math.min(f.w * .09, f.h * .12); turm(c, this.a, f.x + f.w * .86, f.y + f.h * .86 - this.hop() * .5, r * 2.5, r); this.tray(c);
  }
}

/* ---------- So sieht es auf der Insel aus: Art, Breite, Zeichen in der Blase ---------- */
export const ORTE = {
  weg: { art: c => { laden(c, 30, 0, 1.15); for (const [x, y] of [[-88, 4], [-52, 14]]) box(c, x, y - 12, 30, 14, 5, '#cfe9f5', 2.5); }, zeichen: c => { c.save(); c.translate(-20, -43); pfeil(c, 'r', 26, '#2f74c9'); c.translate(40, 0); pfeil(c, 'o', 26, '#2f74c9'); c.restore(); } },
  zahl: { art: c => { oval(c, 0, -14, 118, 34, '#3fa9cf'); [[-62, -18, 1], [0, -8, 2], [62, -20, 3]].forEach(([x, y, v]) => { oval(c, x, y + 4, 33, 15, '#a8d4e8'); oval(c, x, y, 33, 15, '#f6fcff'); text(c, v, x, y - 1, 22); }); }, zeichen: c => { text(c, '1', -24, -43, 28); pfeil2(c); text(c, '2', 24, -43, 28); } },
  eis: { art: c => { box(c, -70, -50, 140, 50, 8, '#ffb3d2', 4); box(c, -78, -60, 156, 14, 6, PAPER, 3); turm(c, [0, 2], -34, -58, 30, 13); turm(c, [3, 1, 0], 34, -58, 30, 13); }, zeichen: c => turm(c, [0, 3], 0, -20, 20, 10) },
  becher: { zeichen: c => { turm(c, [0, 0], -24, -52, 22, 9); turm(c, [0, 1], 4, -52, 22, 9); text(c, '?', 28, -78, 30); } },
};
const pfeil2 = c => { c.save(); c.translate(0, -43); pfeil(c, 'r', 16); c.restore(); };
