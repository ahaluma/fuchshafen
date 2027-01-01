// Spiegelinsel: Dinge verwandeln, aus slides&ice. Jede Maschine ändert Farbe, Form oder Größe.
import { G, INK, PAPER, box, clamp, dot, lerp, path, poly, text } from './core.js';
import { wandle } from './logic.js';
import { form } from './spiegel.js';
import { meadow } from './task.js';
import { Wahl } from './wald.js';
const COL = ['#ff6b5e', '#5aa9ff', '#ffd23f', '#7ed957'];
const ding = (c, d, r) => form(c, d.k, r * (d.g ? 1 : .55), COL[d.f], Math.max(2.5, r * .1));
/** Zeichen einer Maschine: Farbtopf, leere Form, großer oder kleiner Kreis. Ohne Angabe ein Fragezeichen. */
function regel(c, m, r) {
  if (!m) return text(c, '?', 0, 0, r * 1.7); if (m.f !== undefined) { c.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * 6.283, q = r * (.8 + .16 * Math.sin(a * 5)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fillStyle = COL[m.f]; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); return; }
  if (m.k) return form(c, m.k, r * .9, '#fff', 4); const a = m.g ? .35 : .8, b = m.g ? .8 : .35; dot(c, -r * .62, 0, r * a * .7, '#c3d0e4', 3); dot(c, r * .62, 0, r * b * .7, '#c3d0e4', 3); path(c, 3.5, INK, [-r * .1, -r * .16], [r * .08, 0], [-r * .1, r * .16]);
}
/** Kasten mit Trichter und Zeichen, Mitte unten bei x,y. */
function maschine(c, x, y, s, m, an) { c.save(); c.translate(x, y); if (an) c.rotate(Math.sin(G.T * 40) * .02); c.scale(s, s); box(c, -46, -92, 92, 92, 13, '#b9a2e6', 4); box(c, -34, -80, 68, 62, 10, PAPER, 3); c.save(); c.translate(0, -49); regel(c, m, 22); c.restore(); for (const d of [-1, 1]) dot(c, d * 32, 0, 8, '#ffd23f', 3); c.restore(); }
export class Wandel extends Wahl {
  constructor(done, task) { super('wandel', done, task); this.t = 0; }
  karte(c, v, w, h) { const r = Math.min(w, h) * .36; if (this.q.raus) regel(c, v, r); else ding(c, v, r); }
  geo() { const f = this.feld(), n = this.q.m.length + 2, d = f.w / n, s = Math.min(d / 104, f.h / 190, 1.5); return { f, n, d, s, y: f.y + f.h * .68, x: i => f.x + d * (i + .5) }; }
  ort() { const g = this.geo(); return [g.x(g.n - 1), g.y - 46 * g.s]; }
  update(dt) { if (this.won) this.t = Math.min(1, this.t + dt / 1.6); }
  draw(c) {
    const g = this.geo(), { s, y, f, n } = g, q = this.q, r = 34 * s, my = y - 49 * s, put = (d, x) => { c.save(); c.translate(x, my); ding(c, d, r); c.restore(); }; meadow(c, G.H * .46); this.paar(c, 'turtle');
    box(c, f.x + 4, y + 7 * s, f.w - 8, 16 * s, 8, '#8fa3b5', 4); for (let i = 0; i < 12; i++) dot(c, f.x + 16 + (f.w - 32) * i / 11, y + 15 * s, 3.5, PAPER); put(q.rein, g.x(0)); const m = q.m.map(x => x || (this.won ? this.antwort : null));
    const X = lerp(g.x(0), g.x(n - 1), this.t), vorbei = clamp(Math.round(this.t * (n - 1)), 0, m.length); if (q.raus) { if (!this.won) put(q.raus, g.x(n - 1)); } else if (!this.won) { box(c, g.x(n - 1) - r, my - r, 2 * r, 2 * r, 12, 'rgba(255,255,255,.6)', 4); text(c, '?', g.x(n - 1), my, r * 1.2); }
    if (this.won) put(wandle(q.rein, m.slice(0, vorbei)), X); m.forEach((x, i) => maschine(c, g.x(i + 1), y + 2, s, x, this.won && this.t < 1)); for (let i = 0; i < n - 1; i++) { const a = (g.x(i) + g.x(i + 1)) / 2, k = 9 * s; if (g.d > 100 * s || i === 0 || i === n - 2) poly(c, '#ffd23f', 3, [a - k * .6, my - k], [a + k, my], [a - k * .6, my + k]); } this.tray(c);
  }
}
export const ORT_WANDEL = { art: c => { maschine(c, 0, -4, 1.1, { f: 1 + Math.floor(G.T / 2) % 3 }, false); c.save(); c.translate(-78, -24); form(c, 'dreieck', 20, COL[0], 3); c.restore(); c.save(); c.translate(78, -24); form(c, 'dreieck', 20, COL[1 + Math.floor(G.T / 2) % 3], 3); c.restore(); }, zeichen: c => { dot(c, -22, -43, 11, COL[0], 3); path(c, 4, INK, [-4, -43], [8, -43]); path(c, 4, INK, [4, -48], [9, -43], [4, -38]); c.save(); c.translate(24, -43); form(c, 'quadrat', 11, COL[0], 3); c.restore(); } };
