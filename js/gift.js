// Ein Geschenk erscheint gleich nach der Aufgabe, ohne Auspacken, wie in Fuchsinseln. Danach fliegt es von selbst in die Tasche.
import { spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, ease, lerp, size } from './core.js';
import { save, take, waiting } from './logic.js';
import { gift, loadGift } from './things.js';
/** So lange ist das Geschenk zu sehen, danach fliegt es noch FLUG Sekunden. Ein Tipp kürzt ab. */
const ZEIGEN = 1.7, FLUG = .45;
export class Gabe {
  constructor(g, ende) { Object.assign(this, { ...g, ende, t: 0 }); this.q = G.P.bag[g.k] - 1; loadGift(g.k, this.q); sfx.gift(); burst(G.full / 2, G.H * .45, 34, { v: 420, ...(g.rare ? { cols: ['#ffd23f', '#fff7d0', '#ff914d'] } : {}) }); }
  tipp() { if (this.t > .4) this.t = Math.max(this.t, ZEIGEN); }
  tick(dt) { this.t += dt; if (this.t > ZEIGEN + FLUG && !this.fertig) { this.fertig = true; this.ende(); } }
  draw(c) {
    const { H, full } = G, cx = full / 2, cy = H / 2, s = size() * (G.phone ? 1.15 : 1), k = clamp(this.t * 3, 0, 1), off = ease(clamp((this.t - ZEIGEN) / FLUG, 0, 1)), r = clamp(Math.min(full, H) * .072, 28, 44), bx = full - r - 16, by = G.top + r + 14, auf = k * (1 - off);
    c.fillStyle = `rgba(18,50,80,${.55 * k})`; c.beginPath(); c.rect(-G.ox, 0, full + G.ox + G.ir, H); c.fill();
    c.save(); c.translate(cx, cy); c.rotate(this.t * .35); c.fillStyle = `rgba(255,240,160,${.22 * auf})`; for (let i = 0; i < 10; i++) { c.rotate(Math.PI / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-full * .1, -full); c.lineTo(full * .1, -full); c.fill(); } c.restore();
    spr(c, 'bBag', bx, by, r / 45 * (1 + (off === 1 ? .15 : 0))); const pop = 1 + Math.sin(Math.min(this.t * 5, Math.PI)) * .25, g = 2 * s * k * pop;
    if (off < 1) gift(c, this.k, this.q, lerp(cx, bx, off), lerp(cy + 90 * s, by + 20, off) - Math.sin(off * Math.PI) * 40, g * (1 - off * .8), { rot: Math.sin(this.t * 3) * .05 });
  }
}
/** Ist auf der Insel ein Geschenk verdient, erscheint es über der gelösten Aufgabe, sonst geht es gleich weiter. gold: Geschenk eines Entdeckerorts. */
export function schenke(id, gold, weiter) {
  let g = null; if (gold) { G.P.bag[gold] = 1; g = { k: gold, rare: true }; } else if (waiting(G.P, id)) g = take(G.P, id);
  save(); if (g) G.gabe = new Gabe(g, weiter); else weiter();
}
