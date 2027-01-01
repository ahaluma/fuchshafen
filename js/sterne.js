// Was Sterne bringen: Nachthimmel mit Sternbildern, Boote im Hafen und alle Häuser. Nach dem Vorbild von Fuchsinseln.
import { drawFox, icon, num, rr, sizeOf, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, Scene, burst, clamp, dot, go, oval } from './core.js';
import { BOATS, HOUSES, TEN, chooseBoat, chooseHut, hutOf, makeRoom, nextReward, save, stars } from './logic.js';
/** Zeichnet ein Fahrzeug bei x,y auf dem Wasser. up: wie hoch es fliegt (0 bis 1), f: Blickrichtung, mood: Miene des Fuchses, ohne sie ist es leer. */
export function drawBoat(ctx, b, x, y, s, { T = 0, up = 0, f = 1, rot = 0, look, mood } = {}) {
  const h = (b.fly || 0) * up * s;
  if (h > 1) { ctx.beginPath(); ctx.ellipse(x, y + 16 * s, 78 * s, 15 * s, 0, 0, 7); ctx.fillStyle = 'rgba(11,53,80,.2)'; ctx.fill(); }
  ctx.save(); ctx.translate(x, y - h); ctx.rotate(rot); ctx.scale(s * f, s); spr(ctx, b.k, 0, 0, 1);
  if (b.spin) {
    const [a, c, r, way] = b.spin, q = Math.abs(Math.cos(T * (up > .1 ? 31 : 3))); ctx.lineCap = 'round'; ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(a, c, way === 'y' ? r : 7, way === 'y' ? 7 : r, 0, 0, 7); if (up > .1) ctx.fill();
    ctx.strokeStyle = '#24405a'; ctx.lineWidth = 6; ctx.beginPath(); if (way === 'y') { ctx.moveTo(a - r * q, c); ctx.lineTo(a + r * q, c); } else { ctx.moveTo(a, c - r * q); ctx.lineTo(a, c + r * q); } ctx.stroke(); ctx.beginPath(); ctx.arc(a, c, 6, 0, 7); ctx.fillStyle = '#24405a'; ctx.fill();
  }
  if (b.jet) for (let i = 0; i < 9; i++) { const q = (T * 1.3 + i / 9) % 1; ctx.beginPath(); ctx.arc(b.jet[0] + q * 74, b.jet[1] - Math.sin(q * 2.4) * 34 + q * q * 74, 4 + q * 4, 0, 7); ctx.fillStyle = `rgba(191,234,245,${1 - q * .7})`; ctx.fill(); }
  if (b.win) { const [a, c, r] = b.win; ctx.beginPath(); ctx.arc(a, c, r, 0, 7); ctx.fillStyle = '#d4f1fb'; ctx.fill(); if (mood) { ctx.save(); ctx.clip(); drawFox(ctx, look, mood, a, c + r * 1.75, r * .0185); ctx.restore(); } ctx.beginPath(); ctx.arc(a, c, r, 0, 7); ctx.strokeStyle = '#24405a'; ctx.lineWidth = 5; ctx.stroke(); }
  else if (mood) { const [a, c, z] = b.fox; ctx.save(); ctx.beginPath(); ctx.rect(-200, -260, 400, 260 - b.cut / 1.15); ctx.clip(); drawFox(ctx, look, mood, a / 1.15, c / 1.15, z / 1.15); ctx.restore(); }
  ctx.restore();
}
/** Sternbilder: je zehn Punkte in der Reihenfolge, in der sie leuchten. */
export const SHAPES = {
  heart: [[0, -18], [16, -36], [36, -32], [42, -10], [26, 16], [0, 40], [-26, 16], [-42, -10], [-36, -32], [-16, -36]],
  boat: [[-44, 12], [-8, 12], [-8, -42], [28, -2], [8, -2], [8, 12], [44, 12], [28, 36], [0, 38], [-28, 36]],
  house: [[-28, 40], [-28, 0], [-44, 0], [-20, -22], [0, -42], [20, -22], [44, 0], [28, 0], [28, 40], [0, 40]],
  fish: [[-44, -20], [-26, -6], [-6, -22], [20, -24], [40, -8], [44, 6], [22, 24], [-4, 22], [-26, 8], [-44, 24]],
  crown: [[-38, 32], [-44, -18], [-26, 0], [-16, -30], [-4, 0], [6, -36], [18, 0], [42, -20], [38, 32], [0, 36]],
  tree: [[0, -44], [22, -14], [12, -14], [34, 20], [8, 20], [8, 42], [-8, 42], [-8, 20], [-34, 20], [-18, -14]],
  fox: [[-38, -40], [-16, -20], [0, -22], [16, -20], [38, -40], [38, -4], [22, 22], [0, 40], [-22, 22], [-38, -4]],
  kite: [[0, -44], [16, -26], [32, -8], [16, 8], [4, 20], [14, 34], [2, 44], [-8, 30], [-18, 10], [-32, -8]],
  rocket: [[0, -46], [16, -22], [16, 12], [34, 34], [12, 28], [0, 44], [-12, 28], [-34, 34], [-16, 12], [-16, -22]],
  star: [[0, -44], [11, -14], [42, -14], [18, 6], [27, 38], [0, 18], [-27, 38], [-18, 6], [-42, -14], [-11, -14]],
  moon: [[14, -42], [-14, -36], [-34, -12], [-34, 14], [-14, 36], [14, 42], [34, 30], [8, 22], [-4, 0], [4, -24]],
  butterfly: [[0, -12], [24, -38], [44, -20], [20, 4], [32, 32], [0, 14], [-32, 32], [-20, 4], [-44, -20], [-24, -38]],
  cat: [[-36, -42], [-14, -24], [14, -24], [36, -42], [40, 0], [26, 28], [8, 38], [-8, 38], [-26, 28], [-40, 0]],
  duck: [[-44, -14], [-28, -22], [-20, -38], [-2, -34], [0, -12], [18, -4], [44, -14], [32, 26], [0, 36], [-22, 14]],
  umbrella: [[0, -42], [28, -32], [44, -4], [6, -4], [6, 32], [-8, 42], [-22, 32], [-6, 22], [-6, -4], [-44, -4]],
  mountain: [[-46, 34], [-30, 6], [-18, -22], [-6, -6], [6, -26], [16, -42], [28, -14], [36, 8], [46, 34], [0, 36]],
  cup: [[-30, -34], [24, -34], [24, -22], [42, -18], [40, 6], [22, 10], [16, 34], [-4, 38], [-22, 34], [-28, 0]],
  whale: [[-44, -4], [-28, -24], [0, -28], [22, -10], [30, -30], [46, -36], [40, -4], [26, 20], [0, 28], [-32, 22]],
  bird: [[-46, -6], [-26, -14], [-16, -28], [2, -20], [16, -44], [20, -10], [46, 2], [18, 14], [0, 32], [-20, 10]],
  castle: [[-40, 38], [-40, -34], [-20, -34], [-20, -10], [0, -40], [20, -10], [20, -34], [40, -34], [40, 38], [0, 38]],
};
const NAMES = Object.keys(SHAPES), TINT = ['#ffd23f', '#8fe0ff', '#ff9ec4', '#a8f0a0'];
/**
 * Zeichnet Sternbild `i` um x,y, davon leuchten die ersten `n` Sterne.
 * `count` hebt beim Zählen den gerade gezählten Stern hervor.
 */
export function constellation(ctx, i, x, y, s, n = TEN, { T = 0, count = -1 } = {}) {
  const pts = SHAPES[NAMES[i % NAMES.length]], c = TINT[Math.floor(i / NAMES.length + i) % TINT.length]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (n > 1) { ctx.beginPath(); pts.slice(0, n).forEach(([a, b], k) => ctx[k ? 'lineTo' : 'moveTo'](a, b)); if (n >= TEN) { ctx.closePath(); ctx.globalAlpha = .2; ctx.fillStyle = c; ctx.fill(); } ctx.globalAlpha = .75; ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.globalAlpha = 1; }
  pts.forEach(([a, b], k) => { if (k < n) spr(ctx, 'spark', a, b, (k === count ? .62 : .36) * (1 + Math.sin(T * 2.4 + k * 1.7) * .1)); else { ctx.beginPath(); ctx.arc(a, b, 3, 0, 7); ctx.strokeStyle = 'rgba(200,212,255,.55)'; ctx.lineWidth = 1.4; ctx.stroke(); } });
  ctx.restore();
}
/** Punkt eines Sterns, für Ziffern beim Zählen. */
export const starAt = (i, k) => SHAPES[NAMES[i % NAMES.length]][k];

/** Nachthimmel: alle Sternbilder, die Gesamtzahl und die nächste Belohnung. Ein Tipp zählt ein Sternbild vor. */
export class Sky extends Scene {
  constructor(back) { super(); this.back = back; this.page = this.pages() - 1; this.dots = Array.from({ length: 70 }, (_, i) => [Math.abs(Math.sin(i * 12.9) * 43758) % 1, Math.abs(Math.sin(i * 78.2) * 12543) % 1, i % 3]); }
  get n() { return stars(G.P); }
  /** Ein Feld pro volles Sternbild und eines für das angefangene. */
  fields() { return Math.floor(this.n / TEN) + 1; }
  pages() { return Math.ceil(this.fields() / 6); }
  buttons() {
    const b = [this.corner('bBack', () => go(this.back))], r = b[0].r, y = G.H - G.bottom - r - 12;
    if (this.page > 0) b.push({ key: 'bBack', r, x: G.left + r + 12, y, act: () => this.turn(-1) }); if (this.page < this.pages() - 1) b.push({ key: 'bNext', r, x: G.W - G.right - r - 12, y, act: () => this.turn(1) }); return b;
  }
  turn(d) { this.page = clamp(this.page + d, 0, this.pages() - 1); this.on = null; }
  cards() {
    const r = this.btnR(), top = G.top + r * 2 + 26, bot = G.H - G.bottom - r * 2 - 30, w = G.W - G.left - G.right, h = bot - top, c = G.phone ? 6 : w > h ? 3 : 2, q = 6 / c, s = Math.min(w / c, h / q);
    return Array.from({ length: 6 }, (_, k) => ({ i: this.page * 6 + k, x: G.left + w / 2 + (k % c - (c - 1) / 2) * Math.min(w / c, s * 1.25), y: top + h / 2 + (Math.floor(k / c) - (q - 1) / 2) * Math.min(h / q, s * 1.1), s: s / 124 }));
  }
  lit(i) { return clamp(this.n - i * TEN, 0, TEN); }
  down(x, y) { const c = this.cards().find(c => Math.abs(c.x - x) < 58 * c.s && Math.abs(c.y - y) < 58 * c.s); if (!c || !this.lit(c.i)) return; this.on = { i: c.i, t: 0, k: -1 }; }
  update(dt) { const o = this.on; if (!o) return; o.t += dt; const k = Math.floor(o.t / .42); if (k !== o.k && k < this.lit(o.i)) { o.k = k; sfx.count(k); } if (o.t > this.lit(o.i) * .42 + 1.2) this.on = null; }
  draw(ctx) {
    const { W, H, T, P } = G, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2450'); g.addColorStop(1, '#39508f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [a, b, c] of this.dots) { ctx.globalAlpha = .25 + .25 * Math.sin(T * 1.5 + a * 40); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a * W, b * H, 1 + c * .6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    const r = this.btnR(), y = G.top + r + 12, f = r * 1.15; spr(ctx, 'spark', W / 2 - f * .9, y, r / 17); num(ctx, this.n, W / 2 + f * .1, y, f, '#ffd23f', 'left');
    for (const c of this.cards()) {
      const n = this.lit(c.i), o = this.on?.i === c.i ? this.on : null; ctx.globalAlpha = n || c.i === this.fields() - 1 ? 1 : .35; constellation(ctx, c.i, c.x, c.y, c.s, n, { T, count: o ? o.k : -1 }); ctx.globalAlpha = 1;
      if (o && o.k >= 0) { const [a, b] = starAt(c.i, o.k), x = c.x + a * c.s, Y = c.y + b * c.s - 20 * c.s, q = 15 * c.s; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(x, Y, q, 0, 7); ctx.fill(); num(ctx, o.k + 1, x, Y, q * 1.25); }
    }
    // Was als Nächstes kommt, als Bild mit der Zahl der Sterne, die es braucht.
    const N = nextReward(P); if (N) { const h = r * 1.7, w = h * 3.7, x = W / 2 - w / 2, Y = H - G.bottom - h - 14; rr(ctx, x, Y, w, h, h / 2); ctx.fillStyle = 'rgba(255,250,240,.16)'; ctx.fill(); spr(ctx, N.k + '-shadow', x + h * .9, Y + h * (N.k.startsWith('house') ? .9 : .78), h / (N.k.startsWith('house') ? 260 : 165)); spr(ctx, 'spark', x + h * 2.05, Y + h / 2, h / 42); num(ctx, N.at, x + h * 2.4, Y + h / 2, h * .5, '#ffd23f', 'left'); }
  }
}

/** Hafen: alle Boote auf einen Blick. Ein Tipp sucht das nächste für die Fahrt aus, was noch fehlt, ist ein Schatten. */
export class Harbor extends Scene {
  constructor(back) { super(); this.back = back; this.t = -9; }
  buttons() { return [this.corner('bBack', () => go(this.back))]; }
  list() { return BOATS; }
  /** Wie viele das Kind hat, und welches gerade gewählt ist. */
  owned() { return G.P.boats; }
  most() { return 230; }
  chosen() { return G.P.boat; }
  choose(i) { return chooseBoat(G.P, i); }
  cheer(b) { (b.fly ? sfx.boost : sfx.splash)(); }
  zoom(c) { return Math.min(c.w / 350, c.h / 215) * (c.i ? 1 : 1.2); }
  /** So viele Spalten, dass die Felder möglichst groß werden. */
  cells() {
    const { W, H } = G, tall = H > W, x = G.left + 12 + (tall ? 0 : this.btnR() * 2 + 12), y = G.top + 12 + (tall ? this.btnR() * 2 + 12 : 0), w = W - x - G.right - 12, h = H - y - G.bottom - 12, list = this.list(), n = list.length;
    let c = 1, best = 0; for (let k = 2; k <= 8; k++) { const q = Math.min(w / k, h / Math.ceil(n / k) * 1.2); if (q > best) { best = q; c = k; } }
    const cw = Math.min(w / c, this.most()), ch = Math.min(h / Math.ceil(n / c), cw * .95), rows = Math.ceil(n / c); return list.map((b, i) => ({ b, i, w: cw - 8, h: ch - 8, x: x + w / 2 + (i % c - (c - 1) / 2) * cw, y: y + h / 2 + (Math.floor(i / c) - (rows - 1) / 2) * ch }));
  }
  down(x, y) {
    if (this.gone) return; const c = this.cells().find(c => Math.abs(c.x - x) < c.w / 2 && Math.abs(c.y - y) < c.h / 2); if (!c) return;
    if (!this.choose(c.i)) { this.no = { i: c.i, t: G.T }; sfx.no(); return; }
    save(); this.gone = true; this.t = G.T; this.cheer(c.b); burst(c.x, c.y, 14, { cols: ['#fff', '#bfeaf5'], v: 200 }); this.wait(650).then(() => go(this.back, c.x, c.y));
  }
  ground(ctx) { const { W, H, T } = G; ctx.fillStyle = '#3fb4c9'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 40; i++) { const a = (i * 137.5) % W + Math.sin(T * .8 + i) * 8, b = (i * 89) % H; ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 9, b - 9, a + 18, b); ctx.quadraticCurveTo(a + 27, b + 9, a + 36, b); } ctx.stroke(); }
  draw(ctx) {
    const { T } = G, has = this.owned(); this.ground(ctx);
    for (const c of this.cells()) {
      const mine = c.i < has, on = this.chosen() === c.i, wob = this.no?.i === c.i && T - this.no.t < .4 ? Math.sin((T - this.no.t) * 45) * 4 : 0, q = on ? clamp((T - this.t) / .6, 0, 1) : 1;
      rr(ctx, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, Math.min(c.w, c.h) * .16); ctx.fillStyle = on ? '#ffe27a' : mine ? '#fffaf0' : 'rgba(255,250,240,.38)'; ctx.fill(); if (on) { ctx.lineWidth = 4; ctx.strokeStyle = '#ff914d'; ctx.stroke(); }
      icon(ctx, c.b.k + (mine ? '' : '-shadow'), c.x + wob, c.y - Math.sin(q * Math.PI) * 16, this.zoom(c));
      // Beim nächsten steht, wie viele Sterne es braucht.
      if (c.i === has) { const f = Math.min(c.h * .2, 24), x = c.x + c.w / 2 - f * 3.1, y = c.y + c.h / 2 - f * 1.15; rr(ctx, x - f * .2, y - f * .7, f * 3.1, f * 1.5, f * .7); ctx.fillStyle = '#24405a'; ctx.fill(); spr(ctx, 'spark', x + f * .5, y, f / 34); num(ctx, c.b.at, x + f * 1.05, y, f * .85, '#ffd23f', 'left'); }
    }
  }
}

/** Häuser: Jedes schon erreichte Haus lässt sich aufstellen, auch wieder ein kleineres. */
export class Houses extends Harbor {
  list() { return HOUSES.map((at, i) => ({ k: 'house' + i, at })); }
  owned() { return G.P.house + 1; }
  most() { return 330; }
  chosen() { return hutOf(G.P); }
  choose(i) { const ok = chooseHut(G.P, i); if (ok) makeRoom(G.P); return ok; }
  cheer() { sfx.win(); }
  zoom(c) { const b = sizeOf(c.b.k); return b ? Math.min(c.w * .9 / b.w, c.h * .86 / b.h, 1.3) : 1; }
  ground(ctx) { const { W, H } = G; ctx.fillStyle = '#86d17a'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) spr(ctx, 'fl' + i % 3, (i * 137.5) % W, (i * 89 + 30) % H, .5, { alpha: .55 }); }
}
