// Titel, Seekarte und Sammelregal: alles, was die Inseln verbindet.
import { drawFox, sizeOf, spr } from './art.js';
import { setSound, sfx } from './audio.js';
import { G, INK, PAPER, Scene, box, clamp, dot, ease, go, lerp, look, oval, pallet, path, sky, text, waves } from './core.js';
import { suggestIsle } from './lernen.js';
import { EVERY, GIFTS, IDS, ISLES, RARE, allGifts, boatOf, boatsWaiting, houseWaiting, hutOf, nextGift, save, solved, stars, store, waiting } from './logic.js';
import { falter } from './spiegel.js';
import { ORTE_OBST } from './obst.js';
import { laden } from './eis.js';
import { kartenbild as bahn } from './bahn.js';
import { kartenbild as krake } from './krake.js';
import { kartenbild as wasser } from './wasser.js';
import { kartenbild as strand } from './strand.js';
import { kartenbild as wald } from './wald.js';
import { drawBoat } from './sterne.js';
import { t } from './texte.js';
import { crane, cubesArt, gift, petArt, shadow } from './things.js';
/** Kleines Bild der Insel, Mitte bei 0,0, etwa 300 breit. */
const ART = {
  wald, strand, bahn, wasser, krake,
  igel(c) { spr(c, 'tree', -104, 22, .8); oval(c, 6, 44, 62, 16, '#3fb4c9'); box(c, -56, 32, 62, 15, 5, '#ff6b5e'); box(c, 6, 32, 62, 15, 5, '#7ed957'); petArt(c, 'igel', 'smile', 0, 14, .8); spr(c, 'bunny-smile', 100, 42, .6); },
  eis(c) { spr(c, 'snowpine', -112, 20, .7); laden(c, -14, 34, .95); spr(c, 'seal-smile', 82, 48, .6); },
  obst(c) { spr(c, 'tree', -112, 20, .75); c.save(); c.translate(-8, 42); c.scale(.85, .85); ORTE_OBST.markt.art(c); c.restore(); spr(c, 'monkey-smile', 96, 50, .62); },
  spiegel(c) { spr(c, 'pine', -112, 20, .7); falter(c, -6, -20, 74, 0); spr(c, 'turtle-smile', 92, 50, .62); },
  cargo(c) { crane(c, -62, 6, 104, 62, 34, -56); pallet(c, 2, 12, 74); pallet(c, 2, -21, 74); pallet(c, -30, 42, 74); spr(c, 'palm', -118, 22, .6); spr(c, 'penguin-smile', 92, 48, .62); },
  cubes(c) { spr(c, 'pine', -112, 12, .75); spr(c, 'pine', -84, 34, .6); c.save(); c.translate(4, 8); cubesArt(c, [[3, 1], [2, 1]], 30, { floor: false, roof: true, line: 2.5 }); c.restore(); spr(c, 'bear-smile', 94, 46, .66); },
};
/** Die Heimatinsel zeigt das Haus, das dort gerade steht. */
const heim = c => { const k = 'house' + hutOf(G.P), h = sizeOf(k)?.h || 160, s = Math.min(.95, 165 / h); spr(c, 'tree', -112, 22, .7); spr(c, 'pine', 112, 20, .62); spr(c, k, 0, 40, s); spr(c, 'fl0', -74, 52, .7); spr(c, 'fl1', 84, 48, .7); };
const LAND = { wasser: '#a9dfb4', krake: '#f5d9c0', bahn: '#d3d99a', wald: '#93c97a', strand: '#f2dca6', heim: '#86d17a', eis: '#f2fafe', igel: '#b9df86', cargo: '#ecd3a0', cubes: '#a4db7d', obst: '#c9e08a', spiegel: '#dccdf2' };
export class Title extends Scene {
  constructor(nav) { super(); this.nav = nav; }
  card() { const h = Math.min(G.H * .5, 340), w = Math.min(h * .95, G.W * .72); return { x: G.W / 2, y: G.H * (G.W > G.H ? .66 : .64), w, h }; }
  buttons() {
    const snd = this.corner(store.sound ? 'bSound' : 'bMute', () => { store.sound = !store.sound; setSound(store.sound); save(); }), P = store.P, a = this.card();
    return [snd, { ...this.corner('bParents', () => this.nav.parents(), true), hold: 1.5, early: () => { this.tip = 3; } }, { id: 'start', ...a, act: () => this.nav.start(a), draw: c => {
      const { w, h } = a, n = GIFTS.filter(k => P.bag[k]).length; box(c, -w / 2, -h / 2, w, h, 28, '#fff4dc', 4); drawFox(c, look(P), 'joy', 0, h * .17 - Math.abs(Math.sin(G.T * 2)) * 7, h / 215);
      if (P.profile) text(c, P.profile.name, 0, h * .275, Math.min(h * .12, w * 1.5 / Math.max(4, P.profile.name.length))); spr(c, 'gift', -w * .09, h * .478, h / 900); text(c, n, w * .08, h * .435, h * .08); } }];
  }
  update(dt) { this.tip = Math.max(0, (this.tip || 0) - dt); }
  draw(c) { this.scene(c); if (this.tip) { const r = this.btnR(), f = 17, s = t('hold'), w = s.length * f * .56 + 28; box(c, G.W - w - r * 2 - 24, G.top + r - 8, w, 40, 14, PAPER, 3); text(c, s, G.W - w / 2 - r * 2 - 24, G.top + r + 12, f); } }
  scene(c) { sky(c, '#6fc8f2', '#d8f0ea', G.H * .5); c.fillStyle = '#3fb4c9'; c.fillRect(0, G.H * .44, G.W, G.H); waves(c, G.H * .47, G.H); spr(c, 'cloud', G.W * .24, G.H * .2, 1); spr(c, 'cloud', G.W * .82, G.H * .28, .8); const s = clamp(Math.min(G.W / 1060, G.H / 760), .3, 1); IDS.forEach((id, i) => { c.save(); c.translate(G.W / 2 + (i - (IDS.length - 1) / 2) * Math.min(250, 1060 / IDS.length) * s, G.H * (i % 2 ? .24 : .32)); c.scale(.7, .7); c.scale(s, s); island(c, id); c.restore(); }); }
}
const island = (c, id) => { oval(c, 0, 48, 172, 54, 'rgba(255,255,255,.55)'); oval(c, 0, 44, 158, 46, '#d9b98a'); oval(c, 0, 36, 150, 42, LAND[id]); id === 'heim' ? heim(c) : ART[id](c); };
const PLACES = [...IDS, 'heim'];
export class SeaMap extends Scene {
  constructor(nav, from) { super(); this.nav = nav; this.p = from || 'heim'; this.t = 0; }
  /** Die Heimatinsel liegt vorne in der Mitte, die Spielinseln darum herum. */
/** Zwei Reihen, im Hochformat zwei Spalten. Die Heimatinsel liegt unten in der Mitte. */
  at(id) {
    const wide = G.W > G.H, n = PLACES.length, top = IDS.slice(0, Math.ceil(n / 2)), low = IDS.slice(top.length); low.splice(Math.floor(low.length / 2), 0, 'heim');
    if (!wide) { const all = [...IDS, 'heim'], i = all.indexOf(id), rows = Math.ceil(n / 2), s = Math.min(G.W / 560, G.H / rows / 300); return { s: id === 'heim' ? s * 1.1 : s, x: G.W * (i % 2 ? .73 : .27), y: G.H * (.14 + .84 * (Math.floor(i / 2) + .5) / rows) }; }
    const row = top.includes(id) ? top : low, j = row.indexOf(id), m = row.length, s = Math.min(G.W / (350 * top.length + 60), G.H / 590), rand = j === 0 || j === m - 1; return { s: id === 'heim' ? s * 1.12 : s, x: G.W * (.02 + .96 * (j + .5) / m), y: G.H * (row === top ? rand ? .37 : .25 : id === 'heim' ? .73 : .78) };
  }
  port(id) { const a = this.at(id); return [a.x + 30 * a.s, a.y + 92 * a.s]; }
  buttons() { return this.goal ? [] : [this.corner('bHome', () => go(() => this.nav.home())), this.corner('bBag', () => this.nav.shelf(), true)]; }
  down(X, Y) { if (this.goal) return; const id = PLACES.find(i => { const a = this.at(i); return Math.abs(X - a.x) < 165 * a.s && Math.abs(Y - a.y) < 110 * a.s; }); if (id) { this.goal = id; this.t = 0; sfx.tap(); } }
  update(dt) { if (this.goal && (this.t += dt / (this.goal === this.p ? .4 : 1.1)) >= 1 && !this.gone) { this.gone = true; go(() => this.goal === 'heim' ? this.nav.home() : this.nav.isle(this.goal), ...this.port(this.goal)); } }
  draw(c) {
    c.fillStyle = '#4bbdd0'; c.fillRect(0, 0, G.W, G.H); waves(c, 20, G.H); for (const id of PLACES) { const a = this.at(id); c.save(); c.translate(a.x, a.y); c.scale(a.s, a.s); island(c, id); if (id === 'heim' && (boatsWaiting(G.P) || houseWaiting(G.P))) spr(c, 'gift', 0, 118 + Math.sin(G.T * 4) * 5, .8); c.restore(); }
    const A = this.port(this.p), B = this.port(this.goal || this.p), t = ease(clamp(this.t, 0, 1)), x = lerp(A[0], B[0], t), y = lerp(A[1], B[1], t) + Math.sin(G.T * 2) * 3, s = this.at('cargo').s; drawBoat(c, boatOf(G.P), x, y + 26 * s, .8 * s, { T: G.T, up: Math.sin(t * Math.PI), f: B[0] < A[0] ? -1 : 1, look: look(G.P), mood: 'joy' }); { const r = this.btnR(), x = r * 2 + 42, y = G.top + r + 12; spr(c, 'spark', x, y, r / 22); text(c, stars(G.P), x + r * 1.15, y, r * .9, PAPER); }
    if (!this.goal && this.idle > 2) { const a = this.at(suggestIsle(G.P, Date.now())); spr(c, 'hand', a.x, a.y + 20 * a.s + Math.abs(Math.sin(G.T * 3)) * 12, .9 * a.s); }
  }
}
export class Shelf extends Scene {
  constructor(back, nav) { super(); this.back = back; this.nav = nav; this.page = 0; }
  /** Drei Inseln je Seite, damit die Geschenke groß bleiben. */
  get ids() { return IDS.slice(this.page * 3, this.page * 3 + 3); }
  cells() {
    const IDS = { length: 3, forEach: f => this.ids.forEach(f) };
    // Handy quer: volle Höhe, Insel links und Fortschritt rechts neben den Geschenken
    if (G.phone) { const W = G.W - 2 * (this.btnR() * 2 + 20), top = 6 + G.top, bh = (G.H - top - 2 - G.bottom) / IDS.length, out = []; IDS.forEach((id, j) => { const all = allGifts(id), w = (W - 132) / 7; all.forEach((k, i) => out.push({ k, id, w: w - 5, h: bh - 20, x: G.W / 2 + (i - (all.length - 1) / 2) * w, y: top + j * bh + bh / 2 - 4 })); }); return { out, top, bh, W, hd: 0 }; }
    const wide = G.W > G.H * 1.1, top = this.btnR() * 2 + 20 + G.top, H = G.H - top - 8 - G.bottom, W = Math.min(G.W - 16, wide ? 1000 : 600), cols = wide ? 7 : 4, bh = H / IDS.length, hd = clamp(bh * .2, 26, 40), out = []; IDS.forEach((id, j) => { const all = allGifts(id), rows = wide ? 1 : 2, h = (bh - hd - 12) / rows; all.forEach((k, i) => { const r = Math.floor(i / cols), n = r ? all.length - cols : Math.min(cols, all.length), w = (W - 8) / cols; out.push({ k, id, w: w - 6, h: h - 5, x: G.W / 2 + (i % cols - (n - 1) / 2) * w, y: top + j * bh + hd + r * h + h / 2 }); }); }); return { out, top, bh, W, hd };
  }
  buttons() { const b = [this.corner('bBack', () => go(() => this.back()))], n = Math.ceil(IDS.length / 3); if (n > 1) b.push({ ...this.corner('bNext', () => { this.page = (this.page + 1) % n; }, true), ...(G.phone ? { y: G.H - G.bottom - this.btnR() - 12 } : {}) }); return b; }
  down(X, Y) { const q = this.cells().out.find(q => Math.abs(X - q.x) < q.w / 2 && Math.abs(Y - q.y) < q.h / 2); if (!q) return; if (!G.P.bag[q.k]) { sfx.no(); return; } sfx.gift(); go(() => this.nav.home(q.k), X, Y); }
  draw(c) {
    c.fillStyle = '#c98f5e'; c.fillRect(0, 0, G.W, G.H); c.fillStyle = '#bd8352'; for (let y = 0; y < G.H; y += 46) c.fillRect(0, y, G.W, 4); const { out, top, bh, W, hd } = this.cells();
    this.ids.forEach((id, j) => { const y = top + j * bh; box(c, G.W / 2 - W / 2, y, W, bh - 8, 22, '#f3dcb8', 4); const k = hd ? hd / 210 : .17; c.save(); c.translate(G.W / 2 - W / 2 + (hd ? 46 : 35), y + (hd ? hd * .55 : bh / 2 - 6)); c.scale(k, k); island(c, id); c.restore(); const g = nextGift(G.P, id), have = waiting(G.P, id) ? EVERY : solved(G.P, id) % EVERY; if (g && !hd) { const x = G.W / 2 + W / 2 - 35; spr(c, 'gift', x, y + bh / 2 + 2, .4); for (let i = 0; i < EVERY; i++) dot(c, x + (i - 1) * 17, y + bh / 2 + 16, 6, i < have ? '#ffd23f' : PAPER, 2.5); } else if (g) { for (let i = 0; i < EVERY; i++) dot(c, G.W / 2 + W / 2 - 104 + i * 24, y + hd / 2 + 1, 7, i < have ? '#ffd23f' : PAPER, 2.5); spr(c, 'gift', G.W / 2 + W / 2 - 26, y + hd / 2 + 15, .32); } });
    for (const q of out) { const n = G.P.bag[q.k] || 0, gold = RARE.includes(q.k), set = ISLES[q.id].set.includes(q.k), s = Math.min(q.w / 170, q.h / 142); box(c, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, 16, n ? '#fffaf0' : 'rgba(255,250,240,.5)', gold ? 6 : 3, gold ? '#e0a100' : INK); const y = q.y + 52 * s; if (set) path(c, 5, '#ff6b5e', [q.x - q.w * .3, q.y + q.h / 2 - 7], [q.x + q.w * .3, q.y + q.h / 2 - 7]); if (n) gift(c, q.k, n - 1, q.x, y, s * .9); else shadow(c, q.k, q.x, y, s * .9); }
  }
}
