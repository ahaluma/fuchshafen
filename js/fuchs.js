// Spielweise aus Fuchsinseln: Der Fuchs steht in der Landschaft, unten liegen die Teile. Jedes Teil lässt sich antippen oder ziehen,
// und jeder Zug wird gleich geprüft. Aufgaben, die es dort gibt, sehen hier genauso aus und werden genauso bedient.
import { drawFox, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Puzzle, clamp, ease, lerp, look, size } from './core.js';
const TAU = Math.PI * 2;
const vgrad = (c, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
export const near = (o, tx, ty, dt, k = 14) => { const q = 1 - Math.exp(-dt * k); o.x += (tx - o.x) * q; o.y += (ty - o.y) * q; };
/** Kulissen aus Fuchsinseln. */
export const KULISSE = {
  wald: { sky: ['#6fc8f2', '#fdf0cf'], hills: ['#9bd8c4', '#6cc3a4'], cliff: '#b98a5e', line: '#a0744b', grass: '#58b368', trees: ['pine', 'tree', 'tree2', 'pine'] },
  regenwald: { sky: ['#8fd6d2', '#fdf3c4'], hills: ['#7cc88f', '#4aa86c'], cliff: '#8f7048', line: '#775b38', grass: '#3da866', trees: ['jungle', 'palm', 'jungle', 'jungle'] },
};
export class Fuchs extends Puzzle {
  /** q.fi ist die feinere Stufe aus Fuchsinseln. Nach ihr richten sich die Hilfen im Bild. */
  constructor(kind, done, q, scene = KULISSE.wald) { super(kind, done); this.task = this.q = super.task(null, q); this.stufe = this.level; this.level = this.q.fi ?? 0; this.look = scene; this.first = !G.P.first[kind]; this.shownFor = 0; this.fox = { x: 0, y: 0, hop: 0 }; }
  result() { return { ...super.result(), l: this.stufe, shown: this.helped }; }
  sideW() { return 0; }
  buttons() { return this.won ? [] : [this.corner('bHome', () => this.quit())]; }
  tick(dt) { super.tick(dt); if (!this.won && this.help() && this.reveals()) this.shownFor += dt; }
  /** Wie lange das Kind in Ruhe überlegen darf, bevor die Hand erscheint. */
  patience() { return this.first ? 2.5 : this.misses >= 2 ? 4 : 8 + 8 * Math.max(0, this.stufe - 1); }
  /** Verrät die Hand gerade die Lösung? Dann zählt die Aufgabe nicht als selbst gelöst. */
  reveals() { return this.first || this.misses >= 2 || this.idle > this.patience() + 20; }
  /** Was die Hand bewegt: die Lösung `right` oder, solange sie nur die Bewegung zeigt, reihum jedes Teil aus `list`. */
  demo(list, right) { return this.reveals() || list.length < 2 && list[0] === right ? right : list.length > 1 ? list[Math.floor(G.T / 2.2) % list.length] : null; }
  get helped() { return this.shownFor > 1; }
  help() { return !this.won && this.idle > this.patience() && !this.busy && !this.drag; }
  miss() { this.misses++; this.mood = 'oh'; }
  async finish() { this.busy = true; this.won = true; this.solvedNow(); await this.wait(1100); this.done(this.kind); }
  /** Die Hand zeichnet hier jede Aufgabe selbst. Oben bleibt nur die Zahl der Sterne. */
  hand(c) { this.sterne(c); }
  /** Kulisse mit Schlucht zwischen gx und gx + gap, mit `solid` als durchgehender Boden. */
  paint(gx, gap, gy, solid = false) {
    const { W, H } = G, K = this.look, d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'); cv.width = W * d; cv.height = H * d; const c = cv.getContext('2d'); c.scale(d, d);
    c.fillStyle = vgrad(c, H, ...K.sky); c.fillRect(0, 0, W, H); if (!K.sea) { c.fillStyle = '#fff4b8'; c.beginPath(); c.arc(W * .82, H * .16, Math.min(W, H) * .075, 0, TAU); c.fill(); }
    if (K.space) for (let i = 0; i < 70; i++) { c.globalAlpha = .4 + i % 4 * .15; c.fillStyle = '#fff'; c.beginPath(); c.arc(i * 137.5 % W, i * 83.7 % (gy * .9), 1 + i % 3 * .6, 0, TAU); c.fill(); } c.globalAlpha = 1;
    const hill = (col, a, b) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, gy - a); c.bezierCurveTo(W * .2, gy - b, W * .35, gy - b, W * .5, gy - a * .6); c.bezierCurveTo(W * .65, gy + 20, W * .8, gy - b * 1.1, W, gy - a * 1.6); c.lineTo(W, H); c.lineTo(0, H); c.fill(); };
    hill(K.hills[0], H * .1, H * .24); hill(K.hills[1], H * .03, H * .12);
    if (solid) { const s = size(); c.fillStyle = K.cliff; c.fillRect(0, gy, W, H - gy); c.fillStyle = K.line; c.fillRect(0, gy + H * .09, W, 6); c.fillStyle = K.grass; c.fillRect(0, gy - 5, W, H * .035 + 6); spr(c, K.trees[0], W * .06, gy, 1.1 * s); return cv; }
    const sea = gy + H * .2; c.fillStyle = K.sea ? '#1b6791' : '#35b0c6'; c.fillRect(0, sea, W, H - sea); const s = size();
    const cliff = (a, b, e, dir) => { c.fillStyle = K.cliff; c.beginPath(); c.moveTo(a, gy); c.lineTo(e, gy); c.lineTo(e - 12 * dir, gy + H * .12); c.lineTo(e - 3 * dir, gy + H * .2); c.lineTo(e - 20 * dir, H); c.lineTo(a, H); c.fill(); c.fillStyle = K.line; c.fillRect(Math.min(a, e - 12 * dir), gy + H * .09, Math.abs(e - 12 * dir - a), 6); c.fillStyle = K.grass; rr(c, Math.min(a, e) - (dir > 0 ? 20 : 0), gy - 5, Math.abs(e - a) + 20, H * .035 + 6, 8); c.fill(); };
    cliff(0, 0, gx, 1); cliff(W, 0, gx + gap, -1);
    spr(c, K.trees[0], gx * .1, gy, 1.1 * s); spr(c, K.trees[1], W - gx * .12, gy, 1.25 * s); if (gx > 200) { spr(c, K.trees[2], gx * .3, gy, 1.2 * s); spr(c, K.trees[3], W - gx * .32, gy, s); }
    return cv;
  }
  /** Zeigt mit Hand und Glühwürmchen den nächsten Handgriff. */
  guide(ctx, a, b) {
    const k = (G.T % 2.2) / 2.2, q = ease(clamp((k - .2) / .5, 0, 1)), x = lerp(a.x, b.x, q), y = lerp(a.y, b.y, q), s = size();
    if (a.ghost && k > .2 && k < .85) { ctx.globalAlpha = .55; a.ghost(x, y); ctx.globalAlpha = 1; }
    spr(ctx, 'fly', x - 26 * s, y - 40 * s + Math.sin(G.T * 6) * 5, .8 * s);
    spr(ctx, 'hand', x, y, (k > .15 && k < .85 ? .8 : .95) * s, { alpha: k > .92 ? (1 - k) * 12 : 1 });
  }
  /** Auswahl unten: gleich breite Felder, so viele Zeilen wie nötig. */
  slots(n, w, h) {
    const { W, H } = G, max = Math.min(W - 24 - G.left - G.right, 920), per = Math.max(1, Math.floor((max - 18) / (w + 14))), rows = Math.ceil(n / per), th = rows * (h + 14) + 14, ty = H - G.bottom - th - 10;
    return { th, ty, tx: (W - max) / 2, tw: max, at: Array.from({ length: n }, (_, i) => { const row = Math.floor(i / per), c = Math.min(per, n - row * per); return { x: W / 2 + (i % per - (c - 1) / 2) * (w + 14), y: ty + 14 + row * (h + 14) + h / 2 }; }) };
  }
  drawTray(ctx, L) { ctx.save(); ctx.shadowColor = 'rgba(11,53,80,.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; rr(ctx, L.tx, L.ty, L.tw, L.th, 30); ctx.fillStyle = 'rgba(255,250,240,.96)'; ctx.fill(); ctx.restore(); }
  drawSky(ctx) { const { W, H, T } = G, s = size(); const B = this.bg; if (G.ox) ctx.drawImage(B, 0, 0, 2, B.height, -G.ox, 0, G.ox + 1, H); if (G.ir) ctx.drawImage(B, B.width - 2, 0, 2, B.height, W - 1, 0, G.ir + 1, H); ctx.drawImage(B, 0, 0, W, H); if (this.look.space) return; if (this.look.sea) return air(ctx); spr(ctx, 'cloud', (T * 9 + W * .2) % (W + 200) - 100, H * .16, s); spr(ctx, 'cloud', (T * 6 + W * .75) % (W + 200) - 100, H * .09, .7 * s); }
  drawFox(ctx) { const s = size(), f = this.fox, shake = this.wet > G.T ? Math.sin(G.T * 50) * .12 : 0; drawFox(ctx, look(G.P), this.mood, f.x, f.y - f.hop, .92 * s, { rot: shake, sy: 1 + Math.sin(G.T * 3) * .015 }); }
  async glide(x, y, ms, hop) { const a = this.fox.x, b = this.fox.y, n = Math.max(1, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { this.fox.x = lerp(a, x, i / n); this.fox.y = lerp(b, y, i / n); this.fox.hop = Math.sin(i / n * Math.PI) * hop; await this.wait(16); } this.fox.hop = 0; }
  async walk(x) { const n = Math.max(1, Math.round(Math.abs(x - this.fox.x) / (34 * size()))), a = this.fox.x; for (let i = 1; i <= n; i++) { sfx.hop(); await this.glide(lerp(a, x, i / n), this.fox.y, 130, 12); } }
  move(x, y) { const d = this.drag; if (!d) return; if (Math.hypot(x - d.x, y - d.y) > 10) d.moved = true; if (d.moved) { d.r.x = x - d.ox; d.r.y = y - d.oy; } }
  grab(r, x, y) { this.drag = { r, x, y, ox: x - r.x, oy: y - r.y, moved: false }; sfx.pick(); }
}
