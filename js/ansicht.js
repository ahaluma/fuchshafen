// Bauinsel: Wie sieht das Würfelhaus von einer Seite aus? Der Fuchs steht dort, wo man hinschaut.
import { drawFox, spr } from './art.js';
import { G, INK, PAPER, box, look, oval, path, poly } from './core.js';
import { FARBEN, cubesArt } from './things.js';
import { meadow } from './task.js';
import { Wahl } from './wald.js';
const BAER = 'bear', GRAU = FARBEN[1];
/** Umriss aus Quadraten, Mitte bei 0,0. bunt: jedes Stockwerk hat seine Farbe wie im Haus. */
export function umriss(c, a, w, h, bunt) { const top = Math.max(3, ...a), s = Math.min(w / a.length, h / top), y = s * top / 2; path(c, 3, INK, [-s * a.length / 2 - 5, y], [s * a.length / 2 + 5, y]); a.forEach((n, x) => { for (let z = 0; z < n; z++) box(c, (x - a.length / 2) * s, y - (z + 1) * s, s, s, 2, bunt ? FARBEN[z % 3][0] : GRAU[0], 2.5); }); }
export class Ansicht extends Wahl {
  constructor(done, task) { super('ansicht', done, task); }
  karte(c, v, w, h) { umriss(c, v, w * .78, h * .8, this.q.bunt); }
  /** Blickrichtung: von links vorne oder von rechts vorne. */
  geo() { const f = this.feld(), { h } = this.q, n = h.length + h[0].length, a = Math.min(f.w * .6 / n, f.h * .9 / (n / 2 + Math.max(...h.flat()) * .9 + .6), 58); return { f, a, x: f.cx + f.w * .04, y: f.y + f.h - a * n / 4 - 16, d: this.q.seite === 'l' ? -1 : 1 }; }
  ort() { const g = this.geo(); return [g.x, g.y - g.a]; }
  draw(c) {
    const g = this.geo(), { a, x, y, d } = g, q = this.q, n = q.h.length, m = q.h[0].length; meadow(c, G.H * .45); oval(c, x, y, (n + m) * a * .62, (n + m) * a * .34, '#8fcb68'); c.save(); c.translate(x, y); cubesArt(c, q.h, a, { tint: q.bunt ? null : q.h.map(r => r.map(k => Array(k).fill(1))) }); c.restore();
    const X = x + d * ((n + m) * a * .25 + a * .6), Y = y + (n + m) * a * .125 + a * .3, k = Math.min(1, a / 44), P = (u, v) => [X - d * (u * .89 - v * .45) * k, Y - (u * .45 + v * .89) * k]; poly(c, '#ffd23f', 4, P(0, -9), P(34, -9), P(34, -22), P(62, 0), P(34, 22), P(34, 9), P(0, 9)); const s = Math.min(.8, g.f.h / 430), fx = Math.max(56 * s + 4, Math.min(G.W - 50 * s, X + d * 44 * k)), fy = Math.min(G.H - this.trayH - 6, Y + 62 * k); drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', fx, fy - this.hop(), s * .8, { flip: -d });
    spr(c, BAER + '-' + this.mood, d < 0 ? G.W - 62 * s : Math.max(64 * s, this.btnR()), G.H - this.trayH - 8 - this.hop(1), s * .9); if (this.won) { const w = Math.min(130, g.f.w * .28), X = d < 0 ? g.f.x + g.f.w - w * .6 : g.f.x + w * .5; box(c, X - w / 2, g.f.y, w, w * .8, 12, PAPER, 4); c.save(); c.translate(X, g.f.y + w * .4); umriss(c, this.antwort, w * .8, w * .62, q.bunt); c.restore(); } this.tray(c);
  }
}
export const ORTE_BAU = {
  cubes: { art: c => { c.save(); c.translate(0, -22); cubesArt(c, [[2, 1], [1, 0]], 36); c.restore(); }, zeichen: c => { c.save(); c.translate(0, -36); cubesArt(c, [[2, 1]], 17, { floor: false, line: 2 }); c.restore(); } },
  ansicht: { art: c => { for (const x of [-52, 46]) path(c, 8, '#a0744b', [x, 0], [x * .8, -118]); box(c, -66, -120, 132, 90, 9, PAPER, 5); c.save(); c.translate(0, -74); umriss(c, [3, 1, 2], 90, 66, true); c.restore(); }, zeichen: c => { c.beginPath(); c.ellipse(0, -43, 27, 16, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); oval(c, 0, -43, 11, 11, '#3f8efc'); oval(c, 0, -43, 5, 5, INK); } },
};
