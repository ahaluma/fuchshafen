// Titel, Seekarte und Sammelregal: alles, was die Inseln verbindet.
import { drawFox, spr } from './art.js';
import { setSound, sfx } from './audio.js';
import { G, INK, PAPER, Scene, box, clamp, dot, ease, go, lerp, look, oval, pallet, path, sky, waves } from './core.js';
import { EVERY, GIFTS, IDS, ISLES, RARE, allGifts, nextGift, save, solved, store, waiting } from './logic.js';
import { crane, cubesArt, gift, petArt, shadow } from './things.js';
/** Kleines Bild der Insel, Mitte bei 0,0, etwa 300 breit. */
const ART = {
  igel(c) { spr(c, 'tree', -104, 22, .8); oval(c, 6, 44, 62, 16, '#3fb4c9'); box(c, -56, 32, 62, 15, 5, '#ff6b5e'); box(c, 6, 32, 62, 15, 5, '#7ed957'); petArt(c, 'igel', 'smile', 0, 14, .8); spr(c, 'bunny-smile', 100, 42, .6); },
  cargo(c) { crane(c, -62, 6, 104, 62, 34, -56); pallet(c, 2, 12, 74); pallet(c, 2, -21, 74); pallet(c, -30, 42, 74); spr(c, 'palm', -118, 22, .6); spr(c, 'penguin-smile', 92, 48, .62); },
  cubes(c) { spr(c, 'pine', -112, 12, .75); spr(c, 'pine', -84, 34, .6); c.save(); c.translate(4, 8); cubesArt(c, [[3, 1], [2, 1]], 30, { floor: false, roof: true, line: 2.5 }); c.restore(); spr(c, 'bear-smile', 94, 46, .66); },
};
const LAND = { igel: '#b9df86', cargo: '#ecd3a0', cubes: '#a4db7d' };
export class Title extends Scene {
  constructor(nav) { super(); this.nav = nav; }
  slots() { const wide = G.W > G.H, w = wide ? Math.min(G.W * .27, 220) : Math.min(G.W * .3, 200), h = Math.min(w * 1.35, G.H * .46); return [0, 1, 2].map(i => ({ x: G.W / 2 + (i - 1) * w * 1.07, y: G.H * .62, w, h })); }
  buttons() { const s = this.corner(store.sound ? 'bSound' : 'bMute', () => { store.sound = !store.sound; setSound(store.sound); save(); }); return [s, this.corner('bParents', () => this.nav.parents(), true), ...this.slots().map((s, i) => ({ id: 's' + i, ...s, act: () => { G.P = store.slots[i]; G.P.played = true; save(); go(() => this.nav.map(), s.x, s.y); }, draw: c => { const P = store.slots[i], n = Object.keys(P.bag).length, k = s.w / 150; box(c, -s.w / 2, -s.h / 2, s.w, s.h, 26, P.played ? '#fff4dc' : 'rgba(255,255,255,.55)', 4); drawFox(c, look(P), P.played ? 'joy' : 'smile', 0, s.h * .24 - Math.abs(Math.sin(G.T * 2 + i)) * 6, Math.min(k, s.h / 190) * .95); for (let j = 0; j < GIFTS.length; j++) dot(c, (j % 9 - 4 + (j > 8 ? .5 : 0)) * s.w * .098, s.h * (.335 + (j > 8) * .09), s.w * .034, j < n ? '#ffd23f' : '#e6dcc8', 1.5); } }))]; }
  draw(c) { sky(c, '#6fc8f2', '#d8f0ea', G.H * .5); c.fillStyle = '#3fb4c9'; c.fillRect(0, G.H * .44, G.W, G.H); waves(c, G.H * .47, G.H); spr(c, 'cloud', G.W * .24, G.H * .2, 1); spr(c, 'cloud', G.W * .82, G.H * .28, .8); const s = clamp(Math.min(G.W / 1060, G.H / 760), .3, 1); IDS.forEach((id, i) => { c.save(); c.translate(G.W / 2 + (i - 1) * 335 * s, G.H * .3); c.scale(s, s); island(c, id); c.restore(); }); }
}
const island = (c, id) => { oval(c, 0, 48, 172, 54, 'rgba(255,255,255,.55)'); oval(c, 0, 44, 158, 46, '#d9b98a'); oval(c, 0, 36, 150, 42, LAND[id]); ART[id](c); };
export class SeaMap extends Scene {
  constructor(nav, from) { super(); this.nav = nav; this.p = from || null; this.t = 0; }
  at(id) { const i = IDS.indexOf(id), wide = G.W > G.H, s = wide ? Math.min(G.W / 1080, G.H / 420) : Math.min(G.W / 400, G.H / 900); return { s, x: wide ? G.W * (.17 + i * .33) : G.W * (i % 2 ? .57 : .43), y: wide ? G.H * (i % 2 ? .42 : .52) : G.H * (.2 + i * .3) }; }
  port(id) { if (!id) return G.W > G.H ? [G.W / 2, G.H * .86] : [G.W * .78, G.H * .345]; const a = this.at(id); return [a.x + 30 * a.s, a.y + 92 * a.s]; }
  buttons() { return this.goal ? [] : [this.corner('bHome', () => go(() => this.nav.title())), this.corner('bBag', () => this.nav.shelf(), true)]; }
  down(X, Y) { if (this.goal) return; const id = IDS.find(i => { const a = this.at(i); return Math.abs(X - a.x) < 165 * a.s && Math.abs(Y - a.y) < 110 * a.s; }); if (id) { this.goal = id; this.t = 0; sfx.tap(); } }
  update(dt) { if (this.goal && (this.t += dt / (this.goal === this.p ? .4 : 1.1)) >= 1 && !this.gone) { this.gone = true; go(() => this.nav.isle(this.goal), ...this.port(this.goal)); } }
  draw(c) {
    c.fillStyle = '#4bbdd0'; c.fillRect(0, 0, G.W, G.H); waves(c, 20, G.H); for (const id of IDS) { const a = this.at(id); c.save(); c.translate(a.x, a.y); c.scale(a.s, a.s); island(c, id); if (waiting(G.P, id)) spr(c, 'gift', 0, 118 + Math.sin(G.T * 4) * 5, .8); c.restore(); }
    const A = this.port(this.p), B = this.port(this.goal || this.p), t = ease(clamp(this.t, 0, 1)), x = lerp(A[0], B[0], t), y = lerp(A[1], B[1], t) + Math.sin(G.T * 2) * 3, s = this.at('cargo').s; spr(c, 'boat', x, y + 26 * s, .8 * s, { flip: B[0] < A[0] ? -1 : 1 }); drawFox(c, look(G.P), 'joy', x - 20 * s, y + 16 * s, .46 * s);
    if (!this.goal && this.idle > 2) { const id = IDS[Math.floor(G.T / 3) % IDS.length], a = this.at(id); spr(c, 'hand', a.x, a.y + 20 * a.s + Math.abs(Math.sin(G.T * 3)) * 12, .9 * a.s); }
  }
}
export class Shelf extends Scene {
  constructor(back, nav) { super(); this.back = back; this.nav = nav; }
  cells() { const wide = G.W > G.H * 1.1, top = this.btnR() * 2 + 20 + G.top, H = G.H - top - 8 - G.bottom, W = Math.min(G.W - 16, wide ? 1000 : 600), cols = wide ? 7 : 4, bh = H / IDS.length, hd = clamp(bh * .2, 26, 40), out = []; IDS.forEach((id, j) => { const all = allGifts(id), rows = wide ? 1 : 2, h = (bh - hd - 12) / rows; all.forEach((k, i) => { const r = Math.floor(i / cols), n = r ? all.length - cols : Math.min(cols, all.length), w = (W - 8) / cols; out.push({ k, id, w: w - 6, h: h - 5, x: G.W / 2 + (i % cols - (n - 1) / 2) * w, y: top + j * bh + hd + r * h + h / 2 }); }); }); return { out, top, bh, W, hd }; }
  buttons() { return [this.corner('bBack', () => go(() => this.back()))]; }
  down(X, Y) { const q = this.cells().out.find(q => Math.abs(X - q.x) < q.w / 2 && Math.abs(Y - q.y) < q.h / 2); if (!q) return; if (!G.P.bag[q.k]) { sfx.no(); return; } sfx.gift(); go(() => this.nav.isle(q.id, q.k), X, Y); }
  draw(c) {
    c.fillStyle = '#c98f5e'; c.fillRect(0, 0, G.W, G.H); c.fillStyle = '#bd8352'; for (let y = 0; y < G.H; y += 46) c.fillRect(0, y, G.W, 4); const { out, top, bh, W, hd } = this.cells();
    IDS.forEach((id, j) => { const y = top + j * bh; box(c, G.W / 2 - W / 2, y, W, bh - 8, 22, '#f3dcb8', 4); c.save(); c.translate(G.W / 2 - W / 2 + 46, y + hd * .55); c.scale(hd / 210, hd / 210); island(c, id); c.restore(); const g = nextGift(G.P, id), have = waiting(G.P, id) ? EVERY : solved(G.P, id) % EVERY; if (g) { for (let i = 0; i < EVERY; i++) dot(c, G.W / 2 + W / 2 - 104 + i * 24, y + hd / 2 + 1, 7, i < have ? '#ffd23f' : PAPER, 2.5); spr(c, 'gift', G.W / 2 + W / 2 - 26, y + hd / 2 + 15, .32); } });
    for (const q of out) { const n = G.P.bag[q.k] || 0, gold = RARE.includes(q.k), set = ISLES[q.id].set.includes(q.k), s = Math.min(q.w / 170, q.h / 142); box(c, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, 16, n ? '#fffaf0' : 'rgba(255,250,240,.5)', gold ? 6 : 3, gold ? '#e0a100' : INK); const y = q.y + 52 * s; if (set) path(c, 5, '#ff6b5e', [q.x - q.w * .3, q.y + q.h / 2 - 7], [q.x + q.w * .3, q.y + q.h / 2 - 7]); if (n) gift(c, q.k, n - 1, q.x, y, s * .9); else shadow(c, q.k, q.x, y, s * .9); }
  }
}
