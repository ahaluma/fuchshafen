// Eine Spielinsel zum Herumlaufen: nur Arbeitsplätze und der Tierfreund. Hier wächst und sammelt sich nichts an, das gehört alles auf die Heimatinsel.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, Scene, bubble, clamp, crate, dot, go, lerp, look, oval, pallet, path, poly, box, sky, text, waves } from './core.js';
import { suggest } from './lernen.js';
import { ORTE_BAHN } from './bahn.js';
import { ORTE as EIS } from './eis.js';
import { ORTE_OBST } from './obst.js';
import { ORTE_SPIEGEL } from './spiegel.js';
import { ISLES, solved } from './logic.js';
import { ORT_RUTSCHE } from './spielhaus.js';
import { ORTE_STRAND } from './strand.js';
import { ORTE_WALD, ORT_MASCHINE } from './wald.js';
import { crane, cubesArt, petArt } from './things.js';
const WORLD = { bahn: 1250, igel: 1760, wald: 1740, strand: 1440, eis: 1840, obst: 1250, spiegel: 1600, cargo: 900, cubes: 900 }, WORK = 330;
const ORTE = { ...EIS, ...ORTE_OBST, ...ORTE_SPIEGEL, ...ORTE_WALD, ...ORTE_STRAND, ...ORTE_BAHN, maschine: ORT_MASCHINE, rutsch: ORT_RUTSCHE };
/** Arbeitsplätze. find sind Entdeckerorte mit goldenem Schild. */
const SITES = { bahn: [{ k: 'uhr', x: 210, y: .3 }, { k: 'gleis', x: 610, y: .3 }, { k: 'fahrplan', x: 910, y: .3 }, { k: 'runden', x: 1120, y: .8, find: 'runden' }], wald: ['sortier', 'blick', 'vogel', 'specht', 'wippe'].map((k, i) => ({ k, x: [210, 610, 930, 1230, 1540][i], y: .3 })), strand: ['plan', 'treppe', 'platz', 'glueck'].map((k, i) => ({ k, x: [210, 610, 930, 1240][i], y: .3 })), spiegel: [{ k: 'spiegel', x: 210, y: .3 }, { k: 'muster', x: 610, y: .3 }, { k: 'form', x: 910, y: .3 }, { k: 'fehler', x: 1380, y: .3 }, { k: 'achsen', x: 1120, y: .8, find: 'achsen' }], obst: [{ k: 'beet', x: 210, y: .3 }, { k: 'teilen', x: 610, y: .3 }, { k: 'markt', x: 910, y: .3 }, { k: 'reihen', x: 1120, y: .8, find: 'beete' }], eis: [{ k: 'weg', x: 210, y: .3 }, { k: 'zahl', x: 610, y: .3 }, { k: 'eis', x: 900, y: .3 }, { k: 'becher', x: 1110, y: .8, find: 'sorten' }, { k: 'maschine', x: 1320, y: .3 }, { k: 'rutsch', x: 1640, y: .3 }], cargo: [{ k: 'cargo', x: WORK, y: .3 }], cubes: [{ k: 'cubes', x: WORK, y: .3 }], igel: [{ k: 'bach', x: 210, y: .3 }, { k: 'hase', x: 540, y: .3 }, { k: 'floss', x: 860, y: .3 }, { k: 'haus', x: 1240, y: .3 }, { k: 'stimmt', x: 1560, y: .3 }, { k: 'bruecken', x: 390, y: .8, find: 'bach' }, { k: 'hebel', x: 1010, y: .8, find: 'hebel' }] };
const LOOK = {
  bahn: { friend: 'cat', ground: '#d3d99a', dark: '#bfc683', edge: '#8f9a55', far: '#a9c8a0', trees: [[50, .02, 'pine'], [395, .02, 'tree2'], [1070, .03, 'pine'], [1215, .1, 'tree2'], [70, .95, 'tree']] },
  wald: { friend: 'owl', ground: '#93c97a', dark: '#7fb866', edge: '#55904a', far: '#6fb07a', trees: [[50, .02, 'tree2'], [395, .02, 'pine'], [775, .02, 'pine'], [1085, .02, 'tree2'], [1390, .02, 'pine'], [1700, .05, 'tree2'], [70, .95, 'pine']] },
  strand: { friend: 'parrot', ground: '#f2dca6', dark: '#e5ca8b', edge: '#c9a765', far: '#9bd8c4', trees: [[50, .02, 'palm'], [395, .02, 'palm'], [770, .02, 'palm'], [1400, .05, 'palm'], [70, .95, 'palm']] },
  igel: { friend: 'igel', ground: '#b9df86', dark: '#a3cf6e', edge: '#7cab4f', far: '#9ccf8a', trees: [[50, .02, 'tree'], [370, 0, 'tree2'], [1060, .02, 'tree2'], [1400, .02, 'tree'], [1725, .05, 'tree2'], [60, .95, 'tree2']] },
  eis: { friend: 'seal', ground: '#eef7fc', dark: '#d5e9f3', edge: '#9cc7dc', far: '#b9dcf0', trees: [[50, .02, 'snowpine'], [390, .02, 'snowpine'], [1060, .03, 'snowpine'], [1180, .02, 'snowpine'], [1470, .03, 'snowpine'], [1800, .08, 'snowpine'], [70, .95, 'snowpine']] },
  obst: { friend: 'monkey', ground: '#c9e08a', dark: '#b2cf6f', edge: '#86a94b', far: '#9ccf8a', trees: [[50, .02, 'tree2'], [395, .02, 'tree'], [1070, .03, 'tree2'], [1215, .1, 'tree'], [70, .95, 'tree']] },
  spiegel: { friend: 'turtle', ground: '#dccdf2', dark: '#c9b6e6', edge: '#9a82c4', far: '#c7b3e6', trees: [[50, .02, 'pine'], [395, .02, 'tree2'], [1070, .03, 'pine'], [1215, .02, 'tree2'], [1560, .05, 'pine'], [70, .95, 'pine']] },
  cargo: { friend: 'penguin', ground: '#ecd3a0', dark: '#dcbf87', edge: '#b98d5c', far: '#9bd8c4', trees: [[40, .05, 'palm'], [850, .06, 'palm'], [90, .95, 'palm']] },
  cubes: { friend: 'bear', ground: '#a4db7d', dark: '#8fcb68', edge: '#6aa84c', far: '#b9a6dc', trees: [[30, .02, 'pine'], [110, .1, 'pine'], [860, .08, 'pine'], [60, .95, 'pine']] },
};
export class Isle extends Scene {
  /** nav: { map, work } */
  constructor(id, nav) { super(); this.id = id; this.nav = nav; this.L = LOOK[id]; this.w = WORLD[id]; this.x = clamp(G.P.at?.[id] ?? (['eis', 'obst', 'spiegel', 'wald', 'strand', 'bahn'].includes(id) ? 455 : SITES[id].length > 1 ? 480 : WORK + 175), 40, this.w - 40); this.y = .55; this.to = null; this.cam = null; }
  geo() { const u = clamp(Math.min(G.H / (G.phone ? 440 : 560), G.W / 430), .55, 1.6), hz = Math.round(G.H * .46), d = G.H * .4; return { u, hz, d, view: G.W / u }; }
  px(x, y) { const g = this.geo(); return [(x - this.cam) * g.u, g.hz + 22 * g.u + y * g.d]; }
  buttons() { return [this.corner('bMap', () => this.nav.map())]; }
  /** Was liegt unter dem Finger? Vorne zuerst. */
  at(X, Y) {
    const { u } = this.geo(), near = (x, y, w, h) => { const [a, b] = this.px(x, y); return Math.abs(X - a) < Math.max(28, w * u / 2) && Y < b + 14 && Y > b - Math.max(54, h * u); };
    return [...SITES[this.id]].sort((a, b) => b.y - a.y).find(w => near(w.x, w.y, w.find ? 120 : 210, w.find ? 120 : 190))?.k || null;
  }
  world(X, Y) { const g = this.geo(); return { x: clamp(X / g.u + this.cam, 40, this.w - 40), y: clamp((Y - g.hz - 22 * g.u) / g.d, .12, 1) }; }
  up(X, Y) {
    const k = this.at(X, Y), w = SITES[this.id].find(w => w.k === k), goal = w ? { x: w.x + (w.find ? (w.x > this.w - 130 ? -80 : 80) : SITES[this.id].length > 1 ? 130 : 165), y: w.find ? w.y : .42 } : this.world(X, Y); if (X < 0) return; this.to = { ...goal, act: k }; sfx.tap();
  }
  arrive(k) { G.P.at = { ...G.P.at, [this.id]: this.x }; const c = this.px(this.x, this.y); if (SITES[this.id].some(w => w.k === k)) go(() => this.nav.work(k), ...c); }
  update(dt) {
    const g = this.geo(); if (this.to) { const dx = this.to.x - this.x, dy = (this.to.y - this.y) * 260, l = Math.hypot(dx, dy), s = 300 * dt; this.face = Math.abs(dx) > 2 ? Math.sign(dx) : this.face; if (l <= s) { this.x = this.to.x; this.y = this.to.y; const a = this.to.act; this.to = null; this.arrive(a); } else { this.x += dx / l * s; this.y += dy / l * s / 260; } }
    const max = this.w - g.view, want = max < 0 ? max / 2 : clamp(this.x - g.view / 2, 0, max); this.cam = this.cam === null ? want : lerp(this.cam, want, 1 - Math.exp(-dt * 5));
  }
  /** Igelinsel: Bach, Kaninchenbau und Teich, dazu die Schilder der Entdeckerorte. */
  igel(c, add) {
    const { u } = this.geo(), P = G.P, t = G.T, [bx, by] = this.px(210, 0), [, be] = this.px(210, .3); c.fillStyle = '#3fb4c9'; c.beginPath(); c.moveTo(bx - 40 * u, by - 24 * u); c.lineTo(bx + 40 * u, by - 24 * u); c.quadraticCurveTo(bx + 52 * u, be, bx + 78 * u, be + 26 * u); c.quadraticCurveTo(bx, be + 52 * u, bx - 78 * u, be + 26 * u); c.quadraticCurveTo(bx - 52 * u, be, bx - 40 * u, by - 24 * u); c.fill();
    const say = (x, y, f) => { c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 3); c.scale(u, u); bubble(c, 0, 0, 84, 58); f(); c.restore(); };
    add(.2, () => { const [x, y] = this.px(210, .2); c.save(); c.translate(x, y); c.scale(u, u); box(c, -58, -10, 58, 18, 5, '#7ed957'); c.setLineDash([6, 6]); box(c, 2, -10, 56, 18, 5, null, 3); c.restore(); });
    add(.31, () => { const [x, y] = this.px(300, .31); petArt(c, 'igel', solved(P, 'igel') ? 'joy' : 'smile', x, y, u * .78); say(x, y - 96 * u, () => { box(c, -30, -52, 30, 16, 5, '#ff6b5e'); box(c, 0, -52, 30, 16, 5, '#7ed957'); path(c, 4, INK, [-30, -27], [30, -27]); }); });
    add(.3, () => { const [x, y] = this.px(540, .3); oval(c, x, y, 120 * u, 62 * u, '#8fcb68'); c.fillStyle = this.L.ground; c.fillRect(x - 125 * u, y, 250 * u, 64 * u); oval(c, x - 52 * u, y - 4 * u, 30 * u, 24 * u, '#6b4a30'); spr(c, 'bunny-smile', x - 52 * u, y, u * .36); spr(c, 'bunny-joy', x + 40 * u, y + 6 * u - Math.abs(Math.sin(t * 2)) * 8 * u, u * .6); say(x + 40 * u, y - 106 * u, () => spr(c, 'carrot', 0, -20, .95)); });
    add(.3, () => { const [x, y] = this.px(860, .3); oval(c, x, y, 130 * u, 32 * u, '#3fb4c9'); c.save(); c.translate(x, y - 4 * u); c.rotate(Math.sin(t) * .06); c.scale(u, u); box(c, -76, 0, 152, 15, 7, '#c07a4a'); spr(c, 'mouse-smile', -44, 0, .5); spr(c, 'mouse-smile', 44, 0, .5); c.restore(); say(x, y - 84 * u, () => { dot(c, -24, -44, 9, '#c4b8ae', 2.5); dot(c, 24, -44, 9, '#c4b8ae', 2.5); path(c, 5, INK, [-8, -48], [8, -48]); path(c, 5, INK, [-8, -39], [8, -39]); }); });
    add(.3, () => { const [x, y] = this.px(1240, .3); c.save(); c.translate(x, y); c.scale(u, u); oval(c, 0, 4, 108, 14, 'rgba(36,64,90,.12)'); box(c, -74, -74, 148, 76, 10, '#fff1d6', 4); poly(c, '#a5673f', 4, [-94, -70], [0, -132], [94, -70]); box(c, -18, -50, 36, 52, 16, '#c98f5e', 4); dot(c, 9, -22, 3.5, '#ffd23f', 2); for (const d of [-1, 1]) dot(c, d * 46, -38, 14, '#bfe6fa', 3.5); c.restore(); say(x, y - 138 * u, () => { for (const d of [-1, 1]) { box(c, d * 17 - 13, -61, 26, 35, 6, '#6fa8dc', 2.5); spr(c, 'spark', d * 17, -43, .42); } }); });
    add(.3, () => { const [x, y] = this.px(1560, .3); c.save(); c.translate(x, y); c.scale(u, u); oval(c, 0, 3, 96, 12, 'rgba(36,64,90,.12)'); petArt(c, 'igel', 'smile', 48, 0, .7); box(c, -84, -46, 92, 46, 9, '#dba466', 4); for (let i = 0; i < 3; i++) { box(c, -78 + i * 28, -40, 24, 34, 5, '#f6dcb4', 2); spr(c, 'carrot', -66 + i * 28, -6, .66); } c.restore(); say(x, y - 104 * u, () => { path(c, 7, '#35b36b', [-28, -43], [-18, -32], [-2, -54]); text(c, '?', 20, -43, 34); }); });
    for (const w of SITES.igel.filter(w => w.find)) add(w.y, () => { const [x, y] = this.px(w.x, w.y), done = P.found[w.find].done; c.save(); c.translate(x, y); c.scale(u, u); path(c, 9, '#a0744b', [0, 0], [0, -50]); box(c, -44, -112, 88, 66, 14, '#ffc933', 4); if (w.k === 'bruecken') [[3], [1, 2], [2, 1]].forEach((b, i) => { let at = -27; for (const v of b) { box(c, at, -103 + i * 17, v * 18, 13, 4, { 1: '#ff9ad0', 2: '#ff6b5e', 3: '#7ed957' }[v], 2); at += v * 18; } }); else { path(c, 5, INK, [-32, -70], [32, -70]); poly(c, INK, 0, [0, -68], [-8, -54], [8, -54]); dot(c, -10, -81, 7, '#a7d58a', 2); dot(c, -10, -94, 7, '#a7d58a', 2); dot(c, 22, -81, 7, '#a7d58a', 2); } if (done) { dot(c, 40, -112, 13, '#7ed957', 3); path(c, 4, PAPER, [34, -112], [38, -107], [46, -117]); } c.restore(); });
  }
  /** Arbeitsplätze mit Zeichen in der Sprechblase, dazu der Tierfreund und die Schilder der Entdeckerorte. */
  orte(c, add) {
    const { u } = this.geo(), P = G.P, k = .86; SITES[this.id].forEach((w, i) => add(w.y, () => { const [x, y] = this.px(w.x, w.y), o = ORTE[w.k]; c.save(); c.translate(x, y); c.scale(u, u);
      if (w.find) { path(c, 9, '#a0744b', [0, 0], [0, -50]); box(c, -44, -112, 88, 66, 14, '#ffc933', 4); o.zeichen(c); if (P.found[w.find].done) { dot(c, 40, -112, 13, '#7ed957', 3); path(c, 4, PAPER, [34, -112], [38, -107], [46, -117]); } } else { c.save(); c.scale(k, k); oval(c, 0, 2, 96, 12, 'rgba(36,64,90,.12)'); o.art(c); c.restore(); c.translate(0, -128 + Math.sin(G.T * 2 + i * 2) * 3); bubble(c, 0, 0, 84, 58); o.zeichen(c); }
      c.restore(); })); const [fx, fy] = this.px(365, .55); add(.55, () => petArt(c, this.L.friend, solved(P, this.id) ? 'joy' : 'smile', fx, fy, u * .74));
  }
  hintAt() { const P = G.P, n = solved(P, this.id), k = suggest(P, Date.now(), ISLES[this.id].skills), w = SITES[this.id].find(w => w.k === k); if (!n || this.idle > 9) return this.px(w.x, .18); }
  draw(c) {
    const { id, L } = this, g = this.geo(), { u, hz } = g, P = G.P, X = x => (x - this.cam) * u;
    sky(c, '#6fc8f2', '#d8f0ea', hz); for (const i of [0, 1, 2]) spr(c, 'cloud', ((i * 430 + G.T * 8 - this.cam * .2 * u) % (G.W + 260) + G.W + 260) % (G.W + 260) - 130, hz * (.2 + i * .17), .9 * u);
    for (const [x, w, h] of [[120, 300, 120], [520, 380, 170], [960, 260, 100]]) { const a = (x - this.cam * .35) * u; if (id === 'cubes' || id === 'eis') poly(c, L.far, 0, [a - w * .5 * u, hz], [a, hz - h * u], [a + w * .5 * u, hz]); else oval(c, a, hz, w * .45 * u, h * .35 * u, L.far); }
    c.fillStyle = '#3fb4c9'; c.fillRect(0, hz - 22 * u, G.W, 90 * u); waves(c, hz - 14 * u, hz, -this.cam * u);
    c.fillStyle = L.ground; c.fillRect(0, hz + 2, G.W, G.H); c.fillStyle = L.edge; c.fillRect(0, hz, G.W, 7 * u); c.fillStyle = L.dark; for (let i = 0; i < 46; i++) { const [x, y] = this.px((i * 197) % this.w, .06 + (i * 83 % 97) / 100); c.fillRect(x, y, 16 * u, 4 * u); }
    const list = []; const add = (y, f) => list.push([y, f]);
    for (const [x, y, k] of L.trees) add(y, () => spr(c, k, ...this.px(x, y), u * 1.1));
    const W = this.px(WORK, .3); if (id === 'igel') this.igel(c, add); else if (ORTE[SITES[id][0].k]) this.orte(c, add); else
    if (id === 'cargo') {
      add(.1, () => { c.save(); c.translate(...this.px(WORK - 110, .14)); c.scale(u, u); crane(c, 0, 0, 190, 150, 70 + Math.sin(G.T * .7) * 40, -105); c.restore(); });
      add(.3, () => { c.save(); c.translate(...W); c.scale(u, u); pallet(c, -150, 0, 84); pallet(c, -150, -37, 84); pallet(c, -60, 0, 84); crate(c, 32, 0, 22); crate(c, 56, 0, 22); crate(c, 44, -22, 22); c.restore(); });
    } else {
      add(.3, () => { c.save(); c.translate(W[0] - 30 * u, W[1] - 20 * u); cubesArt(c, [[2, 1], [1, 0]], 36 * u); c.restore(); });
    }
    if (id === 'cargo' || id === 'cubes') add(.34, () => { const [x, y] = this.px(WORK + (id === 'cargo' ? 0 : 75), .36); spr(c, L.friend + '-' + (solved(P, id) ? 'joy' : 'smile'), x, y, u * .85); const b = [x, y - 104 * u]; c.save(); c.translate(...b); c.scale(u, u); bubble(c, 0, Math.sin(G.T * 2) * 3, 84, 62); c.translate(0, Math.sin(G.T * 2) * 3); if (id === 'cargo') { crate(c, -32, -28, 30); path(c, 6, INK, [13, -44], [31, -44]); path(c, 6, INK, [22, -53], [22, -35]); } else { c.translate(0, -36); cubesArt(c, [[2, 1]], 17, { floor: false, line: 2 }); } c.restore(); });
    add(this.y, () => { const [x, y] = this.px(this.x, this.y); drawFox(c, look(P), 'smile', x, y - (this.to ? Math.abs(Math.sin(G.T * 11)) * 9 * u : 0), u * .72, { flip: this.face || 1 }); });
    list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    const h = this.idle > 1.6 && !this.to && this.hintAt(); if (h) spr(c, 'hand', clamp(h[0], 40, G.W - 40), h[1] + Math.abs(Math.sin(G.T * 3)) * 14, .9 * u);
  }
}
