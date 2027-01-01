// Obstinsel: Beete (Einmaleins), gerecht teilen, Marktstand (Geld). Dazu ein Entdeckerort: Welche Reihen gehen auf?
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, lerp, look, oval, path, poly, text } from './core.js';
import { BEETE, MACH, save, sum, teiler } from './logic.js';
import { Task, Zahlen, meadow, zurueck } from './task.js';
import { petArt } from './things.js';
const AFFE = 'monkey', OBST = ['carrot', 'apple', 'pear', 'cherry'], TIERE = ['bunny', 'bear', 'mouse', 'cat', 'frog', 'chick', 'owl', 'penguin'];
/** Eine Frucht in der Größe s (Pixel hoch), Mitte bei x,y. */
const frucht = (c, k, x, y, s) => spr(c, k, x, y + (k === 'carrot' ? s * .14 : 0), s / (k === 'carrot' ? 66 : k === 'pear' ? 62 : 54));
const korb = (c, x, y, s) => spr(c, 'basket', x, y, s);

/* ---------- Beet: Reihen mal Pflanzen ---------- */
export class Beet extends Zahlen {
  constructor(done, task) { super('beet', done, MACH.beet, task); this.k = OBST[(this.q.a + this.q.b) % 4]; this.zeig = 0; }
  check(a) {
    const r = this.judge(a), { q } = this; if (r.ok) { const g = this.geo(); return this.win(g.cx, g.cy); } this.zeige();
  }
  /** Daneben: Reihe für Reihe wird gezählt, dann ist das Feld wieder frei. */
  async zeige() { this.busy = true; this.miss(); this.falsch = Number(this.e[0]); for (let i = 1; i <= this.q.a; i++) { this.zeig = i; sfx.count(i); await this.wait(380); } await this.wait(900); this.zeig = 0; this.leeren(); this.mood = 'smile'; this.busy = false; this.idle = 0; }
  geo() { const f = this.feld(), top = f.y + 74, h = f.y + f.h - top - 4, n = this.q.luecke ? Math.max(this.falsch && this.zeig ? this.falsch : 0, this.won ? this.q.b : 0, 4) : this.q.b, gap = n > 10 ? .6 : n > 5 ? .35 : 0, s = Math.min(h / this.q.a, (f.w - 66) / (n + gap), 64); return { f, top, h, n, s, gap, cx: f.cx, cy: top + h / 2, x: f.cx - 10 - s * (n + gap) / 2, y: top + (h - s * this.q.a) / 2 }; }
  hint(solve) { return solve ? this.handZahl(this.q.sol) : this.tool('n' + (1 + Math.floor(G.T / 2) % 9)); }
  draw(c) {
    const q = this.q, g = this.geo(), { s } = g, W = s * (g.n + g.gap), zu = q.luecke && !this.zeig && !this.won; meadow(c, G.H * .3); this.paar(c, AFFE); box(c, g.x - 10, g.y - 5, W + 20, s * q.a + 10, 16, '#a87248', 4);
    for (let y = 0; y < q.a; y++) { const Y = g.y + y * s, an = y < this.zeig; box(c, g.x - 4, Y + 2, W + 8, s - 4, Math.min(10, s / 3), an ? '#e0ab72' : '#8f5c37', 0); if (zu) { text(c, '?', g.x + W / 2, Y + s / 2, s * .7, '#e8c9a6'); continue; } for (let x = 0; x < (q.luecke && this.zeig ? this.falsch : g.n) && x < 20; x++) frucht(c, this.k, g.x + (x + .5) * s + (x >= (g.n > 10 ? 10 : 5) ? g.gap * s : 0), Y + s / 2 - this.hop(x) * .4, s * .8); if (an) text(c, (q.luecke ? this.falsch : q.b) * (y + 1), g.x + W + 32, Y + s / 2, Math.min(24, s * .7)); }
    const t = q.luecke ? [`${q.a} ·`, '_', `= ${q.p}`] : [`${q.a} · ${q.b} =`, '_']; this.rechnung(c, t, g.f.cx, g.f.y + 32, g.f.w - 30); this.tray(c);
  }
}

/* ---------- Gerecht teilen ---------- */
/** Mit der Hand: Jeder Tipp auf ein Tier gibt ihm eine Frucht. */
class TeilenHand extends Task {
  constructor(done, task) { super('teilen', done, MACH.teilen, task); this.a = Array(this.q.k).fill(0); this.rest = this.q.n; this.obst = OBST[this.q.n % 4]; }
  sideW() { return 0; }
  get trayH() { return G.bottom; }
  tools() { return []; }
  tier(i) { const f = this.feld(), w = f.w / this.q.k; return { x: f.x + w * (i + .5), y: f.y + f.h - 8, w, s: clamp(Math.min(w / 190, f.h / 330), .4, 1) }; }
  down(X, Y) {
    if (this.busy) return; const f = this.feld(); if (Y < f.y + f.h * .36) return; const i = clamp(Math.floor((X - f.x) / (f.w / this.q.k)), 0, this.q.k - 1); if (X < f.x - 10) return;
    this.a[i]++; this.rest--; sfx.count(this.a[i]); this.pop = { i, t: 1 }; if (this.rest) return; if (this.judge(this.a).ok) return this.win(f.cx, f.cy); this.zurueck();
  }
  /** Ungleich: Wer weniger hat, ist traurig. Was zu viel ist, wandert in den Korb zurück. */
  async zurueck() { this.neid = true; await this.fail(); const m = Math.min(...this.a); this.rest = this.a.reduce((n, v) => n + v - m, 0); this.a = this.a.map(() => m); this.neid = false; sfx.boing(); }
  update(dt) { if (this.pop && (this.pop.t -= dt * 4) < 0) this.pop = null; }
  hint(solve) { const i = solve ? this.a.indexOf(Math.min(...this.a)) : Math.floor(G.T / 2) % this.q.k, t = this.tier(i); return { x: t.x, y: t.y - 60 * t.s }; }
  draw(c) {
    const f = this.feld(), q = this.q, max = Math.max(...this.a); meadow(c, G.H * .34); const r = this.btnR(); drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', G.left + r + 14, G.H - G.bottom - 8 - this.hop(), r / 50);
    const n = this.rest, s = Math.min(30, (f.w - 150) / Math.max(8, q.n)); box(c, f.x, f.y, f.w, f.h * .25, 18, '#fff4dc', 4); korb(c, f.x + 44, f.y + f.h * .25 - 8, Math.min(.55, f.h * .2 / 96)); for (let i = 0; i < n; i++) frucht(c, this.obst, f.x + 100 + i * s * 1.1, f.y + f.h * .125, s);
    for (let i = 0; i < q.k; i++) { const t = this.tier(i), sad = this.neid && this.a[i] < max, v = this.a[i], S = t.s; spr(c, `${TIERE[i]}-${this.won ? 'joy' : sad ? 'sad' : 'smile'}`, t.x, t.y - 34 * S - this.hop(i), S * .92); oval(c, t.x, t.y - 20 * S, 74 * S, 21 * S, PAPER, 3.5); const z = Math.min(34 * S, 128 * S / Math.max(3, v)); for (let j = 0; j < v; j++) frucht(c, this.obst, t.x + (j - (v - 1) / 2) * z, t.y - 28 * S - (this.pop?.i === i && j === v - 1 ? this.pop.t * 40 : 0), 32 * S); }
    if (this.won) this.say(c, `${q.n} : ${q.k} = ${this.a[0]}`);
  }
}
/** Mit Zahlen, auf einer Stufe mit Rest. */
class TeilenZahl extends Zahlen {
  constructor(done, task) { super('teilen', done, MACH.teilen, task, task.rest ? 2 : 1, 2); this.obst = OBST[this.q.n % 4]; this.gib = null; }
  async check(a) { if (this.judge(a).ok) { this.gib = a[0]; const f = this.feld(); return this.win(f.cx, f.cy); } this.gib = a[0]; await this.fail(); await this.wait(900); this.gib = null; this.leeren(); }
  hint(solve) { return solve ? this.handZahl(this.q.sol) : this.tool('n' + (1 + Math.floor(G.T / 2) % 9)); }
  draw(c) {
    const f = this.feld(), q = this.q, g = this.gib, left = q.n - (g ?? 0) * q.k, y = f.y + f.h, S = Math.min(f.w / q.k / 150, f.h / 400, .9); meadow(c, G.H * .3); this.paar(c, AFFE);
    const ky = f.y + 70 + (f.h - 70) * .42; korb(c, f.cx, ky, Math.min(1.1, f.h * .32 / 96)); text(c, left, f.cx, ky - Math.min(1.1, f.h * .32 / 96) * 26, 30, left < 0 ? '#d93a3a' : INK); frucht(c, this.obst, f.cx - 82, ky - 22, 40); frucht(c, this.obst, f.cx + 82, ky - 22, 40);
    for (let i = 0; i < q.k; i++) { const x = f.x + f.w / q.k * (i + .5); spr(c, `${TIERE[i]}-${this.won ? 'joy' : g !== null ? 'sad' : 'smile'}`, x, y - 31 - this.hop(i), S); const w = Math.max(44, 84 * S); box(c, x - w / 2, y - 32, w, 30, 12, PAPER, 3); if (g !== null) text(c, g, x, y - 17, 21); else frucht(c, this.obst, x, y - 17, 22); }
    this.rechnung(c, q.rest ? [`${q.n} : ${q.k} =`, '_', 'R', '_'] : [`${q.n} : ${q.k} =`, '_'], f.cx, f.y + 32, f.w - 30); this.tray(c);
  }
}
/** Ein Ort, zwei Spielweisen: erst verteilen, dann rechnen. */
export function Teilen(done, task) { const t = new TeilenHand(done, task); return t.q.hand ? t : new TeilenZahl(done, t.q); }

/* ---------- Marktstand: Geld ---------- */
const euro = v => v % 100 ? `${Math.floor(v / 100)},${String(v % 100).padStart(2, '0')} €` : `${v / 100} €`;
const SCHEIN = { 500: '#c9cdd0', 1000: '#f0a08a', 2000: '#8fbce8', 5000: '#f4bf72', 10000: '#a9cf8f' };
/** Münze oder Schein, Mitte x,y, Höhe einer 2-Euro-Münze s. */
export const geld = (c, v, x, y, s) => {
  if (SCHEIN[v]) { box(c, x - s * .78, y - s * .44, s * 1.56, s * .88, s * .1, SCHEIN[v], Math.max(2, s * .05)); box(c, x - s * .68, y - s * .34, s * 1.36, s * .68, s * .06, 'rgba(255,255,255,.35)', 0); text(c, v / 100, x, y, s * .52); return; }
  const r = s * (v === 200 ? .5 : v === 100 ? .46 : v === 50 ? .48 : v === 20 ? .44 : v === 10 ? .39 : .41); if (v >= 100) { dot(c, x, y, r, v === 200 ? '#d5dade' : '#f2c94c', Math.max(2, s * .05)); dot(c, x, y, r * .7, v === 200 ? '#f2c94c' : '#d5dade'); text(c, v / 100, x, y, r * 1.05); } else { dot(c, x, y, r, v > 5 ? '#f2c94c' : '#d98a5b', Math.max(2, s * .05)); text(c, v, x, y, r * (v > 9 ? .95 : 1.1)); }
};
export class Markt extends Task {
  constructor(done, task) { super('markt', done, MACH.markt, task); this.a = []; this.neu = 0; this.ware = OBST[this.q.ziel / 5 % 4 | 0]; this.summe = false; }
  tools() { return this.tiles([...this.q.teile.map(v => ({ id: 'm' + v, act: () => this.lege(v), draw: (c, w, h) => geld(c, v, 0, 0, Math.min(w / 1.7, h * .9, 64)) })), { id: 'weg', act: () => { if (this.a.length) { this.a.pop(); sfx.boing(); } else sfx.no(); }, draw: (c, w, h) => zurueck(c, Math.min(w, h) * .68) }], () => this.check()); }
  lege(v) { if (this.a.length >= 12) return sfx.no(); this.a.push(v); this.a.sort((a, b) => b - a); this.neu = v; this.summe = false; sfx.count(this.a.length); }
  async check() { if (this.busy) return; if (!this.a.length) return sfx.no(); this.summe = true; if (this.judge(this.a).ok) { const f = this.feld(); return this.win(f.cx, f.cy); } await this.fail(); }
  hint(solve) { const q = this.q, d = q.ziel - sum(this.a); if (!solve) return this.tool('m' + q.teile[Math.floor(G.T / 2) % q.teile.length]); return this.tool(d < 0 ? 'weg' : d ? 'm' + q.teile.findLast(v => v <= d) : 'ok'); }
  draw(c) {
    const q = this.q, f = this.feld(), zurueck = q.gibt, hy = f.y + f.h * .44; meadow(c, G.H * .34); this.paar(c, AFFE);
    for (let i = 0, n = 8; i < n; i++) { const w = f.w / n; poly(c, i % 2 ? PAPER : '#58b368', 2.5, [f.x + i * w, f.y - 20], [f.x + (i + 1) * w, f.y - 20], [f.x + (i + 1) * w, f.y + 8], [f.x + (i + .5) * w, f.y + 20], [f.x + i * w, f.y + 8]); }
    const H = Math.min(84, f.h * .3); if (zurueck) { const y = hy - H * .35, k = Math.min(1, f.w / (H * 5.2)), h = H * k; geld(c, q.gibt, f.cx - h * 1.75, y, h * .8); text(c, '−', f.cx - h * .87, y, h * .5); this.schild(c, f.cx + h * .2, y, h * .58, euro(q.preis)); text(c, '= ?', f.cx + h * 1.75, y, h * .46); } else { korb(c, f.x + f.w * .24, hy, H / 100); for (const d of [-22, 0, 22]) frucht(c, this.ware, f.x + f.w * .24 + d * H / 84, hy - H * .62, H * .42); this.schild(c, f.x + f.w * .7, hy - H * .4, Math.min(H * .72, f.w * .1), euro(q.preis)); }
    const y = hy + 14, h = f.y + f.h - y; box(c, f.x, y, f.w, h, 16, '#d9a066', 4); box(c, f.x + 12, y + 10, f.w - 24, h - 20, 12, '#f4e2c4', 2.5);
    const n = this.a.length, cols = Math.max(4, Math.ceil(n / (h > 110 ? 2 : 1))), rows = Math.max(1, Math.ceil(n / cols)), frei = this.summe || (this.level === 0 && n) ? 118 : 0, w = (f.w - 40 - frei) / cols, s = Math.min(w / 1.62, (h - 28) / rows * .92, 70); this.a.forEach((v, i) => geld(c, v, f.x + 20 + w * (i % cols + .5), y + 14 + (h - 28) / rows * (Math.floor(i / cols) + .5) - this.hop(i) * .5, s));
    if (frei) { const gut = sum(this.a) === q.ziel; text(c, euro(sum(this.a)), f.x + f.w - 68, y + h / 2, 27, this.summe ? gut ? '#2f8a4e' : '#d93a3a' : INK); } this.tray(c);
  }
  schild(c, x, y, s, t) { const w = t.length * s * .56 + 26; box(c, x - w / 2, y - s * .62, w, s * 1.24, 12, '#ffe27a', 4); text(c, t, x, y, s * .82); }
}

/* ---------- Entdeckerort: Welche Reihen gehen auf? ---------- */
export class Reihen extends Task {
  constructor(done) { const F = G.P.found.beete; super('beete', done, null, { n: BEETE[F.i % BEETE.length] }); this.F = F; if (F.list.length >= teiler(this.q.n).length) F.list = []; this.k = 0; this.an = 0; }
  sideW() { return 120; }
  tools() { return this.tiles([{ id: 'plus', act: () => this.stell(1), draw: (c, w, h) => text(c, '+', 0, 0, Math.min(w, h) * .8) }, { id: 'minus', act: () => this.stell(-1), draw: (c, w, h) => text(c, '−', 0, 0, Math.min(w, h) * .8) }]); }
  /** Eine Reihe mehr oder weniger. Die Pflanzen ordnen sich gleich neu, eine Lösung sammelt sich von selbst ein. */
  async stell(d) {
    const { n } = this.q, k = this.k + d; if (k < 1 || k > n) return sfx.no(); this.k = k; this.an = 1; sfx.hop(); if (n % k || this.F.list.includes(k)) return; this.busy = true; await this.wait(420); this.F.list.push(k); this.F.list.sort((a, b) => a - b); G.P.first.beete = 1; save(); sfx.gift(); const f = this.feld(); burst(f.x + f.w * .35, f.cy, 20); await this.wait(500);
    if (this.F.list.length < teiler(n).length) { this.busy = false; this.idle = 0; return; } this.won = G.T; this.mood = 'joy'; sfx.win(); burst(G.W / 2, G.H * .4, 40, { v: 420 }); await this.wait(2600); const last = this.F.i === BEETE.length - 1, gold = last && !this.F.done; if (!last) { this.F.i++; this.F.list = []; } if (gold) this.F.done = true; save(); this.done(gold ? 'gold' : null);
  }
  update(dt) { this.an = Math.max(0, this.an - dt * 4); }
  hint(solve) { if (!solve || !this.k) return this.tool('plus'); const offen = teiler(this.q.n).filter(k => !this.F.list.includes(k)), up = offen.some(k => k > this.k); return this.tool(up ? 'plus' : 'minus'); }
  draw(c) {
    const f = this.feld(), { n } = this.q, { k } = this; meadow(c, G.H * .3); this.paar(c, AFFE); const w = f.w * .68, h = f.h; box(c, f.x, f.y, w, h, 18, '#a87248', 4);
    if (!k) for (let i = 0; i < n; i++) frucht(c, 'carrot', f.x + w * (.14 + .72 * ((i * .618) % 1)), f.y + h * (.15 + .7 * ((i + .5) / n)), 34);
    else { const m = Math.ceil(n / k), s = Math.min((w - 24) / m, (h - 20) / k, 62), X = f.x + (w - s * m) / 2, Y = f.y + (h - s * k) / 2, auf = n % k === 0, voll = Math.floor(n / k), extra = n - voll * k; for (let y = 0; y < k; y++) { const z = voll + (y < extra ? 1 : 0); box(c, X - 5, Y + y * s + 1.5, s * m + 10, s - 3, Math.min(9, s / 3), auf ? '#c98f58' : '#8f5c37', 0); for (let x = 0; x < z; x++) frucht(c, 'carrot', X + (x + .5) * s, Y + (y + .5) * s - this.an * 12 - this.hop(x + y) * .4, s * (x === voll ? .8 + Math.sin(G.T * 8) * .1 : .82)); } }
    const all = teiler(n), x = f.x + f.w * .85, H = Math.min(44, f.h / (all.length + 1.2)); text(c, n, x, f.y + H * .55, H * .9); all.forEach((_, i) => { const v = this.F.list[i], y = f.y + H * (i + 1.7); box(c, x - f.w * .13, y - H / 2 + 2, f.w * .26, H - 4, 9, v ? '#fff4dc' : 'rgba(255,255,255,.5)', v ? 3 : 2); if (v) text(c, `${v} · ${n / v}`, x, y, Math.min(25, H * .66)); }); this.tray(c);
  }
}

/* ---------- So sieht es auf der Insel aus ---------- */
export const ORTE_OBST = {
  beet: { art: c => { box(c, -84, -56, 168, 58, 12, '#a87248', 4); for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) frucht(c, 'carrot', -60 + x * 40, -40 + y * 26, 30); }, zeichen: c => text(c, '3 · 4', 0, -43, 28) },
  teilen: { art: c => { korb(c, 0, 0, 1); frucht(c, 'apple', -26, -66, 36); frucht(c, 'apple', 24, -66, 36); frucht(c, 'pear', 0, -74, 38); }, zeichen: c => { frucht(c, 'apple', 0, -56, 20); path(c, 3.5, INK, [-8, -42], [-20, -32]); path(c, 3.5, INK, [8, -42], [20, -32]); dot(c, -24, -27, 5, '#e8435a'); dot(c, 24, -27, 5, '#e8435a'); } },
  markt: { art: c => { box(c, -74, -52, 148, 52, 6, '#d9a066', 4); box(c, -70, -112, 7, 62, 2, '#a0744b', 2); box(c, 63, -112, 7, 62, 2, '#a0744b', 2); for (let i = 0; i < 6; i++) poly(c, i % 2 ? PAPER : '#58b368', 2.5, [-84 + i * 28, -124], [-56 + i * 28, -124], [-56 + i * 28, -102], [-70 + i * 28, -92], [-84 + i * 28, -102]); for (let i = 0; i < 4; i++) frucht(c, OBST[i], -48 + i * 32, -64, 30); }, zeichen: c => { geld(c, 200, -18, -43, 32); geld(c, 100, 18, -43, 32); } },
  reihen: { zeichen: c => { for (let i = 0; i < 6; i++) dot(c, -28 + (i % 3) * 14, -86 + Math.floor(i / 3) * 16, 5.5, '#ff914d', 2); text(c, '?', 26, -78, 30); } },
};
