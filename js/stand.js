// Marktstand aus Fuchsinseln, hier mit Euro: Münzen und Scheine auf den Teller legen, bis der Betrag genau stimmt.
import { PETS, drawFox, num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, box, burst, clamp, dot, lerp, look, neu, size, text } from './core.js';
import { Fuchs, near } from './fuchs.js';
import { fewest, nextCoin } from './aufgaben-fuchs.js';
const TAU = Math.PI * 2, INK = '#24405a', GOODS = ['apple', 'pear', 'melon', 'carrot'];
/** Mehr Münzen haben auf dem Teller keinen Platz. Jede lässt sich wieder wegnehmen. */
const MOST = 12;
const euro = v => v % 100 ? `${Math.floor(v / 100)},${String(v % 100).padStart(2, '0')} €` : `${v / 100} €`;
const SCHEIN = { 500: '#c9cdd0', 1000: '#f0a08a', 2000: '#8fbce8', 5000: '#f4bf72', 10000: '#a9cf8f' };
/** Münze oder Schein, Mitte x,y, Höhe einer 2-Euro-Münze s. */
export const geld = (c, v, x, y, s) => {
  if (SCHEIN[v]) { box(c, x - s * .78, y - s * .44, s * 1.56, s * .88, s * .1, SCHEIN[v], Math.max(2, s * .05)); box(c, x - s * .68, y - s * .34, s * 1.36, s * .68, s * .06, 'rgba(255,255,255,.35)', 0); text(c, v / 100, x, y, s * .52); return; }
  const r = s * (v === 200 ? .5 : v === 100 ? .46 : v === 50 ? .48 : v === 20 ? .44 : v === 10 ? .39 : .41); if (v >= 100) { dot(c, x, y, r, v === 200 ? '#d5dade' : '#f2c94c', Math.max(2, s * .05)); dot(c, x, y, r * .7, v === 200 ? '#f2c94c' : '#d5dade'); text(c, v / 100, x, y, r * 1.05); } else { dot(c, x, y, r, v > 5 ? '#f2c94c' : '#d98a5b', Math.max(2, s * .05)); text(c, v, x, y, r * (v > 9 ? .95 : 1.1)); }
};
export class Markt extends Fuchs {
  constructor(done, q) {
    super('markt', done, q || neu('markt')); this.on = []; this.pal = PETS[Math.floor(Math.random() * PETS.length)];
    const k = Math.floor(Math.random() * GOODS.length); this.goods = this.task.goods.map((g, i) => ({ ...g, k: GOODS[(k + i) % GOODS.length] })); this.L = this.layout();
  }
  get sum() { return this.on.reduce((a, c) => a + c.v, 0); }
  /** Wer mit sehr vielen kleinen Münzen zahlt, übt noch und steigt dafür nicht auf. */
  get helped() { return super.helped || this.on.length > fewest(this.task.coins, this.task.goal) + 3; }
  /** Auf leichten Stufen und nach einem Fehlversuch zeigt ein Streifen, wie viel noch fehlt. */
  get strip() { return this.level < 2 || this.level === 4 || this.misses > 0; }
  /** Betrag in Cent. */
  cent(v) { return this.task.cent ? v : v * 100; }
  layout() {
    const { W, H } = G, s = size(), r = Math.max(25, 27 * s), slots = this.slots(this.task.coins.length, 2 * r + 4, 2 * r + 4), pw = Math.min(W - 24 - G.left - G.right, 560 * s), ph = 78 * s, py = slots.ty - ph - 10 * s, gy = Math.round(py - 8 * s), room = gy - G.top, k = Math.min(1.2 * s, room / 236, W / 400), key = `${W}x${H}x${gy}`;
    if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    return { s, r, k, pw, ph, py, px: W / 2 - pw / 2, gy, cx: W / 2 + 46 * k, half: 142 * k, desk: W / 2 + (46 + (this.goods.length > 1 ? 0 : 76)) * k, top: gy - 74 * k, ...slots };
  }
  /** Platz der i-ten Münze auf dem Teller. */
  seat(i) { const { px, pw, py, ph, s } = this.L, r = 23 * s, n = this.on.length, q = Math.min(2 * r + 6 * s, (pw - 2 * r - 24 * s) / Math.max(1, n - 1)); return { x: px + pw / 2 + (i - (n - 1) / 2) * q, y: py + ph * (this.strip ? .6 : .5) }; }
  update(dt) {
    this.L = this.layout(); this.on.forEach((c, i) => { if (c === this.drag?.r && this.drag.moved) return; const t = this.seat(i); near(c, t.x, t.y - (c.over ? 26 * this.L.s : 0), dt, 16); });
    if (this.busy) return; const { cx, half, k, gy } = this.L; this.fox.x = this.task.paid ? this.L.desk : cx - half - 58 * k; this.fox.y = this.task.paid ? gy - 50 * k : gy;
  }
  down(x, y) {
    if (this.busy) return; const { at, r, s } = this.L, own = [...this.on].reverse().find(c => Math.hypot(c.x - x, c.y - y) < 23 * s + 6); if (own) return this.grab(own, x, y);
    const i = at.findIndex(p => Math.hypot(p.x - x, p.y - y) < r + 7); if (i >= 0) this.grab({ v: this.task.coins[i], x: at[i].x, y: at[i].y, fresh: true }, x, y);
  }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return; const c = d.r, want = d.moved ? y < this.L.ty - 6 : !!c.fresh;
    if (want && c.fresh) this.put(c); else if (!want && !c.fresh) { this.on.splice(this.on.indexOf(c), 1); sfx.leaf(); }
  }
  /** Nächster Tipp zur Lösung, für den Durchspieltest. */
  hint() { const v = nextCoin(this.task.coins, this.task.goal - this.sum); return v && this.L.at[this.task.coins.indexOf(v)]; }
  async put(c) {
    const { goal } = this.task; if (this.on.length >= MOST) { sfx.no(); return; }
    c.fresh = false; this.on.push(c); this.mood = 'smile'; const rest = goal - this.sum;
    if (rest > 0) { sfx.count(this.on.length - 1); return; }
    this.busy = true; if (this.judge(this.on.map(c => c.v)).ok) { sfx.count(this.on.length - 1); await this.wait(450); return this.win(); }
    // Zu viel: Die Münze hüpft vom Teller zurück in den Beutel.
    c.over = true; this.miss(); sfx.boing(); await this.wait(1200); this.on.splice(this.on.indexOf(c), 1); sfx.leaf(); this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.mood = 'joy'; this.happy = true; sfx.win(); const { cx, top, k } = this.L; burst(cx, top - 30 * k, 22); burst(this.palX(), this.L.gy - 120 * k, 8, { key: 'heart', s: .6, v: 240, g: 60, life: 1.4 });
    for (let i = 1; i <= 30; i++) { this.take = i / 30; await this.wait(16); } await this.wait(900); this.finish();
  }
  palX() { const { cx, half, k, desk } = this.L; return this.task.paid ? cx - half - 62 * k : desk; }
  tag(ctx, v, x, y, f) { const t = euro(this.cent(v)), w = t.length * f * .56 + f * .8; rr(ctx, x - w / 2, y - f * .72, w, f * 1.44, f * .4); ctx.fillStyle = '#ffe27a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); num(ctx, t, x, y, f); }
  drawStall(ctx) {
    const { cx, half, top, gy, k } = this.L, roof = gy - 226 * k, h = 40 * k, n = 8, w = 2 * half + 24 * k, x0 = cx - w / 2;
    ctx.fillStyle = '#8a5a3b'; for (const x of [cx - half + 4 * k, cx + half - 14 * k]) ctx.fillRect(x, roof + h * .6, 10 * k, gy - roof - h * .6);
    if (this.task.paid) this.drawFox(ctx); else this.drawPal(ctx);
    rr(ctx, cx - half, top, 2 * half, gy - top, 10 * k); ctx.fillStyle = '#d9a05b'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeStyle = '#b57d3e'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 1; i < 6; i++) { ctx.moveTo(cx - half + i * half / 3, top + 16 * k); ctx.lineTo(cx - half + i * half / 3, gy - 5 * k); } ctx.stroke();
    rr(ctx, cx - half - 10 * k, top - 6 * k, 2 * half + 20 * k, 16 * k, 6 * k); ctx.fillStyle = '#f0c27a'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < n; i++) { const a = x0 + i * w / n; ctx.beginPath(); ctx.moveTo(a, roof); ctx.lineTo(a + w / n, roof); ctx.lineTo(a + w / n, roof + h); ctx.arc(a + w / n / 2, roof + h, w / n / 2, 0, Math.PI); ctx.closePath(); ctx.fillStyle = i % 2 ? '#fffaf0' : '#ff6b5e'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  drawPal(ctx) { const { k, gy } = this.L, back = !this.task.paid; spr(ctx, `${this.pal}-${this.happy ? 'joy' : 'smile'}`, this.palX(), gy - (back ? 60 * k : 0) - (this.happy ? Math.abs(Math.sin(G.T * 7)) * 14 * k : 0), .82 * k, { sy: 1 + Math.sin(G.T * 3) * .015 }); }
  /** Der Fuchs ist hier so groß wie der Stand, nicht wie der Bildschirm. */
  drawFox(ctx) { const f = this.fox; drawFox(ctx, look(G.P), this.mood, f.x, f.y - (this.happy ? Math.abs(Math.sin(G.T * 7 + 1)) * 12 : 0), .72 * this.L.k, { sy: 1 + Math.sin(G.T * 3) * .015 }); }
  /** Waren auf der Theke, darunter der Preis für ein Stück. */
  drawGoods(ctx) {
    const { cx, half, top, k } = this.L, n = this.goods.length, q = this.take || 0, to = this.task.paid ? this.palX() : cx - half - 58 * k;
    this.goods.forEach((g, i) => {
      const x = cx + (n > 1 ? (i - .5) * half * 1.12 : g.n > 1 ? -24 * k : -58 * k), d = 31 * k;
      for (let j = 0; j < g.n; j++) { const X = x + (j - (g.n - 1) / 2) * d, Y = top - 26 * k; spr(ctx, g.k, lerp(X, to, q), lerp(Y, Y + 20 * k, q) - Math.sin(q * Math.PI) * 70 * k, k * (1 - q * .3)); }
      this.tag(ctx, g.p, x, top + 40 * k, Math.max(15, 26 * k)); if (g.n > 1) num(ctx, `${g.n} ×`, x - 84 * k, top + 40 * k, Math.max(14, 25 * k), '#fffaf0');
    });
  }
  /** Teller: der Streifen ist so lang wie der Preis oder wie das Geld, das schon daliegt. */
  drawPlate(ctx) {
    const { px, py, pw, ph, s } = this.L, { price, paid, goal } = this.task; rr(ctx, px, py, pw, ph, 24 * s); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = this.on.some(c => c.over) ? '#e8435a' : INK; ctx.stroke();
    if (this.strip) {
      const x = px + 26 * s, w = pw - 52 * s, y = py + 9 * s, h = 11 * s, u = w / (paid || price); rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = '#e7edf2'; ctx.fill(); ctx.save(); ctx.clip();
      const a = paid ? price : 0; if (a) { ctx.fillStyle = '#9fb3c4'; ctx.fillRect(x, y, a * u, h); } let v = a; ctx.lineWidth = 2; ctx.strokeStyle = '#fff';
      for (const c of this.on) if (!c.over) { ctx.fillStyle = '#7ed957'; ctx.fillRect(x + v * u, y, c.v * u, h); v += c.v; ctx.beginPath(); ctx.moveTo(x + v * u, y); ctx.lineTo(x + v * u, y + h); ctx.stroke(); }
      ctx.restore(); if (this.misses > 1 && v < a + goal) { ctx.setLineDash([6, 5]); rr(ctx, x + v * u, y, (a + goal - v) * u, h, h / 2); ctx.strokeStyle = '#e8435a'; ctx.stroke(); ctx.setLineDash([]); }
    }
    if (!this.on.length) { const y = py + ph * (this.strip ? .6 : .5); ctx.setLineDash([7, 7]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(36,64,90,.3)'; ctx.beginPath(); ctx.arc(px + pw / 2, y, 21 * s, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  }
  coinAt(ctx, c, r) { geld(ctx, this.cent(c.v), c.x, c.y, r * (this.cent(c.v) >= 500 ? 1.62 : 2.15)); }
  /** Das Geld, das ein Tier schon bezahlt hat, in einer Sprechblase über ihm. */
  drawPaid(ctx) {
    const { paid } = this.task; if (!paid) return; const { k, gy } = this.L, r = 25 * k, x = Math.max(G.left + r * 1.6, this.palX()), y = gy - 168 * k; ctx.beginPath(); ctx.moveTo(x - 9 * k, y + r * 1.2); ctx.lineTo(x, y + r * 1.9); ctx.lineTo(x + 9 * k, y + r * 1.2); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r * 1.38, 0, TAU); ctx.fill(); geld(ctx, this.cent(paid), x, y, r * 1.5);
  }
  draw(ctx) {
    const L = this.L, { r, s, at, k } = L, { coins, goal } = this.task; this.drawSky(ctx); this.drawStall(ctx); if (this.task.paid) this.drawPal(ctx); else this.drawFox(ctx); this.drawGoods(ctx); this.drawPaid(ctx); this.drawPlate(ctx); this.drawTray(ctx, L);
    coins.forEach((v, i) => this.coinAt(ctx, { v, ...at[i] }, r)); for (const c of this.on) this.coinAt(ctx, c, 23 * s); const d = this.drag?.r; if (d?.fresh && this.drag.moved) this.coinAt(ctx, d, r);
    if (this.help()) {
      const rest = goal - this.sum, to = { x: L.px + L.pw / 2, y: L.py + L.ph * .6 }, last = this.on.at(-1); if (this.on.length >= MOST) { this.guide(ctx, last, at[0]); return; }
      const v = this.demo(coins, nextCoin(coins, rest)), i = coins.indexOf(v); if (i >= 0) this.guide(ctx, { ...at[i], ghost: (x, y) => this.coinAt(ctx, { v, x, y }, r) }, to);
    } else if (!this.won && !this.busy) spr(ctx, 'fly', clamp(this.fox.x + 50 * k, 0, G.W - 20), this.fox.y - (142 + Math.sin(G.T * 2.3) * 10) * k, .7 * k);
  }
}
