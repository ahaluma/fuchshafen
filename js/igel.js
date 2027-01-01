// Igelinsel: Bach, Kaninchen und Floß für die Kleinen, dazu zwei Entdeckerorte für Größere.
import { ROD, drawFox, num, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, ease, lerp, look, neu, okBtn, oval, path, poly, sky, text, waves } from './core.js';
import { HEBEL, MACH, bach, bridgeKey, canFill, fills, floss, hase, hebelRandom, hebelWege, save, sum, ways } from './logic.js';
import { Task, meadow } from './task.js';
import { petArt } from './things.js';
/** Ein Brett, links oben bei x,y. Länge v in Einheiten zu u. */
const board = (c, v, x, y, u, h, label, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); box(c, 1, 0, v * u - 2, h, Math.min(7, h / 3), ROD[v], Math.max(2, h * .09)); for (let i = 1; i < v; i++) path(c, 1.5, 'rgba(36,64,90,.35)', [i * u, h * .2], [i * u, h * .8]); if (label) { const f = Math.min(h * .8, u * v * .7); dot(c, v * u / 2, h / 2, f * .62, PAPER); num(c, v, v * u / 2, h / 2, f); } c.restore(); };

/* ---------- Bach: Bretter müssen zusammen genau so lang sein wie die Lücke ---------- */
export class Bach extends Task {
  constructor(done, task) { super('bach', done, task ? null : bach, task); this.laid = [...this.q.start]; this.drop = null; this.walk = 0; }
  get label() { return this.level >= 3 || this.q.n > 5; }
  geo() { const h = G.H - this.trayH, n = this.q.n, bank = clamp(G.W * .17, 62, 190), u = Math.min((G.W - 2 * bank) / n, h * .22, 84), x = G.W / 2 - n * u / 2, y = h * (G.W > G.H ? .72 : .62); return { h, n, u, x, y, t: clamp(u * .5, 20, 34) }; }
  tools() { const m = Math.max(...this.q.sizes); return this.tiles(this.q.sizes.map(v => ({ id: 'b' + v, act: () => this.lay(v), draw: (c, w, h) => { const u = Math.min((w - 14) / m, 30), t = clamp(u, 16, 30); board(c, v, -v * u / 2, -t / 2, u, t, this.label); } }))); }
  lay(v) {
    if (this.drop) return; const t = this.judge([...this.laid, v]); sfx.pick(); if (t.diff > 0) { this.drop = { v, at: sum(this.laid), t: 0 }; this.misses++; this.mood = 'sad'; return; }
    this.laid.push(v); sfx.rod(v / 10); this.pop = 1; if (t.ok) this.full();
  }
  full() { const g = this.geo(); this.win(G.W / 2, g.y - 30); }
  down(X, Y) { if (this.busy || this.drop) return; const g = this.geo(); if (Y < g.y - 30 || Y > g.y + g.t + 30) return; let x = g.x; for (let i = 0; i < this.laid.length; i++) { const e = x + this.laid[i] * g.u; if (X >= x && X < e) { if (i < this.q.start.length) return sfx.no(); this.laid.splice(i, 1); sfx.boing(); return; } x = e; } }
  update(dt) { this.pop = Math.max(0, (this.pop || 0) - dt * 3); if (this.drop && (this.drop.t += dt) > 1.1) { this.drop = null; this.mood = 'smile'; } else if (this.drop && !this.drop.wet && this.drop.t > .75) { this.drop.wet = true; sfx.splash(); const g = this.geo(); burst(g.x + (this.drop.at + this.drop.v / 2) * g.u, g.y + 70, 16, { cols: ['#8fd8f2', '#d5f3ff'] }); } if (this.won) this.walk = Math.min(1, this.walk + dt / 1.8); }
  hint(solve) { const rest = this.q.n - sum(this.laid), s = this.q.sizes, ok = s.filter(v => canFill(rest - v, s)).sort((a, b) => b - a); if (!solve) return this.tool('b' + s[Math.floor(G.T / 3) % s.length]); if (ok.length) return this.tool('b' + ok[0]); const g = this.geo(); return { x: g.x + (sum(this.laid) - .5) * g.u, y: g.y + g.t / 2 }; }
  scene(c) {
    const g = this.geo(), { u, x, y, t, n } = g, e = x + n * u; meadow(c, y); c.fillStyle = '#3fb4c9'; c.fillRect(x, y + 6, n * u, G.H); waves(c, y + 44, g.h + 30); c.fillStyle = '#a5673f'; c.fillRect(0, y + 14, x, G.H); c.fillRect(e, y + 14, G.W, G.H); c.fillStyle = '#7cc254'; c.fillRect(0, y, x, 16); c.fillRect(e, y, G.W, 16); path(c, 4, INK, [0, y], [x, y], [x, G.H]); path(c, 4, INK, [G.W, y], [e, y], [e, G.H]);
    for (let i = 1; i < n; i++) path(c, 3, 'rgba(255,255,255,.8)', [x + i * u, y + 2], [x + i * u, y + t + 6]);
    let at = x; this.laid.forEach((v, i) => { const last = i === this.laid.length - 1; board(c, v, at, y - (last ? this.pop * 12 : 0), u, t, this.label); at += v * u; });
    const d = this.drop; if (d) { const k = clamp((d.t - .35) / .5, 0, 1); board(c, d.v, x + d.at * u, y - 16 + k * k * 120, u, t, this.label, Math.sin(d.t * 20) * .03 + k * .35); }
  }
  friends(c) { const g = this.geo(), s = clamp(Math.min(g.h / 560, g.x / 140), .42, .95), a = Math.max(60 * s, g.x - 50 * s), b = Math.min(G.W - 60 * s, g.x + g.n * g.u + 46 * s); petArt(c, 'igel', this.mood, lerp(a, b, ease(this.walk)), g.y + 4 - (this.walk && this.walk < 1 ? Math.abs(Math.sin(G.T * 12)) * 10 : 0), s); if (a - 96 * s > 34 * s) drawFox(c, look(G.P), this.won ? 'joy' : 'smile', Math.max(40, a - 96 * s), g.y + 4 - this.hop(1), s * .9); }
  draw(c) { this.scene(c); this.friends(c); this.tray(c); if (this.won && this.label && this.laid.length > 1) this.say(c, `${this.laid.join(' + ')} = ${this.q.n}`); }
}

/* ---------- Kaninchen: für jedes genau eine Möhre ---------- */
export class Hase extends Task {
  constructor(done, task, kind = 'hase', make = hase) { super(kind, done, make, task); this.min = this.q.start ?? 0; this.n = this.q.da ?? this.q.start; this.up = this.q.show === 'da' ? 1 : this.q.show === 'kurz' ? 1 : 0; this.fed = 0; this.peek = this.q.show === 'kurz' ? 3.2 : 0; }
  geo() {
    // Handy quer: Kaninchen groß oben, Möhrenkiste darunter
    if (G.phone) { const h = G.H - this.trayH, n = this.q.n, cols = Math.min(5, n), rows = Math.ceil(n / 5), by = h * .62; return { h, wide: false, s: Math.min((G.W - 30) / (cols * 118), (by - 14) / (rows * 128 + 46), .95), cols, rows, cx: G.W / 2, by, kx: G.W / 2, ky: h - 12, ks: clamp(h * .29 / 84, .5, 1.3) }; }
    const h = G.H - this.trayH, wide = G.W > h * 1.2, W = wide ? G.W * .56 : G.W, n = this.q.n, cols = Math.min(5, n), rows = Math.ceil(n / 5), top = G.top + this.btnR() * 2 + 8, bh = wide ? h - 20 : h * .6, s = Math.min((W - 30) / (cols * 118), (bh - (wide ? 30 : top)) / (rows * 128 + 20), .95); return { h, wide, s, cols, rows, cx: wide ? G.W * .68 : G.W / 2, by: wide ? h - 26 : h * .6, kx: wide ? G.W * .2 : G.W / 2, ky: wide ? h - 30 : h - 16, ks: clamp(Math.min(h * (wide ? .32 : .25), G.W * .34) / 100, .5, 1.3) };
  }
  spot(i) { const g = this.geo(), r = Math.floor(i / 5), inRow = Math.min(5, this.q.n - r * 5); return [g.cx + (i % 5 - (inRow - 1) / 2) * 118 * g.s, g.by - (g.rows - 1 - r) * 128 * g.s]; }
  slot(i) { const g = this.geo(); return [g.kx + (i % 5 - 2) * 32 * g.ks, g.ky - (i < 5 ? 46 : 8) * g.ks]; }
  tools() { return this.tiles([{ id: 'plus', act: () => this.add(), draw: (c, w, h) => { spr(c, 'carrot', 0, h * .34, Math.min(w, h) / 62 * .8); } }, { id: 'minus', act: () => { if (this.n > this.min) { this.n--; sfx.boing(); } else sfx.no(); }, draw: (c, w, h) => { const k = Math.min(w, h) / 62 * .55; spr(c, 'carrot', -w * .14, h * .28, k, { alpha: .8 }); path(c, 7, INK, [w * .1, 0], [w * .32, 0]); } }], () => this.check()); }
  add() { if (this.n >= 10) return sfx.no(); this.n++; sfx.count(this.n); this.pop = 1; }
  down(X, Y) { if (this.busy || this.q.show === 'da') return; const g = this.geo(); if (Math.abs(X - g.cx) < 300 * g.s && Y < g.by + 20 && this.q.show === 'kurz') { this.peek = 2.2; sfx.hop(); } }
  async check() {
    if (this.busy) return; this.busy = true; this.peek = 0; this.out = true; await this.wait(500); const k = Math.min(this.n, this.q.n); for (let i = 0; i < k; i++) { this.fed++; sfx.count(this.fed); await this.wait(k > 5 ? 190 : 280); }
    await this.wait(350); const g = this.geo(); if (this.judge(this.n).ok) return this.win(g.cx, g.by - 90 * g.s); this.miss(); await this.wait(1900); this.fed = 0; this.out = false; this.mood = 'smile'; this.busy = false; this.idle = 0; if (this.q.show === 'kurz') this.peek = 2.6;
  }
  update(dt) { this.pop = Math.max(0, (this.pop || 0) - dt * 4); this.peek = Math.max(0, this.peek - dt); const want = this.q.show === 'da' || this.out || this.peek > 0 || this.won ? 1 : 0; this.up = lerp(this.up, want, 1 - Math.exp(-dt * 9)); }
  hint(solve) { return !solve ? this.tool('plus') : this.tool(this.n < this.q.n ? 'plus' : this.n > this.q.n ? 'minus' : 'ok'); }
  draw(c) {
    const g = this.geo(), { s } = g; meadow(c, g.h * (g.wide ? .42 : .2));
    for (let i = 0; i < this.q.n; i++) { const hidden = this.q.show === 'zahl' && !this.out && !this.won; if (hidden) break; const [x, y] = this.spot(i), fed = i < this.fed; if (this.q.show !== 'da') oval(c, x, y, 52 * s, 15 * s, '#6b4a30'); c.save(); c.beginPath(); c.rect(x - 80 * s, y - 170 * s, 160 * s, 172 * s); c.clip(); const m = this.fed && !fed && this.mood === 'sad' ? 'sad' : fed ? 'joy' : 'smile'; spr(c, 'bunny-' + m, x, y + (1 - this.up) * 168 * s - (fed ? Math.abs(Math.sin(G.T * 8 + i)) * 8 * s : 0), s * .92); if (fed) spr(c, 'carrot', x + 34 * s, y - 4 * s, s * .9); c.restore(); }
    if (this.q.show === 'zahl' && !this.out && !this.won) { const k = clamp(s * 1.5, .7, 1.3), y = g.by; oval(c, g.cx, y, 150 * k, 78 * k, '#8fcb68'); oval(c, g.cx, y - 4 * k, 42 * k, 36 * k, '#6b4a30'); c.fillStyle = '#a4db7d'; c.fillRect(g.cx - 160 * k, y, 320 * k, 82 * k); path(c, 9 * k, '#a0744b', [g.cx + 96 * k, y], [g.cx + 96 * k, y - 90 * k]); box(c, g.cx + 56 * k, y - 150 * k, 80 * k, 74 * k, 12, PAPER, 4); if (this.q.teile) text(c, this.q.teile.join('+'), g.cx + 96 * k, y - 113 * k, 36 * k); else text(c, this.q.n, g.cx + 96 * k, y - 113 * k, 54 * k); spr(c, 'bunny-smile', g.cx, y + 2, .4 * k); }
    // Kiste mit zehn Fächern: Fünf sind auf einen Blick zu sehen
    const k = g.ks, kx = g.kx, ky = g.ky, left = this.n - this.fed; box(c, kx - 86 * k, ky - 84 * k, 172 * k, 84 * k, 10, '#dba466', 4); for (let i = 0; i < 10; i++) { const [x, y] = this.slot(i); box(c, x - 14 * k, y - 32 * k, 28 * k, 34 * k, 6, '#f6dcb4', 2); if (i < left) spr(c, 'carrot', x, y + 2 * k, k * .72 * (i === left - 1 ? 1 + this.pop * .3 : 1)); }
    const hx = g.wide ? kx + 128 * k : kx + 128 * k; petArt(c, 'igel', this.mood, Math.min(hx, G.W - 36), ky - this.hop(), .62 * k); if (!g.wide) drawFox(c, look(G.P), this.won ? 'joy' : 'smile', Math.max(36, kx - 128 * k), ky - this.hop(1), .6 * k);
    this.tray(c); if (this.won) { const p = this.panel(), y = p.y + p.h / 2; spr(c, 'carrot', p.cx - 34, y + 24, 1.1); text(c, this.q.n, p.cx + 26, y, 50); }
  }
}

/* ---------- Stimmt das? Der Igel hat schon Möhren geholt ---------- */
class StimmtKiste extends Hase {
  constructor(done, task) { super(done, task, 'stimmt', MACH.stimmt); }
  /** Ohne Lösung zeigt die Hand nur, was möglich ist: eine dazu, eine weg oder der Haken. */
  hint(solve) { return solve ? super.hint(true) : this.tool(['ok', 'plus', 'minus'][Math.floor(G.T / 2) % 3]); }
  draw(c) {
    super.draw(c); if (this.busy || this.won || this.mood === 'sad') return; const g = this.geo(), k = clamp(g.ks, .7, 1), x = Math.min(g.kx + 128 * g.ks, G.W - 36), y = g.ky - 84 * .62 * g.ks - 22 * k + Math.sin(G.T * 2) * 3, X = Math.min(x, G.W - 42 * k);
    poly(c, PAPER, 3, [X - 8 * k, y - 4], [X + 8 * k, y - 4], [x, y + 12 * k]); box(c, X - 38 * k, y - 42 * k, 76 * k, 40 * k, 12, PAPER, 3); path(c, 6 * k, '#35b36b', [X - 26 * k, y - 22 * k], [X - 18 * k, y - 13 * k], [X - 4 * k, y - 31 * k]); text(c, '?', X + 19 * k, y - 22 * k, 32 * k);
  }
}

/* ---------- Floß: Es fährt nur, wenn beide Seiten gleich schwer sind ---------- */
const WATER = .6;
class Raft extends Task {
  raft() { const h = G.H - this.trayH; return { h, w: Math.min(G.W * (G.phone ? .36 : .42), h * .85, 330), x: G.W / 2 + (this.won ? Math.max(0, G.T - this.won - 1) ** 2 * 260 : 0), y: h * (G.W > G.H ? .76 : .66) }; }
  water(c) { const g = this.raft(), y = g.y - 40; meadow(c, y * .75); c.fillStyle = '#3fb4c9'; c.fillRect(0, y, G.W, G.H); path(c, 7, '#7cc254', [0, y], [G.W, y]); waves(c, y + 24, g.h + 40); }
  deck(c, f) { const g = this.raft(); c.save(); c.translate(g.x, g.y + Math.sin(G.T * 1.5) * 2); c.rotate(this.lean || 0); f(g); for (let i = -4; i < 4; i++) box(c, i * g.w / 4 + 1, 0, g.w / 4 - 2, 24, 9, i % 2 ? '#c07a4a' : '#a5673f', 3); box(c, -5, -14, 10, 38, 4, '#ffd23f', 3); c.restore(); }
}
export class Floss extends Raft {
  constructor(done, task, kind = 'floss', make = floss) { super(kind, done, make, task); this.r = [...this.q.start]; this.still = 0; }
  get live() { return this.q.live; }
  tools() { return this.tiles(this.q.sizes.map(v => ({ id: 'v' + v, act: () => this.add(v), draw: (c, w, h) => this.thing(c, v, 0, h * .34, Math.min(w / 70, h / 84)) })), this.live ? null : () => this.check()); }
  thing(c, v, x, y, s) { if (!this.q.blocks) return spr(c, 'mouse-smile', x, y, s * .58); const a = 46 * s, h = a * (.55 + v * .11); box(c, x - a / 2, y - h, a, h, 7, ROD[v], 3); dot(c, x, y - h / 2, a * .27, PAPER); num(c, v, x, y - h / 2, a * .42); }
  add(v) { if (sum(this.r) + v > 12 || this.r.length > 9) return sfx.no(); this.r.push(v); sfx.count(sum(this.r)); this.still = 0; if (this.live && sum(this.r) > sum(this.q.left) && !this.over) { this.over = true; this.misses++; } }
  place(list, side, i) { const g = this.raft(), cols = this.q.blocks ? 3 : 3, s = Math.min(g.w / (cols * 64), (g.y - G.top - 30) / 330), r = Math.floor(i / cols), n = Math.min(cols, list.length - r * cols); let up = 0; if (this.q.blocks) { for (let j = i % cols; j < i; j += cols) up += 46 * s * (.55 + list[j] * .11) + 2; } else up = r * 52 * s; return [side * g.w * .52 + (i % cols - (Math.min(cols, this.q.blocks ? Math.min(cols, list.length) : n) - 1) / 2) * 62 * s, -up, s]; }
  down(X, Y) { if (this.busy) return; const g = this.raft(); for (let i = this.r.length - 1; i >= 0; i--) { const [x, y, s] = this.place(this.r, 1, i); if (Math.abs(X - g.x - x) < Math.max(24, 30 * s) && Y < g.y + y + 12 && Y > g.y + y - 62 * s) { if (i < this.q.start.length) return sfx.no(); this.r.splice(i, 1); sfx.boing(); this.still = 0; return; } } }
  get diff() { return this.judge(this.r).diff; }
  async check() { if (this.busy) return; this.busy = true; this.test = true; await this.wait(1100); if (!this.diff) { const g = this.raft(); return this.win(g.x, g.y - 60); } await this.fail(); this.test = false; }
  update(dt) { const show = this.live || this.test, t = show ? clamp(this.diff * .055, -.2, .2) : 0; this.lean = lerp(this.lean || 0, t + Math.sin(G.T * 1.2) * .006, 1 - Math.exp(-dt * 5)); if (this.live && !this.busy && !this.diff && (this.still += dt) > .8) { const g = this.raft(); this.win(g.x, g.y - 60); } }
  hint(solve) { const s = this.q.sizes, d = -this.diff; if (!solve) return this.tool('v' + s[Math.floor(G.T / 3) % s.length]); if (!d) return this.tool('ok') || null; const v = s.filter(v => canFill(d - v, s)).sort((a, b) => b - a)[0]; if (v) return this.tool('v' + v); const g = this.raft(), [x, y, k] = this.place(this.r, 1, this.r.length - 1); return { x: g.x + x, y: g.y + y - 20 * k }; }
  draw(c) {
    this.water(c); const g = this.raft(), tie = !this.live && !this.test && !this.won; if (tie) for (const x of [-1, 1]) { path(c, 9, '#a0744b', [g.x + x * g.w * 1.04, g.y + 50], [g.x + x * g.w * 1.04, g.y - 46]); path(c, 4, '#f6dcb4', [g.x + x * g.w * 1.04, g.y - 26], [g.x + x * g.w * .96, g.y + 8]); }
    this.deck(c, () => { this.q.left.forEach((v, i) => { const [x, y, s] = this.place(this.q.left, -1, i); this.thing(c, v, x, y - this.hop(i), s); }); this.r.forEach((v, i) => { const [x, y, s] = this.place(this.r, 1, i); this.thing(c, v, x, y - this.hop(i), s); }); });
    const s = clamp(g.h / 560, .5, .8); petArt(c, 'igel', this.mood, G.W - 76 * s, g.h - 6, s); drawFox(c, look(G.P), this.won ? 'joy' : 'smile', 66 * s, g.h - 6, s * .9);
    this.tray(c); if (this.won) { const t = this.q.blocks ? `${this.q.left.join(' + ')} = ${this.r.join(' + ')}` : `${sum(this.q.left)} = ${sum(this.r)}`; this.say(c, t); }
  }
}

/** Stimmt das? Auf dem Floß sitzen schon Mäuse auf beiden Seiten. Passt es, genügt der Haken. */
class StimmtFloss extends Floss {
  constructor(done, q) { super(done, { ...q, left: Array(q.n).fill(1), start: Array(q.da).fill(1), sizes: [1], live: false }, 'stimmt', MACH.stimmt); this.q.start = []; }
  get diff() { return this.judge(sum(this.r)).diff; }
  tools() { const [plus, ok] = super.tools(), minus = { id: 'minus', act: () => { if (this.r.length) { this.r.pop(); sfx.boing(); } else sfx.no(); }, draw: (c, w, h) => { const k = Math.min(w / 70, h / 84); c.globalAlpha = .8; this.thing(c, 1, -w * .12, h * .3, k * .8); c.globalAlpha = 1; path(c, 7, INK, [w * .14, 0], [w * .34, 0]); } }; return this.tiles([{ id: 'plus', act: plus.act, draw: (c, w, h) => this.thing(c, 1, 0, h * .34, Math.min(w / 70, h / 84)) }, minus], ok.act); }
  hint(solve) { return this.tool(solve ? ['plus', 'ok', 'minus'][Math.sign(this.diff) + 1] : ['ok', 'plus', 'minus'][Math.floor(G.T / 2) % 3]); }
  falsch() { return this.tool(this.diff ? 'ok' : 'plus'); }
  draw(c) { super.draw(c); if (this.busy || this.won) return; const g = this.raft(), x = g.x, y = g.y - g.h * .42 + Math.sin(G.T * 2) * 3; box(c, x - 38, y - 20, 76, 40, 12, PAPER, 3); path(c, 6, '#35b36b', [x - 26, y], [x - 18, y + 9], [x - 4, y - 9]); text(c, '?', x + 19, y, 32); }
}
/** Mal steht die Möhrenkiste da, mal das Floß. */
export function Stimmt(done, task) { const q = task || neu('stimmt'); return q.floss ? new StimmtFloss(done, q) : new StimmtKiste(done, q); }

/* ---------- Entdeckerort Bach: alle verschiedenen Brücken finden ---------- */
export class Bruecken extends Bach {
  constructor(done) { const F = G.P.found.bach; if (F.n > 4 && F.list.length >= ways(F.n)) F.list = []; super(done, { n: F.n, sizes: Array.from({ length: F.n }, (_, i) => i + 1), start: [] }); this.kind = 'bruecken'; this.F = F; this.mark = null; }
  get label() { return false; }
  lay(v) { if (v > this.q.n - sum(this.laid)) { super.lay(v); this.misses = 0; } else super.lay(v); }
  async full() {
    this.busy = true; const k = bridgeKey(this.laid), F = this.F, i = F.list.indexOf(k); await this.wait(350);
    if (i < 0) { F.list.push(k); save(); sfx.gift(); const [x, y, w] = this.cell(F.list.length - 1); burst(x + w / 2, y, 16); this.mark = { i: F.list.length - 1, t: 1 }; } else { sfx.boing(); this.mark = { i, t: 1, old: true }; }
    G.P.first.bruecken = 1; await this.wait(900); if (F.list.length < ways(F.n)) { this.laid = []; this.busy = false; this.idle = 0; return; }
    this.won = G.T; this.mood = 'joy'; sfx.win(); burst(G.W / 2, G.H * .4, 40, { v: 420 }); await this.wait(2600); const gold = F.n === 4 && !F.done; if (F.n < 5) { F.n++; F.list = []; } if (gold) F.done = true; save(); this.done(gold ? 'gold' : null);
  }
  cell(i) { const n = ways(this.q.n), left = this.btnR() * 2 + 24 + G.left, W = G.W - left - 14, cols = G.W > G.H ? Math.min(8, n) : Math.min(n > 8 ? 4 : 2, n), cw = Math.min(W / cols, 190), rows = Math.ceil(n / cols), ch = Math.min(40, (this.geo().y - 100) / rows), x = left + (i % cols) * cw, y = G.top + 16 + Math.floor(i / cols) * ch; return [x, y, cw - 8, ch - 8]; }
  hint(solve) { const s = this.q.sizes, rest = this.q.n - sum(this.laid); if (!solve) return super.hint(false); for (const all of fills(this.q.n, s)) if (!this.F.list.includes(bridgeKey(all)) && all.length > this.laid.length && this.laid.every((v, i) => v === all[i])) return this.tool('b' + all[this.laid.length]); return rest && this.laid.length ? (g => ({ x: g.x + (sum(this.laid) - .5) * g.u, y: g.y + g.t / 2 }))(this.geo()) : this.tool('b' + s[0]); }
  draw(c) { this.scene(c); this.friends(c); this.tray(c); if (this.mark) this.mark.t = Math.max(0, this.mark.t - .016); for (let i = 0; i < ways(this.q.n); i++) { const [x, y, w, h] = this.cell(i), b = this.F.list[i], j = this.mark?.i === i ? this.mark.t : 0; c.save(); c.translate(x + (this.mark?.old ? Math.sin(j * 30) * 6 * j : 0), y - (this.mark?.old ? 0 : j * 6)); box(c, 0, 0, w, h, 8, b ? '#fff4dc' : 'rgba(255,255,255,.45)', b ? 2.5 : 2); if (b) { let at = 5; const u = (w - 10) / this.q.n; for (const v of b.split('').map(Number)) { board(c, v, at, 5, u, h - 10); at += v * u; } } c.restore(); } }
}

/* ---------- Entdeckerort Floß: Weit außen zählt ein Frosch mehr ---------- */
export class Hebel extends Raft {
  constructor(done) { const F = G.P.found.hebel; super('hebel', done, null, F.i < HEBEL.length ? HEBEL[F.i] : hebelRandom()); this.F = F; this.on = []; this.still = 0; this.tries = 0; }
  sideW() { return 112; }
  tools() { return []; }
  seat(d) { return d * this.raft().w / 4.5; }
  down(X) { if (this.busy) return; const g = this.raft(), d = Math.round((X - g.x) / (g.w / 4.5)); if (d < 1 || d > 4) return; if (this.on.includes(d)) { this.on = this.on.filter(v => v !== d); sfx.boing(); } else { if (this.on.length >= this.q.k) this.on.shift(); this.on.push(d); sfx.count(d * 2); this.tries++; } this.still = 0; }
  get diff() { return this.judge(this.on).diff; }
  update(dt) { this.lean = lerp(this.lean || 0, clamp(this.diff * .045, -.2, .2) + Math.sin(G.T * 1.2) * .005, 1 - Math.exp(-dt * 5)); if (!this.busy && this.judge(this.on).ok && (this.still += dt) > .9) this.balanced(); }
  async balanced() { this.busy = true; this.won = G.T; this.mood = 'joy'; sfx.win(); const g = this.raft(), F = this.F; burst(g.x, g.y - 60, 30, { v: 360 }); G.P.first.hebel = 1; F.i++; const gold = F.i >= HEBEL.length && !F.done; if (gold) F.done = true; save(); await this.wait(2400); if (gold) return this.done('gold'); if (F.i < HEBEL.length) { this.q = HEBEL[F.i]; this.on = []; this.won = null; this.mood = 'smile'; this.busy = false; this.still = 0; this.idle = 0; this.tries = 0; } else this.done(null); }
  hint(solve) { const g = this.raft(); if (!solve && this.tries < 6) return { x: g.x + this.seat(1 + Math.floor(G.T / 2) % 4), y: g.y - 20 }; const ways = hebelWege(this.q), sol = ways.find(s => this.on.every(d => s.includes(d))) || ways[0], d = this.on.find(d => !sol.includes(d)) ?? sol.find(d => !this.on.includes(d)); return d ? { x: g.x + this.seat(d), y: g.y - 20 } : null; }
  draw(c) {
    this.water(c); const g = this.raft(), s = Math.min(g.w / 4.5 / 88, .62);
    this.deck(c, () => { for (const a of [-1, 1]) for (let d = 1; d <= 4; d++) { const x = a * this.seat(d); if (a > 0) { c.globalAlpha = this.on.includes(d) ? 0 : .55 + Math.sin(G.T * 3) * .15; oval(c, x, -8, g.w / 11, 9, PAPER); c.globalAlpha = 1; } for (let i = 0; i < d; i++) dot(c, x + (i - (d - 1) / 2) * Math.min(9, g.w / 32), 38, Math.min(4, g.w / 70), PAPER, 1.5); }
      const at = {}; for (const d of this.q.left) { const n = at[d] = (at[d] || 0) + 1; spr(c, 'frog-' + (this.won ? 'joy' : 'smile'), -this.seat(d), -(n - 1) * 84 * s - this.hop(n), s); } for (const d of this.on) spr(c, 'frog-' + (this.won ? 'joy' : 'smile'), this.seat(d), -this.hop(d), s); });
    const k = clamp(g.h / 560, .5, .8); petArt(c, 'igel', this.mood, G.W - 76 * k, g.h - 6, k); drawFox(c, look(G.P), this.won ? 'joy' : 'smile', 66 * k, g.h - 6, k * .9);
    this.tray(c); const p = this.panel(), n = this.q.k - this.on.length; for (let i = 0; i < n; i++) spr(c, 'frog-smile', p.cx + (G.phone ? 0 : (i - (n - 1) / 2) * 84), p.y + p.h / 2 + 30 + (G.phone ? (i - (n - 1) / 2) * 90 : 0), .62); const m = HEBEL.length; for (let i = 0; i < m; i++) dot(c, p.cx + (i - (m - 1) / 2) * (G.phone ? 18 : 24), p.y + p.h - 3, 6, i < this.F.i ? '#ffd23f' : '#e6dcc8', 2);
  }
}
