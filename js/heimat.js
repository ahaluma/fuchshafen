// Die Heimatinsel: Haus, Freunde, Bootssteg und viel Platz für Geschenke. Hier gibt es keine Aufgaben.
// Nahsicht folgt dem Fuchs, Fernsicht zeigt die ganze Insel. Aufstellen geht immer in der Fernsicht, immer nur mit Tippen.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, Scene, box, burst, clamp, dot, lerp, look, okBtn, oval, path, poly, text, waves } from './core.js';
import { BAEUME, FREUNDE, HAUS, LAND, SCHUPPEN, STEG, TUER, boatOf, boatsWaiting, hidden, houseRoom, houseWaiting, hutOf, inside, makeRoom, packed, save, settle, solved, stars, takeBoat } from './logic.js';
import { drawBoat } from './sterne.js';
import { gift, petArt } from './things.js';
const BOOT = { x: 1175, y: 120 }, PAKET = { x: 1010, y: 84 };
const rim = (a, b) => Array.from({ length: 60 }, (_, i) => { const t = i / 60 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.abs(c) ** .77 * a, Math.sign(s) * Math.abs(s) ** .77 * b]; });
const FOAM = rim(LAND.a + 70, LAND.b + 62), SAND = rim(LAND.a + 42, LAND.b + 36), GRAS = rim(LAND.a, LAND.b);
const BLUMEN = Array.from({ length: 200 }, (_, i) => ({ x: Math.abs(Math.sin(i * 12.9 + 1) * 43758) % 1 * 1800 - 900, y: Math.abs(Math.sin(i * 78.2 + 2) * 12543) % 1 * 800 - 400, k: 'fl' + i % 4 })).filter(f => inside(f.x, f.y, .8) && !(Math.abs(f.x) < 300 && f.y < 0) && Math.abs(f.y - 70) > 45);
export class Heimat extends Scene {
  constructor(nav) { super(); this.nav = nav; const p = G.P.pos || TUER; this.x = p.x; this.y = p.y; this.face = 1; this.to = null; this.far = false; this.deco = false; this.carry = null; this.page = 0; this.pop = {}; this.grow = null; this.view = null; }
  /* ---------- Ansicht ---------- */
  trayH() { return this.deco ? (G.phone ? 78 : 112) + G.bottom : 0; }
  want() {
    const H = G.H - this.trayH(); if (this.far || this.deco) { const s = Math.min(G.W / 2460, H / 1010); return { s, x: 145, y: -8, m: H / 2 }; }
    const s = clamp(Math.min(G.H / 520, G.W / 560), .5, 1.5), w = G.W / 2 / s, h = G.H / 2 / s, f = this.grow ? { x: HAUS.x, y: HAUS.y - 40 } : this.show ? BOOT : this, high = f !== BOOT && Math.abs(f.x) < 420 && f.y < 160 ? (houseRoom(G.P)[1] - 150) * .6 : 0; return { s, x: clamp(f.x, Math.min(0, w - 1120), Math.max(0, 1420 - w)), y: clamp(f.y - 70 - high, Math.min(0, h - 560), Math.max(0, 560 - h)), m: G.H / 2 };
  }
  sx(x) { return (x - this.view.x) * this.view.s + G.W / 2; }
  sy(y) { return (y - this.view.y) * this.view.s + this.view.m; }
  world(X, Y) { const v = this.view; return { x: (X - G.W / 2) / v.s + v.x, y: (Y - v.m) / v.s + v.y }; }
  /* ---------- Knöpfe ---------- */
  buttons() {
    const r = this.btnR(), low = G.H - G.bottom - r - 12; if (this.grow || this.show) return [];
    if (this.deco) { const c = this.cells(), b = [okBtn(G.W - r - 12, G.top + r + 12, r, () => { this.deco = false; this.carry = this.ghost = null; sfx.pick(); })]; if (c.pages > 1) b.push({ id: 'bNext', key: 'bNext', r: r * .9, x: G.W - r - 10, y: G.H - this.trayH() / 2 - G.bottom / 2, act: () => { this.page = (c.page + 1) % c.pages; } }); return b; }
    const n = packed(G.P).length, star = this.corner('bStar', () => this.nav.sky()), bag = this.corner('bBag', () => { if (!Object.keys(G.P.bag).length) return this.nav.shelf(); this.deco = true; this.to = null; this.page = 0; }, true); star.x += r * 2 + 14;
    return [this.corner('bBack', () => this.nav.title()), { ...star, draw: c => { spr(c, 'bStar', 0, 0, r / 45); text(c, stars(G.P), 0, r * .06, r * (stars(G.P) > 99 ? .5 : .62)); } }, { ...bag, draw: c => { spr(c, 'bBag', 0, 0, r / 45); if (n) { dot(c, r * .74, r * .7, r * .44, '#e8435a', 2.5); text(c, n, r * .74, r * .7, r * .5, PAPER); } } },
      { id: 'bMap', key: 'bMap', r, x: r + 12, y: low, act: () => this.nav.map() }, { id: 'bWide', key: this.far ? 'bNear' : 'bWide', r, x: G.W - r - 12, y: low, act: () => { this.far = !this.far; } }];
  }
  /** Leiste mit den Geschenken, die noch keinen Platz haben. */
  cells() { const all = packed(G.P).filter(k => k !== this.carry || !G.P.heim[k]), h = this.trayH() - G.bottom, more = all.length * h > G.W - 24, per = Math.max(1, Math.floor((G.W - 24 - (more ? this.btnR() * 2 + 16 : 0)) / h)), pages = Math.max(1, Math.ceil(all.length / per)), page = Math.min(this.page, pages - 1); return { page, pages, h, list: all.slice(page * per, page * per + per).map((k, i) => ({ k, x: 12 + h * (i + .5), y: G.H - this.trayH() + h / 2 })) }; }
  /* ---------- Tippen ---------- */
  at(X, Y) {
    const near = (x, y, w, h) => Math.abs(X - this.sx(x)) < Math.max(26, w / 2 * this.view.s) && Y < this.sy(y) + 14 && Y > this.sy(y) - Math.max(46, h * this.view.s), P = G.P;
    const gap = k => Math.hypot(X - this.sx(P.heim[k].x), Y - this.sy(P.heim[k].y - 45)), k = Object.keys(P.heim).filter(k => near(P.heim[k].x, P.heim[k].y, 110, 120)).sort((a, b) => gap(a) - gap(b))[0]; if (k) return { k, gift: true }; if (this.deco) return null;
    const f = Object.keys(FREUNDE).find(f => near(FREUNDE[f].x, FREUNDE[f].y, 110, 130)); if (f) return { k: f, friend: true }; if (near(SCHUPPEN.x, SCHUPPEN.y, 170, 170)) return { k: 'hafen' };
    const [w, h] = houseRoom(P); if (near(HAUS.x, HAUS.y, w * 2 - 30, h - 10)) return { k: 'haus' }; if (near(BOOT.x, BOOT.y + 50, 330, 240) || near(PAKET.x, PAKET.y + 30, 190, 120)) return { k: 'steg' }; return null;
  }
  down(X, Y) {
    if (this.grow || this.show) return; this.from = [X, Y]; this.drag = this.fresh = false; if (!this.deco) return;
    if (Y > G.H - this.trayH()) { const c = this.cells().list.find(c => Math.abs(X - c.x) < this.cells().h / 2); if (c) { this.carry = c.k; this.fresh = true; sfx.pick(); } else if (this.carry && G.P.heim[this.carry]) { delete G.P.heim[this.carry]; this.carry = null; this.from = null; save(); sfx.tap(); } return; }
    if (!this.carry) { const o = this.at(X, Y); if (o) { this.carry = o.k; this.fresh = true; sfx.pick(); } }
  }
  move(X, Y) { if (!this.from) return; if (Math.hypot(X - this.from[0], Y - this.from[1]) > 14) this.drag = true; if (this.carry && this.drag) this.ghost = [X, Y]; }
  up(X, Y) {
    if (!this.from) return; this.from = this.ghost = null; if (X < 0) return;
    if (this.deco) { if (!this.carry || (this.fresh && !this.drag)) return; if (Y > G.H - this.trayH()) { delete G.P.heim[this.carry]; this.carry = null; save(); return; } return this.put(X, Y); }
    const o = this.at(X, Y), P = G.P, w = this.world(X, Y); let goal = { x: w.x, y: w.y };
    if (o?.gift || o?.friend) { const p = o.gift ? P.heim[o.k] : FREUNDE[o.k]; this.pop[o.k] = 1; if (o.gift) { sfx.gift(); burst(this.sx(p.x), this.sy(p.y - 70), 12, o.k === 'fountain' ? { cols: ['#8fd8f2', '#d5f3ff'], v: 320 } : {}); } else { sfx.boing(); burst(this.sx(p.x), this.sy(p.y - 110), 5, { key: 'heart', s: .4, v: 160, g: 60 }); } goal = { x: p.x + (Math.sign(this.x - p.x) || 1) * 90, y: p.y + 10 }; }
    else if (o) { goal = { haus: TUER, hafen: { x: SCHUPPEN.x, y: SCHUPPEN.y + 50 }, steg: STEG }[o.k]; sfx.tap(); } else sfx.tap();
    for (let i = 0; i < 40 && !inside(goal.x, goal.y, .95); i++) goal = { x: goal.x * .95, y: goal.y * .95 }; if (hidden(P, goal.x, goal.y)) goal = { x: goal.x, y: HAUS.y + 45 }; this.to = { ...goal, act: o && !o.gift && !o.friend ? o.k : null };
  }
  put(X, Y) { const k = this.carry, w = this.world(X, Y), P = G.P; P.heim[k] = settle(P, k, w.x, w.y); this.carry = null; this.pop[k] = 1; save(); sfx.boing(); burst(this.sx(P.heim[k].x), this.sy(P.heim[k].y - 50), 20); }
  arrive(k) {
    this.stay(); const c = [this.sx(this.x), this.sy(this.y) - 30]; if (k === 'haus') this.nav.houses(...c); else if (k === 'hafen') this.nav.harbor(...c);
    else if (k === 'steg') { if (!boatsWaiting(G.P)) return this.nav.map(...c); takeBoat(G.P); save(); this.far = false; this.show = { t: 0 }; }
  }
  stay() { G.P.pos = { x: Math.round(this.x), y: Math.round(this.y) }; save(); }
  /* ---------- Ablauf ---------- */
  update(dt) {
    const w = this.want(), v = this.view ||= w, q = 1 - Math.exp(-dt * 6); for (const k of ['x', 'y', 'm']) v[k] = lerp(v[k], w[k], q); v.s *= (w.s / v.s) ** q; for (const k in this.pop) if ((this.pop[k] -= dt * 1.3) <= 0) delete this.pop[k];
    if (this.to) { const dx = this.to.x - this.x, dy = this.to.y - this.y, l = Math.hypot(dx, dy), s = (this.far ? 800 : 470) * dt; if (Math.abs(dx) > 2) this.face = Math.sign(dx); if (l <= s) { this.x = this.to.x; this.y = this.to.y; const a = this.to.act; this.to = null; if (a) this.arrive(a); else this.stay(); } else { this.x += dx / l * s; this.y += dy / l * s; } }
    if (this.show) { const a = this.show.t; this.show.t += dt; if (a < .7 && this.show.t >= .7) { sfx.win(); burst(this.sx(BOOT.x), this.sy(BOOT.y - 40), 36, { v: 420 }); } if (this.show.t > 2.6) this.show = null; }
    const g = this.grow; if (g) { const a = g.t; g.t += dt; if (a < 1.3 && g.t >= 1.3) { G.P.house++; G.P.hut = null; makeRoom(G.P); save(); sfx.win(); for (const d of [-120, 0, 120]) burst(this.sx(HAUS.x + d), this.sy(HAUS.y - 60), 16); } if (g.t > 3.2) this.grow = null; }
    else if (!G.wipe && this.age > .8 && !this.to && !this.deco && !this.show && houseWaiting(G.P)) { this.far = false; this.grow = { t: 0 }; sfx.drum(); }
  }
  hintAt() {
    const P = G.P, v = (x, y) => { const X = this.sx(x), Y = this.sy(y); return X > 30 && X < G.W - 30 && Y > 40 && Y < G.H - 40 ? [X, Y] : null; }; if (this.to || this.grow || this.show) return null;
    if (this.deco) { const c = this.cells().list[0]; return this.carry ? [this.sx(150), this.sy(230)] : c ? [c.x, c.y] : null; } const b = id => { const q = this.buttons().find(q => q.id === id); return [q.x, q.y]; };
    if (boatsWaiting(P)) return v(PAKET.x, PAKET.y - 20) || (this.far ? null : b('bWide')); if (packed(P).length && !Object.keys(P.heim).length) return b('bBag'); return v(BOOT.x, BOOT.y) || b('bMap');
  }
  /* ---------- Bild ---------- */
  draw(c) {
    const P = G.P, T = G.T, v = this.view ||= this.want(), list = [], add = (y, f) => list.push([y, f]), tap = k => 1 + Math.sin((this.pop[k] || 0) * 10) * .12 * (this.pop[k] || 0); c.fillStyle = '#4bbdd0'; c.fillRect(0, 0, G.W, G.H); waves(c, 10, G.H, -v.x * v.s * .6);
    c.save(); c.translate(G.W / 2, v.m); c.scale(v.s, v.s); c.translate(-v.x, -v.y);
    poly(c, 'rgba(255,255,255,.5)', 0, ...FOAM); poly(c, '#f6dfa8', 0, ...SAND); poly(c, '#5fae55', 0, ...GRAS.map(([x, y]) => [x, y + 10])); poly(c, '#86d17a', 0, ...GRAS);
    path(c, 46, '#f0dcae', [TUER.x, HAUS.y + 10], [TUER.x, 80], [200, 92], [520, 84], [STEG.x + 20, STEG.y]); path(c, 34, '#f0dcae', [SCHUPPEN.x, SCHUPPEN.y], [SCHUPPEN.x, 84]); oval(c, -560, 250, 150, 62, '#f6dfa8'); oval(c, -560, 250, 134, 51, '#4bbdd0'); oval(c, -590, 238, 40, 7, 'rgba(255,255,255,.5)');
    // Für jeden Stern blüht eine Blume.
    const n = Math.min(BLUMEN.length, 8 + stars(P)); for (const f of BLUMEN.slice(0, n)) if (Math.hypot(f.x + 560, (f.y - 250) * 2) > 190) spr(c, f.k, f.x, f.y, .62);
    for (let x = 885; x < 1075; x += 27) box(c, x, 62, 25, 44, 4, '#c98f5e', 2.5); for (const x of [900, 980, 1062]) box(c, x, 98, 12, 30, 4, '#8a5a3c', 2.5);
    for (const [k, x, y] of BAEUME) add(y, () => spr(c, k, x, y, 1.15));
    add(SCHUPPEN.y, () => { c.save(); c.translate(SCHUPPEN.x, SCHUPPEN.y); oval(c, 0, 2, 92, 14, 'rgba(11,53,80,.18)'); box(c, -72, -88, 144, 88, 4, '#bfe6fa'); poly(c, '#3f8efc', 4, [-88, -84], [-58, -130], [58, -130], [88, -84]); box(c, -44, -66, 88, 66, 8, '#24688f'); drawBoat(c, boatOf(P), 0, -16, .25, { T }); c.restore(); });
    { const g = this.grow, q = g ? g.t < 1.3 ? 1 + Math.sin(g.t * 30) * .03 * g.t - g.t * .08 : 1 + Math.sin(Math.min((g.t - 1.3) * 5, Math.PI)) * .14 : 1; add(HAUS.y, () => spr(c, 'house' + hutOf(P), HAUS.x, HAUS.y, 1, { sy: q })); }
    for (const id in FREUNDE) { const f = FREUNDE[id]; add(f.y, () => { petArt(c, f.k, solved(P, id) ? 'joy' : 'smile', f.x, f.y - Math.abs(Math.sin((this.pop[id] || 0) * 9)) * 24, .85); }); }
    for (const k in P.heim) if (!(k === this.carry && this.ghost)) { const p = P.heim[k]; add(p.y, () => { if (k === this.carry) oval(c, p.x, p.y, 75, 24, 'rgba(255,210,63,.85)'); gift(c, k, P.bag[k] - 1, p.x, p.y - (k === this.carry ? 12 + Math.sin(T * 6) * 8 : 0), .9 * tap(k)); }); }
    add(this.y, () => drawFox(c, look(P), this.grow || this.show || this.pop.fox ? 'joy' : 'smile', this.x, this.y - (this.to ? Math.abs(Math.sin(T * 11)) * 10 : 0), .78, { flip: this.face })); list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    { const s = this.show, in_ = s && s.t < .7, k = in_ ? 0 : s ? 1 + Math.sin(Math.min(1, (s.t - .7) * 2.5) * Math.PI) * .25 : 1; if (k) { oval(c, BOOT.x, BOOT.y + 12, 110, 16, 'rgba(11,53,80,.15)'); drawBoat(c, boatOf(P), BOOT.x, BOOT.y + Math.sin(T * 2) * 4, .95 * k, { T, up: s ? Math.sin(Math.min(1, (s.t - .7) / 1.9) * Math.PI) : 0, look: look(P) }); } if (in_ || boatsWaiting(P)) spr(c, 'gift', in_ ? lerp(PAKET.x, BOOT.x, s.t / .7) : PAKET.x, PAKET.y + 6 - (in_ ? Math.sin(s.t / .7 * Math.PI) * 90 : 0), .95 + Math.sin(T * 5) * .04); }
    for (const [x, y, k] of [[-300, -360, .9], [700, -470, 1.1]]) spr(c, 'cloud', ((x + T * 12 + 1400) % 2900) - 1300, y, k, { alpha: .75 });
    c.restore(); if (this.deco) this.tray(c);
    const h = this.idle > (this.deco ? 1.6 : 3) && !G.wipe && this.hintAt(); this.point = h;
  }
  hand(c) { const h = this.point; if (!h) return; const low = h[1] > G.H - 90, b = Math.abs(Math.sin(G.T * 3)) * 12; spr(c, 'hand', clamp(h[0], 36, G.W - 36), low ? h[1] - b - 8 : h[1] + b, .85, { rot: low ? Math.PI : 0 }); }
  tray(c) {
    const H = this.trayH(), { list, h } = this.cells(), s = h / 165; c.fillStyle = PAPER; c.fillRect(0, G.H - H, G.W, H); path(c, 4, INK, [-G.ox, G.H - H], [G.W + G.ir, G.H - H]);
    for (const q of list) { const on = q.k === this.carry; box(c, q.x - h / 2 + 4, q.y - h / 2 + 5, h - 8, h - 10, 14, on ? '#ffe27a' : '#f3e6cc', on ? 4 : 2); if (!(on && this.ghost)) gift(c, q.k, G.P.bag[q.k] - 1, q.x, q.y + 60 * s, s * .86); }
    if (!list.length && !this.carry) { spr(c, 'heart', G.W / 2, G.H - G.bottom - h / 2 + 16, .8); } if (this.carry && this.ghost) gift(c, this.carry, G.P.bag[this.carry] - 1, this.ghost[0], this.ghost[1], .45);
  }
}
