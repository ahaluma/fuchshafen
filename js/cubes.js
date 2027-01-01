// Baustelle: ein Haus aus Würfeln nach Bild oder Plan bauen.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, Puzzle, box, burst, clamp, lerp, look, okBtn, path, sky, text } from './core.js';
import { cubes, turned } from './logic.js';
import { cubesArt, iso, pickCube, planArt } from './things.js';
export class Cubes extends Puzzle {
  constructor(done, task) { super('cubes', done); this.q = this.task(cubes, task); this.h = this.q.h.map(r => r.map(() => 0)); this.marks = null; this.roof = 0; this.wob = 0; }
  geo() {
    const h = G.H - this.trayH, wide = G.W > h * 1.15, t = this.q, n = (t.w + t.d) / 2, tall = t.d * .5 + t.w * .5 + t.top * .9 + .9, top = G.top + 10;
    const card = wide ? { x: 24 + G.left + this.btnR() * 2, y: top, w: G.W * (G.phone ? (t.plan === 'zahlen' ? .44 : .38) : .34), h: Math.min(h - (G.phone ? 20 : 30), G.W * (G.phone ? .44 : .34)) } : { x: this.btnR() * 2 + 26, y: top, w: G.W - this.btnR() * 2 - 44, h: h * .36 };
    const flat = t.plan === 'zahlen', plan = flat ? Math.min(card.w / (2 * n + 1.2), card.h / (n + 1.6)) : Math.min(card.w / (2 * n + .6), card.h / tall), S = wide ? { x: card.x + card.w, w: G.W - card.x - card.w, y: 20, h: h - 20 } : { x: 0, w: G.W, y: card.y + card.h, h: h - card.y - card.h }, a = Math.min(S.w * (wide ? .8 : .86) / (2 * n), (S.h - 20) / tall, 92);
    return { card, pa: plan, px: card.x + card.w / 2, py: flat ? card.y + card.h / 2 + plan * .3 : card.y + card.h - (t.w + t.d) / 4 * plan - plan * .35, a, x: S.x + S.w / 2, y: S.y + S.h - (t.w + t.d) / 4 * a - 14, ground: wide ? h * .5 : S.y + S.h * .35, wide };
  }
  sideW() { return 104; }
  tools() { const p = this.panel(), r = Math.min(p.h / 2, 46, p.w / 2); return [okBtn(p.cx, G.phone ? p.y + p.h - r : p.y + p.h / 2, r, () => this.check())]; }
  /** Eine einzige Geste: Jeder Tipp auf ein Feld baut höher, nach dem höchsten Stand ist es wieder leer. */
  down(X, Y) {
    if (this.busy) return; const g = this.geo(), p = pickCube(this.h, g.a, X - g.x, Y - g.y); if (!p) return; const [x, y] = p; this.marks = null;
    if (this.h[y][x] >= this.q.top) { this.h[y][x] = 0; sfx.boing(); } else { this.h[y][x]++; sfx.count(this.h[y][x] * 2); }
  }
  async check() {
    if (this.busy) return; const q = this.q; this.busy = true;
    if (!this.judge(this.h).ok) { this.miss(); this.wob = 1; const two = this.misses >= 2; this.marks = (x, y) => this.h[y][x] === q.h[y][x] ? (this.h[y][x] ? 'ok' : null) : two ? (this.h[y][x] < q.h[y][x] ? 'auf' : 'ab') : null; await this.wait(1100); this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.marks = null; this.won = G.T; this.mood = 'joy'; G.P.homes = [...G.P.homes, q.h].slice(-4); this.solvedNow(); sfx.win(); const g = this.geo(); burst(g.x, g.y - g.a, 34, { v: 380 }); await this.wait(2600); this.done('cubes');
  }
  update(dt) { this.wob = Math.max(0, this.wob - dt); if (this.won) this.roof = Math.min(1, this.roof + dt * 2); }
  hint(solve) { const g = this.geo(), q = this.q, at = (x, y) => { const [X, Y] = iso(x, y, this.h[y][x], q.w, q.d, g.a); return { x: g.x + X, y: g.y + Y }; }, b = this.tools()[0];
    if (!solve) return at(Math.floor(G.T / 3) % q.w, 0); for (let y = 0; y < q.d; y++) for (let x = 0; x < q.w; x++) { const d = q.h[y][x] - this.h[y][x]; if (d) return at(x, y); } return { x: b.x, y: b.y }; }
  draw(c) {
    const g = this.geo(), q = this.q, s = clamp(g.a / 70, .45, .9); sky(c); spr(c, 'cloud', (G.T * 8 + G.W * .5) % (G.W + 240) - 120, g.ground * .3, .8);
    c.fillStyle = '#a4db7d'; c.fillRect(0, g.ground, G.W, G.H); c.fillStyle = '#8fcb68'; for (let i = 0; i < 24; i++) c.fillRect((i * 211) % G.W, g.ground + 20 + (i * 83) % Math.max(20, G.H - g.ground), 12, 4);
    box(c, g.card.x, g.card.y, g.card.w, g.card.h, 20, '#dff1fb', 4); c.save(); c.translate(g.px, g.py); const tree = [-.95, -.95], right = [q.d - .05, -.95];
    if (q.plan === 'bild') cubesArt(c, q.h, g.pa, { line: 2 }); else planArt(c, q.turn ? turned(q.h) : q.h, g.pa * (q.turn ? .78 : .92), q.turn ? right : tree); c.restore();
    const by = g.y + g.a * .2, side = Math.min(g.x - 20, (q.w + q.d) / 2 * g.a + 44 * s), hop = this.won ? Math.abs(Math.sin(G.T * 8)) * 16 : 0;
    c.save(); c.translate(g.x + Math.sin(this.wob * 34) * this.wob * 9, g.y); cubesArt(c, this.h, g.a, { mark: this.marks, roof: !!this.won, grow: this.roof, tree: q.plan === 'zahlen' ? tree : null }); c.restore();
    spr(c, 'bear-' + this.mood, Math.max(g.x - side, g.wide ? 60 : 50 * s), by + 20 - hop, s * .9); drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', Math.min(g.x + side, G.W - 38), by + 20 - hop, s * .9);
    this.tray(c); if (this.won) { const p = this.panel(), y = p.y + p.h * (G.phone ? .3 : .5), a = Math.min(34, p.h * .26, p.w * .22); c.save(); c.translate(p.cx - a * 1.2, y + a * .3); cubesArt(c, [[1]], a, { floor: false }); c.restore(); text(c, q.n, p.cx + a * 1.1, y, a * 1.9); }
  }
}
