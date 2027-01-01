// Baustelle: ein Haus aus Blöcken nach Bild oder Plan bauen. Farben zur Auswahl gibt es nur, wenn das Bild verschiedene zeigt. Dann zählen sie auch.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, Puzzle, box, burst, clamp, lerp, look, okBtn, path, sky, text } from './core.js';
import { baue, cubes, turned } from './logic.js';
import { FARBEN, cubesArt, hammer, iso, pickCube, planArt } from './things.js';
export class Cubes extends Puzzle {
  constructor(done, task) { super('cubes', done); this.q = this.task(cubes, task); this.h = this.q.h.map(r => r.map(() => 0)); this.tint = this.q.h.map(r => r.map(() => [])); this.farbe = 0; this.hammer = false; this.marks = null; this.roof = 0; this.wob = 0; this.ruf = 0; this.schlag = null; }
  geo() {
    const h = G.H - this.trayH, wide = G.W > h * 1.15, t = this.q, n = (t.w + t.d) / 2, tall = t.d * .5 + t.w * .5 + t.top * .9 + .9, top = G.top + 10;
    const card = wide ? { x: 24 + G.left + this.btnR() * 2, y: top, w: G.W * (G.phone ? (t.plan === 'zahlen' ? .44 : .38) : .34), h: Math.min(h - (G.phone ? 20 : 30), G.W * (G.phone ? .44 : .34)) } : { x: this.btnR() * 2 + 26, y: top, w: G.W - this.btnR() * 2 - 44, h: h * .36 };
    const flat = t.plan === 'zahlen', plan = flat ? Math.min(card.w / (2 * n + 1.2), card.h / (n + 1.6)) : Math.min(card.w / (2 * n + .6), card.h / tall), S = wide ? { x: card.x + card.w, w: G.W - card.x - card.w, y: 20, h: h - 20 } : { x: 0, w: G.W, y: card.y + card.h, h: h - card.y - card.h }, a = Math.min(S.w * (wide ? .8 : .86) / (2 * n), (S.h - 20) / tall, 92);
    return { card, pa: plan, px: card.x + card.w / 2, py: flat ? card.y + card.h / 2 + plan * .3 : card.y + card.h - (t.w + t.d) / 4 * plan - plan * .35, a, x: S.x + S.w / 2, y: S.y + S.h - (t.w + t.d) / 4 * a - 14, ground: wide ? h * .5 : S.y + S.h * .35, wide };
  }
  sideW() { return 118; }
  get bunt() { return this.q.farben > 1; }
  /** Die Farben aus dem Bild, sonst ein roter Block. Darunter Hammer und Haken. */
  tools() {
    const p = this.panel(), f = Math.max(1, this.q.farben), cols = G.phone ? 1 : f + 2, rows = (f + 2) / cols, w = Math.min(p.w / cols, G.phone ? 99 : 92), h = Math.min(p.h / rows, 92), at = i => ({ x: p.cx + (i % cols - (cols - 1) / 2) * w, y: p.y + p.h / 2 + (Math.floor(i / cols) - (rows - 1) / 2) * h }), s = { w: w - 8, h: h - 8 };
    const key = (id, i, on, act, art) => ({ id, ...at(i), ...s, act, draw: c => { box(c, -s.w / 2, -s.h / 2, s.w, s.h, 14, on ? '#ffe27a' : '#f3e6cc', on ? 5 : 2); art(c); } });
    return [...FARBEN.slice(0, f).map((_, i) => key('farbe' + i, i, !this.hammer && this.farbe === i, () => { this.farbe = i; this.hammer = false; }, c => { const a = Math.min(s.h * .42, s.w * .36); c.translate(0, a * .45); cubesArt(c, [[1]], a, { floor: false, tint: [[[i]]], line: 2 }); })),
      key('hammer', f, this.hammer, () => { this.hammer = !this.hammer; }, c => { const k = Math.min(s.w, s.h) / 86 * (1 + Math.sin(this.ruf * 20) * .15 * this.ruf); c.scale(k, k); hammer(c); }), { ...okBtn(at(f + 1).x, at(f + 1).y, Math.min(s.w, s.h) / 2, () => this.check()) }];
  }
  /** Ein Tipp auf ein Feld setzt einen Block in der gewählten Farbe obendrauf. Mit dem Hammer nimmt er den obersten weg. */
  down(X, Y) {
    if (this.busy) return; const g = this.geo(), p = pickCube(this.h, g.a, X - g.x, Y - g.y); if (!p) return; const [x, y] = p; this.marks = null;
    if (this.hammer) { if (!this.h[y][x]) return sfx.tap(); const [a, b] = iso(x, y, this.h[y][x], this.q.w, this.q.d, g.a), f = this.tint[y][x].pop(); this.h[y][x]--; sfx.boing(); burst(g.x + a, g.y + b, 9, { cols: [FARBEN[f][0], FARBEN[f][1]], v: 190, life: .6 }); this.schlag = { t: 0, x: g.x + a, y: g.y + b }; return; }
    // Höher geht es nicht: Der Hammer wackelt und zeigt, womit man etwas wegnimmt.
    if (this.h[y][x] >= this.q.top) { this.ruf = 1; sfx.no(); } else { this.h[y][x]++; this.tint[y][x].push(this.farbe); sfx.count(this.h[y][x] * 2); }
  }
  /** Steckt im Turm ein Block in der falschen Farbe? */
  falsch(x, y) { return this.bunt && this.tint[y][x].some((f, z) => f !== z % 3); }
  async check() {
    if (this.busy) return; const q = this.q; this.busy = true;
    if (!this.judge({ h: this.h, t: this.tint }).ok) { this.miss(); this.wob = 1; const two = this.misses >= 2; this.marks = (x, y) => this.h[y][x] === q.h[y][x] && !this.falsch(x, y) ? (this.h[y][x] ? 'ok' : null) : two || this.falsch(x, y) ? (this.h[y][x] < q.h[y][x] && !this.falsch(x, y) ? 'auf' : 'ab') : null; await this.wait(1100); this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.marks = null; this.won = G.T; this.mood = 'joy'; baue(G.P, q.h, this.tint); this.solvedNow(); sfx.win(); const g = this.geo(); burst(g.x, g.y - g.a, 34, { v: 380 }); await this.wait(2600); this.done('cubes');
  }
  update(dt) { this.wob = Math.max(0, this.wob - dt); this.ruf = Math.max(0, this.ruf - dt); if (this.schlag && (this.schlag.t += dt) > .35) this.schlag = null; if (this.won) this.roof = Math.min(1, this.roof + dt * 2); }
  hint(solve) { const g = this.geo(), q = this.q, frei = (x, y) => { const [X, Y] = iso(x, y, this.h[y][x], q.w, q.d, g.a); for (const [u, v] of [[0, 0], [-.5, 0], [.5, 0], [0, -.3], [0, .3], [-.8, 0], [.8, 0], [-.5, .5], [.5, .5]]) { const p = pickCube(this.h, g.a, X + u * g.a, Y + v * g.a); if (p && p[0] === x && p[1] === y) return { x: g.x + X + u * g.a, y: g.y + Y + v * g.a }; } return null; },
      // Ein Turm davor kann das Feld verdecken. Dann zeigt die Hand auf eine freie Stelle, und wenn es keine gibt, kommt zuerst der vordere Turm weg
      at = (x, y) => { const p = frei(x, y); if (p) return p; if (!this.hammer) return on('hammer'); const [X, Y] = iso(x, y, this.h[y][x], q.w, q.d, g.a); return { x: g.x + X, y: g.y + Y }; }, on = id => { const b = this.tools().find(b => b.id === id); return { x: b.x, y: b.y }; };
    if (!solve) return at(Math.floor(G.T / 3) % q.w, 0); for (let y = 0; y < q.d; y++) for (let x = 0; x < q.w; x++) { const d = this.falsch(x, y) ? -1 : q.h[y][x] - this.h[y][x], f = this.bunt ? this.h[y][x] % 3 : 0; if (!d) continue; if (d < 0) return this.hammer ? at(x, y) : on('hammer'); if (!frei(x, y)) return at(x, y); return this.hammer || this.farbe !== f ? on('farbe' + f) : at(x, y); } return on('ok'); }
  draw(c) {
    const g = this.geo(), q = this.q, s = clamp(g.a / 70, .45, .9); sky(c); spr(c, 'cloud', (G.T * 8 + G.W * .5) % (G.W + 240) - 120, g.ground * .3, .8);
    c.fillStyle = '#a4db7d'; c.fillRect(0, g.ground, G.W, G.H); c.fillStyle = '#8fcb68'; for (let i = 0; i < 24; i++) c.fillRect((i * 211) % G.W, g.ground + 20 + (i * 83) % Math.max(20, G.H - g.ground), 12, 4);
    box(c, g.card.x, g.card.y, g.card.w, g.card.h, 20, '#dff1fb', 4); c.save(); c.translate(g.px, g.py); const tree = [-.95, -.95], right = [q.d - .05, -.95];
    if (q.plan === 'bild') cubesArt(c, q.h, g.pa, { line: 2 }); else planArt(c, q.turn ? turned(q.h) : q.h, g.pa * (q.turn ? .78 : .92), q.turn ? right : tree); c.restore();
    const by = g.y + g.a * .2, side = Math.min(g.x - 20, (q.w + q.d) / 2 * g.a + 44 * s), hop = this.won ? Math.abs(Math.sin(G.T * 8)) * 16 : 0;
    c.save(); c.translate(g.x + Math.sin(this.wob * 34) * this.wob * 9, g.y); cubesArt(c, this.h, g.a, { tint: this.tint, mark: this.marks, roof: !!this.won, grow: this.roof, tree: q.plan === 'zahlen' ? tree : null }); c.restore();
    spr(c, 'bear-' + this.mood, Math.max(g.x - side, g.wide ? 60 : 50 * s), by + 20 - hop, s * .9); drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', Math.min(g.x + side, G.W - 38), by + 20 - hop, s * .9);
    if (this.schlag) { const s = this.schlag, k = g.a / 46; c.save(); c.translate(s.x + 20 * k, s.y - 24 * k); c.scale(k, k); c.rotate(-.9 + Math.sin(Math.min(1, s.t / .2) * Math.PI / 2) * .9 - .6); hammer(c); c.restore(); }
    this.tray(c); if (this.won) { const p = this.panel(), y = p.y + p.h * (G.phone ? .3 : .5), a = Math.min(34, p.h * .26, p.w * .22); c.save(); c.translate(p.cx - a * 1.2, y + a * .3); cubesArt(c, [[1]], a, { floor: false }); c.restore(); text(c, q.n, p.cx + a * 1.1, y, a * 1.9); }
  }
}
