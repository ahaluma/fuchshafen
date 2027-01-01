// Obstinsel: Beete (Einmaleins), gerecht teilen, Marktstand (Geld). Dazu ein Entdeckerort: Welche Reihen gehen auf?
import { spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, dot, neu, path, poly, text } from './core.js';
import { BEETE, MACH, save, teiler } from './logic.js';
import { Task, Zahlen, meadow } from './task.js';
import { Animals, Garden, platz } from './garten.js';
import { geld } from './stand.js';
const AFFE = 'monkey', OBST = ['carrot', 'apple', 'pear', 'cherry'], TIERE = ['bunny', 'bear', 'mouse', 'cat', 'frog', 'chick', 'owl', 'penguin'];
/** Eine Frucht in der Größe s (Pixel hoch), Mitte bei x,y. */
const frucht = (c, k, x, y, s) => spr(c, k, x, y + (k === 'carrot' ? s * .14 : 0), s / (k === 'carrot' ? 66 : k === 'pear' ? 62 : 54));
const korb = (c, x, y, s) => spr(c, 'basket', x, y, s);

/* ---------- Beet: Reihen mal Pflanzen ---------- */
class BeetZahl extends Zahlen {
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

/** Beet aufziehen wie in Fuchsinseln, auf den oberen Stufen auch rechnen. */
export function Beet(done, q = neu('beet', platz())) { return new (q.p ? BeetZahl : Garden)(done, q); }

/* ---------- Gerecht teilen ---------- */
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
/** Ein Ort, zwei Spielweisen: an die Tiere verteilen wie in Fuchsinseln, auf den oberen Stufen auch rechnen. */
export function Teilen(done, q = neu('teilen')) { return new (q.rechnen ? TeilenZahl : Animals)(done, q); }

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
