// Eine Insel zum Herumlaufen. Aussehen, Freund, Arbeitsplatz und Extras stehen je Insel in LOOK.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, Scene, bubble, burst, clamp, crate, dot, ease, go, lerp, look, oval, pallet, path, poly, box, sky, waves } from './core.js';
import { suggest } from './lernen.js';
import { allGifts, ISLES, save, setReady, slideParts, solved, waiting } from './logic.js';
import { crane, cubesArt, gift, petArt, ship } from './things.js';
const WORLD = 1350, WORK = 330, SLIDE = 590, DOCK = 1150, RAIL = -.02, TRAIN = { loco: 930, wagon: 822, station: 716 };
/** Arbeitsplätze. find sind Entdeckerorte mit goldenem Schild. */
const SITES = { cargo: [{ k: 'cargo', x: WORK, y: .3 }], cubes: [{ k: 'cubes', x: WORK, y: .3 }], igel: [{ k: 'bach', x: 210, y: .3 }, { k: 'hase', x: 540, y: .3 }, { k: 'floss', x: 860, y: .3 }, { k: 'bruecken', x: 390, y: .8, find: 'bach' }, { k: 'hebel', x: 1010, y: .8, find: 'hebel' }] };
const LOOK = {
  igel: { friend: 'igel', ground: '#b9df86', dark: '#a3cf6e', edge: '#7cab4f', far: '#9ccf8a', trees: [[50, .02, 'tree'], [370, 0, 'tree2'], [700, .02, 'tree'], [1040, .02, 'tree2'], [1310, .1, 'tree'], [60, .95, 'tree2']] },
  cargo: { friend: 'penguin', ground: '#ecd3a0', dark: '#dcbf87', edge: '#b98d5c', far: '#9bd8c4', trees: [[40, .05, 'palm'], [1240, .04, 'palm'], [1300, .1, 'palm'], [90, .95, 'palm']] },
  cubes: { friend: 'bear', ground: '#a4db7d', dark: '#8fcb68', edge: '#6aa84c', far: '#b9a6dc', trees: [[30, .02, 'pine'], [110, .1, 'pine'], [500, 0, 'pine'], [1310, .08, 'pine'], [60, .95, 'pine'], [1270, .9, 'pine']] },
};
const HOMES = [560, 715, 870, 1010];
export class Isle extends Scene {
  /** nav: { map, work, unpack, shelf }, carry: Geschenk, das gerade aufgestellt wird. */
  constructor(id, nav, carry) {
    super(); this.id = id; this.nav = nav; this.L = LOOK[id]; this.x = G.P.at?.[id] ?? (id === 'igel' ? 480 : WORK + 175); this.y = .55; this.to = null; this.cam = null; this.pop = {}; this.ride = null; this.run = null; this.fly = 0;
    this.carry = carry && !(carry in TRAIN) ? carry : null; if (carry in TRAIN) { this.pop[carry] = 1; this.x = TRAIN[carry]; if (setReady(G.P, id)) this.wait(700).then(() => this.party()); }
  }
  geo() { const u = clamp(Math.min(G.H / (G.phone ? 440 : 560), G.W / 430), .55, 1.6), hz = Math.round(G.H * .46), d = G.H * .4; return { u, hz, d, view: G.W / u }; }
  px(x, y) { const g = this.geo(); return [(x - this.cam) * g.u, g.hz + 22 * g.u + y * g.d]; }
  buttons() { if (this.ride || this.run) return []; return [this.corner('bMap', () => this.nav.map()), { ...this.corner('bBag', () => this.nav.shelf(), true) }]; }
  spot(k) { return k in TRAIN ? { x: TRAIN[k], y: RAIL } : G.P.place[k] || { x: 480 + allGifts(this.id).indexOf(k) * 110, y: .85 }; }
  party() { if (this.id === 'cargo') { this.run = { t: 0 }; sfx.boost(); } else { if (this.id === 'cubes') this.fly = 1; sfx.win(); } }
  /** Was liegt unter dem Finger? Vorne zuerst. */
  at(X, Y) {
    const { u } = this.geo(), near = (x, y, w, h) => { const [a, b] = this.px(x, y); return Math.abs(X - a) < Math.max(28, w * u / 2) && Y < b + 14 && Y > b - Math.max(54, h * u); };
    for (const k of allGifts(this.id).filter(k => G.P.bag[k]).sort((a, b) => this.spot(b).y - this.spot(a).y)) { const s = this.spot(k); if (near(s.x, s.y, 110, 120)) return k; }
    const w = [...SITES[this.id]].sort((a, b) => b.y - a.y).find(w => near(w.x, w.y, w.find ? 120 : 210, w.find ? 120 : 190)); if (w) return w.k; if (waiting(G.P, this.id) && near(DOCK, -.02, 260, 170)) return 'dock'; if (this.id === 'cargo' && near(SLIDE, .32, 170, 170)) return 'slide';
    if (this.id === 'cubes') { const i = G.P.homes.findIndex((_, i) => near(HOMES[i], .2, 120, 130)); if (i >= 0) return 'home' + i; } return null;
  }
  world(X, Y) { const g = this.geo(); return { x: clamp(X / g.u + this.cam, 40, WORLD - 40), y: clamp((Y - g.hz - 22 * g.u) / g.d, .12, 1) }; }
  free(p) { const near = (x, w, y) => Math.abs(p.x - x) < w && p.y < y; for (const w of SITES[this.id]) if (w.find && Math.abs(p.x - w.x) < 110 && Math.abs(p.y - w.y) < .25) p.x = w.x + 120; if (this.id === 'igel' ? p.y < .5 && p.x < 1010 : near(WORK, 150, .55) || near(SLIDE, this.id === 'cargo' ? 110 : 0, .5) || (this.id === 'cubes' && p.x > 480 && p.x < 1090 && p.y < .42)) p.y = .66; for (let i = 0; i < 12; i++) { const o = allGifts(this.id).find(k => k !== this.carry && G.P.bag[k] && !(k in TRAIN) && Math.abs(this.spot(k).x - p.x) < 90 && Math.abs(this.spot(k).y - p.y) < .2); if (!o) break; p.x = this.spot(o).x + 95; if (p.x > WORLD - 40) { p.x = 60; } } return p; }
  put(X, Y) { const k = this.carry; G.P.place[k] = this.free(this.world(X, Y)); this.carry = null; this.pop[k] = 1; save(); sfx.boing(); const [x, y] = this.px(G.P.place[k].x, G.P.place[k].y); burst(x, y - 30, 22); if (ISLES[this.id].set.includes(k) && setReady(G.P, this.id)) this.party(); }
  down(X, Y) { if (this.ride || this.run) return; this.from = [X, Y]; this.held = this.carry ? null : this.at(X, Y); if (this.carry) this.ghost = [X, Y]; }
  move(X, Y) { if (!this.from) return; if (this.held && G.P.bag[this.held] && !(this.held in TRAIN) && Math.hypot(X - this.from[0], Y - this.from[1]) > 14) { this.carry = this.held; this.held = null; sfx.pick(); } if (this.carry) this.ghost = [X, Y]; }
  up(X, Y) {
    if (!this.from) return; this.from = null; if (this.carry) { this.ghost = null; return this.put(X, Y); }
    const k = this.held; this.held = null; if (k && G.P.bag[k]) { this.pop[k] = 1; sfx.gift(); const s = this.spot(k), [x, y] = this.px(s.x, s.y); burst(x, y - 60 * this.geo().u, 12, k === 'fountain' ? { cols: ['#8fd8f2', '#d5f3ff'], v: 320 } : {}); if (k in TRAIN && setReady(G.P, 'cargo')) return this.party(); this.to = { x: clamp(s.x + (Math.sign(s.x - this.x) || 1) * 80, 40, WORLD - 40), y: clamp(s.y, .14, 1) }; return; }
    if (k?.startsWith('home')) { this.pop[k] = 1; sfx.boing(); const x = HOMES[+k.slice(4)]; this.to = { x: x + (Math.sign(x - this.x) || 1) * 90, y: .5 }; return; }
    const w = SITES[this.id].find(w => w.k === k), goal = w ? { x: w.x + (w.find ? 80 : this.id === 'igel' ? 130 : 165), y: w.find ? w.y : .42 } : k === 'dock' ? { x: DOCK - 120, y: .14 } : k === 'slide' ? { x: SLIDE - 90, y: .36 } : this.world(X, Y); this.to = { ...goal, act: k }; sfx.tap();
  }
  arrive(k) {
    G.P.at = { ...G.P.at, [this.id]: this.x }; const c = this.px(this.x, this.y); if (SITES[this.id].some(w => w.k === k)) go(() => this.nav.work(k), ...c); else if (k === 'dock') { if (waiting(G.P, this.id)) go(() => this.nav.unpack(), ...c); }
    else if (k === 'slide') { if (slideParts(G.P) === 3) { this.ride = { t: 0 }; } else { this.pop.slide = 1; sfx.no(); } }
  }
  update(dt) {
    const g = this.geo(); for (const k in this.pop) if ((this.pop[k] -= dt * 1.3) <= 0) delete this.pop[k];
    if (this.to) { const dx = this.to.x - this.x, dy = (this.to.y - this.y) * 260, l = Math.hypot(dx, dy), s = 300 * dt; this.face = Math.abs(dx) > 2 ? Math.sign(dx) : this.face; if (l <= s) { this.x = this.to.x; this.y = this.to.y; const a = this.to.act; this.to = null; this.arrive(a); } else { this.x += dx / l * s; this.y += dy / l * s / 260; } }
    if (this.ride) { const r = this.ride, a = r.t; r.t += dt / 2; if (a < .5 && r.t >= .5) sfx.boost(); if (r.t >= 1) { this.ride = null; this.x = SLIDE + 130; this.y = .4; this.face = -1; sfx.boing(); } }
    if (this.run && (this.run.t += dt / 6) >= 1) { this.run = null; this.x = TRAIN.loco + 60; this.y = .2; }
    if (this.fly) this.fly = (this.fly + dt * 46) % (WORLD + 500) || 1;
    const fx = this.run ? this.train() : this.ride ? SLIDE : this.x, max = WORLD - g.view, want = max < 0 ? max / 2 : clamp(fx - g.view / 2, 0, max); this.cam = this.cam === null ? want : lerp(this.cam, want, 1 - Math.exp(-dt * 5));
  }
  /** Die Bahn fährt rechts hinaus und kommt links wieder herein. */
  train() { const t = ease(this.run.t), L = WORLD + 260; return (TRAIN.loco + 130 + t * L) % L - 130; }
  /** Igelinsel: Bach, Kaninchenbau und Teich, dazu Blumen für gelöste Aufgaben und die Schilder der Entdeckerorte. */
  igel(c, add) {
    const { u } = this.geo(), P = G.P, t = G.T, [bx, by] = this.px(210, 0), [, be] = this.px(210, .3); c.fillStyle = '#3fb4c9'; c.beginPath(); c.moveTo(bx - 40 * u, by - 24 * u); c.lineTo(bx + 40 * u, by - 24 * u); c.quadraticCurveTo(bx + 52 * u, be, bx + 78 * u, be + 26 * u); c.quadraticCurveTo(bx, be + 52 * u, bx - 78 * u, be + 26 * u); c.quadraticCurveTo(bx - 52 * u, be, bx - 40 * u, by - 24 * u); c.fill();
    const n = Math.min(40, solved(P, 'igel')); for (let i = 0; i < n; i++) { const [x, y] = this.px(60 + (i * 367) % 1230, .5 + (i * 29 % 47) / 100); path(c, 3 * u, '#4f9e3a', [x, y], [x, y - 15 * u]); for (let j = 0; j < 5; j++) dot(c, x + Math.cos(j * 1.257 + i) * 6 * u, y - 19 * u + Math.sin(j * 1.257 + i) * 6 * u, 4.4 * u, ['#ff8fb1', '#fff', '#c99cff', '#ff914d'][i % 4]); dot(c, x, y - 19 * u, 3.6 * u, '#ffd23f'); }
    const say = (x, y, f) => { c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 3); c.scale(u, u); bubble(c, 0, 0, 84, 58); f(); c.restore(); };
    add(.2, () => { const [x, y] = this.px(210, .2); c.save(); c.translate(x, y); c.scale(u, u); box(c, -58, -10, 58, 18, 5, '#7ed957'); c.setLineDash([6, 6]); box(c, 2, -10, 56, 18, 5, null, 3); c.restore(); });
    add(.31, () => { const [x, y] = this.px(300, .31); petArt(c, 'igel', solved(P, 'igel') ? 'joy' : 'smile', x, y, u * .78); say(x, y - 96 * u, () => { box(c, -30, -52, 30, 16, 5, '#ff6b5e'); box(c, 0, -52, 30, 16, 5, '#7ed957'); path(c, 4, INK, [-30, -27], [30, -27]); }); });
    add(.3, () => { const [x, y] = this.px(540, .3); oval(c, x, y, 120 * u, 62 * u, '#8fcb68'); c.fillStyle = this.L.ground; c.fillRect(x - 125 * u, y, 250 * u, 64 * u); oval(c, x - 52 * u, y - 4 * u, 30 * u, 24 * u, '#6b4a30'); spr(c, 'bunny-smile', x - 52 * u, y, u * .36); spr(c, 'bunny-joy', x + 40 * u, y + 6 * u - Math.abs(Math.sin(t * 2)) * 8 * u, u * .6); say(x + 40 * u, y - 106 * u, () => spr(c, 'carrot', 0, -20, .95)); });
    add(.3, () => { const [x, y] = this.px(860, .3); oval(c, x, y, 130 * u, 32 * u, '#3fb4c9'); c.save(); c.translate(x, y - 4 * u); c.rotate(Math.sin(t) * .06); c.scale(u, u); box(c, -76, 0, 152, 15, 7, '#c07a4a'); spr(c, 'mouse-smile', -44, 0, .5); spr(c, 'mouse-smile', 44, 0, .5); c.restore(); say(x, y - 84 * u, () => { dot(c, -24, -44, 9, '#c4b8ae', 2.5); dot(c, 24, -44, 9, '#c4b8ae', 2.5); path(c, 5, INK, [-8, -48], [8, -48]); path(c, 5, INK, [-8, -39], [8, -39]); }); });
    for (const w of SITES.igel.filter(w => w.find)) add(w.y, () => { const [x, y] = this.px(w.x, w.y), done = P.found[w.find].done; c.save(); c.translate(x, y); c.scale(u, u); path(c, 9, '#a0744b', [0, 0], [0, -50]); box(c, -44, -112, 88, 66, 14, '#ffc933', 4); if (w.k === 'bruecken') [[3], [1, 2], [2, 1]].forEach((b, i) => { let at = -27; for (const v of b) { box(c, at, -103 + i * 17, v * 18, 13, 4, { 1: '#ff9ad0', 2: '#ff6b5e', 3: '#7ed957' }[v], 2); at += v * 18; } }); else { path(c, 5, INK, [-32, -70], [32, -70]); poly(c, INK, 0, [0, -68], [-8, -54], [8, -54]); dot(c, -10, -81, 7, '#a7d58a', 2); dot(c, -10, -94, 7, '#a7d58a', 2); dot(c, 22, -81, 7, '#a7d58a', 2); } if (done) { dot(c, 40, -112, 13, '#7ed957', 3); path(c, 4, PAPER, [34, -112], [38, -107], [46, -117]); } c.restore(); });
    if (setReady(P, 'igel')) for (let i = 0; i < 7; i++) add(2, () => { const x = ((i * 190 + t * 22) % 1350 - this.cam) * u, y = this.geo().hz + Math.sin(t * .9 + i * 2) * 60 * u + i * 12 * u, f = Math.abs(Math.sin(t * 9 + i)) * 9 * u + 2, k = ['#ff8fb1', '#ffd23f', '#c99cff'][i % 3]; oval(c, x - f, y, f, 10 * u, k); oval(c, x + f, y, f, 10 * u, k); path(c, 3 * u, INK, [x, y - 8 * u], [x, y + 8 * u]); });
  }
  hintAt() { const P = G.P, W = waiting(P, this.id); if (this.carry) return this.px(this.cam + this.geo().view / 2, .7); if (W) return this.px(DOCK, -.05); const n = solved(P, this.id), k = suggest(P, Date.now(), ISLES[this.id].skills), w = SITES[this.id].find(w => w.k === k); if (!n || this.idle > 9) return this.px(w.x, .18); }
  draw(c) {
    const { id, L } = this, g = this.geo(), { u, hz } = g, P = G.P, X = x => (x - this.cam) * u;
    sky(c, '#6fc8f2', '#d8f0ea', hz); for (const i of [0, 1, 2]) spr(c, 'cloud', ((i * 430 + G.T * 8 - this.cam * .2 * u) % (G.W + 260) + G.W + 260) % (G.W + 260) - 130, hz * (.2 + i * .17), .9 * u);
    if (this.fly) { const x = X(this.fly - 200), y = hz * .55 + Math.sin(G.T) * 8; spr(c, 'balloon', x, y, u * .9); }
    for (const [x, w, h] of [[120, 300, 120], [520, 380, 170], [960, 260, 100]]) { const a = (x - this.cam * .35) * u; if (id === 'cubes') poly(c, L.far, 0, [a - w * .5 * u, hz], [a, hz - h * u], [a + w * .5 * u, hz]); else oval(c, a, hz, w * .45 * u, h * .35 * u, L.far); }
    c.fillStyle = '#3fb4c9'; c.fillRect(0, hz - 22 * u, G.W, 90 * u); waves(c, hz - 14 * u, hz, -this.cam * u);
    if (waiting(P, id)) { const b = Math.sin(G.T * 2) * 3; c.save(); c.translate(X(DOCK), hz - 26 * u + b); c.scale(u * .9, u * .9); ship(c, 0, 0, 100, { col: '#8a5bd6' }); spr(c, 'gift', -38, 2, .95 + Math.sin(G.T * 5) * .03); c.restore(); }
    c.fillStyle = L.ground; c.fillRect(0, hz + 2, G.W, G.H); c.fillStyle = L.edge; c.fillRect(0, hz, G.W, 7 * u); c.fillStyle = L.dark; for (let i = 0; i < 46; i++) { const [x, y] = this.px((i * 197) % WORLD, .06 + (i * 83 % 97) / 100); c.fillRect(x, y, 16 * u, 4 * u); }
    const list = []; const add = (y, f) => list.push([y, f]);
    for (const [x, y, k] of L.trees) add(y, () => spr(c, k, ...this.px(x, y), u * 1.1));
    const W = this.px(WORK, .3); if (id === 'igel') this.igel(c, add); else
    if (id === 'cargo') {
      if (P.bag.loco || P.bag.wagon || P.bag.station) { const [, y] = this.px(0, RAIL); path(c, 9 * u, '#8a6a4a', [0, y + 2], [G.W, y + 2]); path(c, 3 * u, '#dfe7ee', [0, y], [G.W, y]); }
      add(.1, () => { c.save(); c.translate(...this.px(WORK - 110, .14)); c.scale(u, u); crane(c, 0, 0, 190, 150, 70 + Math.sin(G.T * .7) * 40, -105); c.restore(); });
      add(.3, () => { c.save(); c.translate(...W); c.scale(u, u); pallet(c, -150, 0, 84); pallet(c, -150, -37, 84); pallet(c, -60, 0, 84); crate(c, 32, 0, 22); crate(c, 56, 0, 22); crate(c, 44, -22, 22); c.restore(); });
      add(.32, () => { const n = slideParts(P), [x, y] = this.px(SLIDE, .32), s = u * 1.9 * (1 + (this.pop.slide || 0) * .06), h = 90 * s; if (n < 3) spr(c, 'slide', x, y, s, { alpha: .22 }); if (n) { c.save(); c.beginPath(); c.rect(x - 200, y - h * n / 3, 400, h); c.clip(); spr(c, 'slide', x, y, s); c.restore(); } if (n < 3) for (let i = 0; i < 3; i++) dot(c, x + (i - 1) * 26 * u, y + 24 * u, 9 * u, i < n ? '#ffd23f' : PAPER, 2.5); });
    } else {
      add(.3, () => { c.save(); c.translate(W[0] - 30 * u, W[1] - 20 * u); cubesArt(c, [[2, 1], [1, 0]], 36 * u); c.restore(); });
      P.homes.forEach((h, i) => add(.2, () => { const [x, y] = this.px(HOMES[i], .2), k = this.pop['home' + i] || 0, a = 24 * u; c.save(); c.translate(x, y - (h.length + h[0].length) / 4 * a); cubesArt(c, h, a * (1 + Math.sin(k * 9) * .05 * k), { floor: false, roof: true, line: 2, tint: P.farben[i] }); c.restore(); if (k) spr(c, 'heart', x, y - (120 + (1 - k) * 40) * u, u * .7, { alpha: k }); }));
      if (setReady(P, 'cubes')) { const p = [480, 660, 840, 1020, 1120].map(x => this.px(x, -.02)); p.slice(1).forEach((b, i) => { const a = p[i]; for (let t = 0; t < 1; t += .125) { const x = lerp(a[0], b[0], t), y = a[1] - 130 * u + Math.sin(t * Math.PI) * 26 * u, w = 9 * u; poly(c, ['#ff6b5e', '#ffd23f', '#7ed957', '#6fc8f2'][Math.round(t * 8) % 4], 1.5, [x - w, y], [x + w, y], [x, y + 18 * u]); } path(c, 5 * u, '#a0744b', [b[0], b[1]], [b[0], b[1] - 134 * u]); }); }
    }
    if (id !== 'igel') add(.34, () => { const [x, y] = this.px(WORK + (id === 'cargo' ? 0 : 75), .36); spr(c, L.friend + '-' + (solved(P, id) ? 'joy' : 'smile'), x, y, u * .85); const b = [x, y - 104 * u]; c.save(); c.translate(...b); c.scale(u, u); bubble(c, 0, Math.sin(G.T * 2) * 3, 84, 62); c.translate(0, Math.sin(G.T * 2) * 3); if (id === 'cargo') { crate(c, -32, -28, 30); path(c, 6, INK, [13, -44], [31, -44]); path(c, 6, INK, [22, -53], [22, -35]); } else { c.translate(0, -36); cubesArt(c, [[2, 1]], 17, { floor: false, line: 2 }); } c.restore(); });
    for (const k of allGifts(id)) if (P.bag[k] && k !== this.carry) { const s = this.spot(k), q = P.bag[k] - 1, p = this.pop[k] || 0; if (this.run && k !== 'station' && k in TRAIN) continue; if (k === 'balloon' && this.fly) continue; add(s.y, () => { const [x, y] = this.px(s.x, s.y); gift(c, k, q, x, y, u * (k in TRAIN ? .95 : .78) * (1 + Math.sin(p * 10) * .12 * p)); }); }
    if (this.run) add(RAIL + .001, () => { const x = this.train(), y = this.px(0, RAIL)[1], j = Math.abs(Math.sin(G.T * 14)) * 2; gift(c, 'wagon', P.bag.wagon - 1, X(x - 108), y - j, u * .95, { }); gift(c, 'loco', P.bag.loco - 1, X(x), y + j - 2, u * .95); drawFox(c, look(P), 'joy', X(x - 108), y - 50 * u, u * .5); if (Math.random() < .3) burst(X(x - 34), y - 74 * u, 1, { cols: ['#ffffff'], v: 50, g: -60, s: 1.6 }); });
    if (!this.run) { const r = this.ride; if (r) add(.33, () => { const [x, y] = this.px(SLIDE, .32), s = 1.9 * u, P4 = [[-25, 0], [-25, -72], [14, -42], [64, -6]], t = r.t, q = t < .5 ? [P4[0], P4[1], t * 2] : t < .75 ? [P4[1], P4[2], (t - .5) * 4] : [P4[2], P4[3], (t - .75) * 4]; drawFox(c, look(P), t < .5 ? 'smile' : 'joy', x + lerp(q[0][0], q[1][0], q[2]) * s, y + lerp(q[0][1], q[1][1], q[2]) * s, u * .62); }); else add(this.y, () => { const [x, y] = this.px(this.x, this.y); drawFox(c, look(P), this.carry ? 'joy' : 'smile', x, y - (this.to ? Math.abs(Math.sin(G.T * 11)) * 9 * u : 0), u * .72, { flip: this.face || 1 }); }); }
    list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (this.carry) { const [x, y] = this.ghost || this.px(this.x + 90, this.y); gift(c, this.carry, P.bag[this.carry] - 1, x, y - Math.abs(Math.sin(G.T * 4)) * 8, u * .85, { alpha: .9 }); }
    const h = this.idle > 1.6 && !this.to && !this.ride && !this.run && this.hintAt(); if (h) spr(c, 'hand', clamp(h[0], 40, G.W - 40), h[1] + Math.abs(Math.sin(G.T * 3)) * 14, .9 * u);
  }
}
