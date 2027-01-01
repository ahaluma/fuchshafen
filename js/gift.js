// Das Geschenkeschiff: Paket mit dem Kran an Land heben, antippen, auspacken.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, ease, go, lerp, look, path, sky, waves, INK } from './core.js';
import { nextGift, save, take } from './logic.js';
import { crane, gift, loadGift, petArt, ship } from './things.js';
export class Unpack extends Scene {
  /** gold: Geschenk eines Entdeckerorts, sonst das nächste der Insel. */
  constructor(id, nav, gold) { super(); this.id = id; this.nav = nav; this.gold = gold; this.next = gold ? { k: gold, rare: true } : nextGift(G.P, id); this.step = 0; this.t = 0; this.taps = 0; this.shake = 0; loadGift(this.next.k, (G.P.bag[this.next.k] || 0)); }
  geo() { const u = clamp(Math.min(G.W / 560, G.H / 560), .5, 1.5), gy = G.H * .72; return { u, gy, px: G.W / 2 - 60 * u, sx: Math.min(G.W - 120 * u, G.W / 2 + 190 * u) }; }
  down() { if (this.step === 0) { this.step = 1; this.t = 0; sfx.pick(); } else if (this.step === 2) { this.taps++; this.shake = 1; sfx.count(this.taps * 3); if (this.taps >= 3) { if (this.gold) { G.P.bag[this.gold] = G.P.bag[this.gold] || 1; this.got = this.next; } else this.got = take(G.P, this.id); save(); this.step = 3; this.t = 0; sfx.gift(); const g = this.geo(); burst(g.px, g.gy - 80 * g.u, 50, { v: 460, life: 1.4 }); } } }
  update(dt) { this.t += dt; this.shake = Math.max(0, this.shake - dt * 2.4); if (this.step === 1 && this.t > 1.5) { this.step = 2; this.t = 0; sfx.boing(); }
    // Nach dem Auspacken geht es von selbst weiter. Das Geschenk fliegt in die Tasche und wartet zu Hause.
    if (this.step === 3 && this.t > 2.6) go(() => this.nav.isle(this.id));
  }
  draw(c) {
    const { u, gy, px, sx } = this.geo(), key = this.next.rare ? 'giftGold' : 'gift', bob = Math.sin(G.T * 1.6) * 3; sky(c, '#6fc8f2', '#ffe9c9', gy); spr(c, 'cloud', G.W * .2, G.H * .2, u); c.fillStyle = '#3fb4c9'; c.fillRect(0, gy - 30 * u, G.W, G.H); waves(c, gy, G.H);
    c.save(); c.translate(sx, gy - 24 * u + bob); c.scale(u, u); ship(c, 0, 0, 92, { col: '#8a5bd6', cabin: false }); c.restore(); const edge = sx - 125 * u; c.fillStyle = '#ecd3a0'; c.fillRect(0, gy, edge, G.H); path(c, 4, INK, [0, gy], [edge, gy], [edge, G.H]);
    const q = this.step === 0 ? 0 : this.step === 1 ? clamp(this.t / 1.5, 0, 1) : 1, k = ease(clamp((q - .25) / .5, 0, 1)), up = Math.min(1, Math.min(q, 1 - q) * 4) * 110 * u, x = lerp(sx, px, k), y = lerp(gy - 22 * u + bob, gy + 4, k) - up, s = 1.5 * u;
    c.save(); c.translate(px - 150 * u, gy); c.scale(u, u); const hy = (y - gy) / u - 92 * 1.5 * .9; crane(c, 0, 0, 300, (sx - px) / u + 190, this.step < 2 ? (x - px) / u + 150 : 150, this.step < 2 ? hy : -190); c.restore();
    const bag = [G.W - this.btnR() - 16, G.top + this.btnR() + 14], off = this.step === 3 ? ease(clamp((this.t - 1.7) / .6, 0, 1)) : 0; if (this.step === 3) spr(c, 'bBag', ...bag, this.btnR() / 45 * (1 + (off === 1 ? .15 : 0)));
    if (this.step === 3 && !off) { const r = Math.min(1, this.t * 2.5), R = 165 * u * r; c.save(); c.translate(px, gy - 90 * u); c.rotate(G.T * .4); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, i * .628, i * .628 + .3); c.fill(); } c.restore(); }
    petArt(c, { igel: 'igel', cargo: 'penguin', cubes: 'bear' }[this.id], 'joy', px + 105 * u, gy + 8, .8 * u); drawFox(c, look(G.P), 'joy', px - 105 * u, gy + 8 - (this.step === 3 ? Math.abs(Math.sin(G.T * 7)) * 16 : 0), .8 * u);
    if (this.step < 3) spr(c, key, x, y, s * (1 + this.taps * .06), { rot: Math.sin(this.shake * 22) * .14 * this.shake }); else { const r = Math.min(1, this.t * 2.5); if (off < 1) gift(c, this.got.k, G.P.bag[this.got.k] - 1, lerp(px, bag[0], off), lerp(gy - 6, bag[1] + 20, off) - Math.sin(off * Math.PI) * 40 * u, 1.35 * u * (r + Math.sin(r * Math.PI) * .25) * (1 - off * .75)); }
    if (this.idle > 1.2 && (this.step === 0 || this.step === 2)) spr(c, 'hand', x, y - 40 * u + Math.abs(Math.sin(G.T * 3)) * 14, u);
  }
}
