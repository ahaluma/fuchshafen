// Schmetterling aus Fuchsinseln: den zweiten Flügel spiegelverkehrt legen.
import { rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, neu, size } from './core.js';
import { Fuchs, KULISSE, near } from './fuchs.js';
import { sameTile } from './aufgaben-fuchs.js';
import { spiegelt } from './logic.js';
const TAU = Math.PI * 2, INK = '#24405a', COLORS = ['#ff6b5e', '#3f8efc', '#ffd23f', '#7ed957'];
/** Das Kind legt den zweiten Flügel spiegelverkehrt. Danach trägt der Schmetterling den Fuchs hinüber. */
export class Spiegel extends Fuchs {
  constructor(done, q) {
    super('spiegel', done, q || neu('spiegel'), KULISSE.regenwald); this.tiles = this.task.choices.map((t, slot) => ({ t, slot, at: null, shake: 0 })); this.fly = 0; this.flap = 0; this.pick = null; this.L = this.layout(); this.tiles.forEach(q => Object.assign(q, this.target(q)));
  }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, { rows, cols, axis } = this.task, cw = clamp(Math.min(W, H) * .125, 46, 74), slots = this.slots(this.task.choices.length, cw, cw), gy = Math.round(slots.ty - (tall ? H * .07 : 12)), gx = Math.round(W * .17), gap = W - 2 * gx;
    const head = tall ? G.top + this.btnR() * 2 + 34 : G.top + 14, mx = axis === 'y' ? 0 : .7, my = axis === 'x' ? 0 : .7, room = gy - head - (tall ? 30 * s : 8), c = Math.min((tall ? W * .84 : W * .58) / (cols + mx + .5), room / (rows + my + .5), 84 * s), h = (rows + my) * c, cy = head + room * .5;
    const key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(gx, gap, gy); }
    return { s, cw, gy, gx, gap, c, mx, my, cx: W / 2, cy, x0: W / 2 - (cols + mx) * c / 2, y0: cy - h / 2, ...slots };
  }
  /** Mitte eines Feldes. An den Spiegelachsen sitzt der Körper des Schmetterlings. */
  cell(i) { const { rows, cols } = this.task, { x0, y0, c, mx, my } = this.L, r = Math.floor(i / cols), k = i % cols; return { x: x0 + (k + .5 + (k >= cols / 2 ? mx : 0)) * c, y: y0 + (r + .5 + (r >= rows / 2 ? my : 0)) * c }; }
  target(q) { return q.at === null ? this.L.at[q.slot] : this.cell(q.at); }
  /** Das Bild, wie es gerade daliegt. Leere Felder sind null. */
  bild() { return this.task.cells.map((t, i) => this.task.blanks.includes(i) ? this.tiles.find(q => q.at === i)?.t || null : t); }
  /** Nächster Tipp zur Lösung, für den Durchspieltest. */
  hint() { const f = this.free(), i = f[0], want = this.task.cells[i], p = this.pick; if (p && sameTile(p.t, want)) return this.cell(i); const q = this.tiles.find(q => q.at === null && sameTile(q.t, want)); return q && { x: q.x, y: q.y }; }
  free() { return this.task.blanks.filter(i => !this.tiles.some(q => q.at === i)); }
  update(dt) {
    this.L = this.layout(); for (const q of this.tiles) { q.shake = Math.max(0, q.shake - dt); if (q === this.drag?.r && this.drag.moved) continue; const t = this.target(q); near(q, t.x, t.y, dt, 16); }
    if (!this.busy) { this.fox.x = Math.max(36 * this.L.s, this.L.gx * .5); this.fox.y = this.L.gy; }
  }
  down(x, y) {
    if (this.busy) return; const { cw, c } = this.L, q = this.tiles.find(q => q.at === null && Math.abs(q.x - x) < cw / 2 + 7 && Math.abs(q.y - y) < cw / 2 + 7); if (q) return this.grab(q, x, y);
    const i = this.free().find(i => { const p = this.cell(i); return Math.abs(p.x - x) < c / 2 + 3 && Math.abs(p.y - y) < c / 2 + 3; }); if (i !== undefined && this.pick) this.put(this.pick, i);
  }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return; if (!d.moved) { this.pick = this.pick === d.r ? null : d.r; const f = this.free(); if (this.pick && f.length === 1) this.put(d.r, f[0]); return; }
    this.pick = null; if (y > this.L.ty - 6) return; const f = this.free().map(i => ({ i, d: Math.hypot(this.cell(i).x - x, this.cell(i).y - y) })).sort((a, b) => a.d - b.d)[0]; if (f && f.d < this.L.c * 1.1) this.put(d.r, f.i);
  }
  async put(q, i) {
    this.pick = null; q.at = i; this.busy = true; this.mood = 'smile'; sfx.rod(.5); await this.wait(260);
    if (spiegelt(this.task, this.bild(), i)) { sfx.count(this.task.blanks.length - this.free().length); const p = this.cell(i); burst(p.x, p.y, 6, { cols: ['#fff', COLORS[q.t.c]], v: 130, life: .6 }); if (!this.free().length && this.judge(this.bild()).ok) return this.win(); this.busy = false; return; }
    this.miss(); q.shake = .7; sfx.no(); await this.wait(750); q.at = null; await this.wait(550); this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.mood = 'joy'; sfx.win(); const { cx, cy, gy, s } = this.L; burst(cx, cy, 24); this.flap = 1; await this.wait(900); sfx.hop(); await this.glide(cx, Math.min(gy, cy + 30 * s), 420, 60 * s);
    this.ride = true; for (let i = 1; i <= 70; i++) { const k = i / 70; this.fly = k * k * (G.W * .75); this.lift_ = Math.sin(k * 9) * 14 * s + k * 40 * s; await this.wait(16); } await this.wait(150); this.finish();
  }
  tile(ctx, t, x, y, c, rot = 0) {
    const h = c * .45; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); rr(ctx, -h, -h, 2 * h, 2 * h, h * .28); ctx.fillStyle = t.k ? '#fff' : COLORS[t.c]; ctx.fill(); if (t.k) { ctx.save(); ctx.clip(); ctx.beginPath(); const q = [[-h, -h], [h, -h], [h, h], [-h, h]]; for (const o of [3, 0, 1]) ctx.lineTo(...q[(t.k - 1 + o) % 4]); ctx.fillStyle = COLORS[t.c]; ctx.fill(); ctx.restore(); rr(ctx, -h, -h, 2 * h, 2 * h, h * .28); }
    ctx.lineWidth = Math.max(2.5, c * .05); ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  draw(ctx) {
    const { T } = G, L = this.L, { s, c, cx, cy, gy } = L, { rows, cols, axis, cells, blanks } = this.task; this.drawSky(ctx); spr(ctx, this.won || this.flap ? 'chestOpen' : 'chest', G.W - L.gx * .5, gy + 2, .85 * s);
    const sx = this.flap ? .82 + .18 * Math.cos(T * 14) : 1; ctx.save(); ctx.translate(cx + this.fly, cy - (this.lift_ || 0)); ctx.scale(sx, 1); ctx.translate(-cx, -cy);
    // Flügel und Körper
    const w = (cols + L.mx) * c / 2 + c * .3, h = (rows + L.my) * c / 2 + c * .3; ctx.lineWidth = 5; ctx.strokeStyle = '#6b4fb0'; ctx.fillStyle = '#cdb9f2';
    if (axis === 'y') for (const d of [-1, 1]) { rr(ctx, cx - w, d < 0 ? cy - h : cy + c * .1, 2 * w, h - c * .1, c * .5); ctx.fill(); ctx.stroke(); } else for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, cy - h * .7); ctx.bezierCurveTo(cx + d * w * .4, cy - h * 1.35, cx + d * w * 1.16, cy - h * 1.2, cx + d * w * 1.05, cy - h * .2); ctx.bezierCurveTo(cx + d * w * 1.2, cy + h * .4, cx + d * w * 1.05, cy + h * 1.3, cx, cy + h * .75); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    const body = (len, turn) => { ctx.save(); ctx.translate(cx, cy); if (turn) ctx.rotate(-Math.PI / 2); rr(ctx, -c * .17, -len, c * .34, 2 * len, c * .17); ctx.fillStyle = '#6b4a8f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); if (!turn || axis === 'y') { ctx.beginPath(); ctx.arc(0, -len, c * .25, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-c * .08, -len - c * .2); ctx.quadraticCurveTo(-c * .2, -len - c * .45, -c * .34, -len - c * .42); ctx.moveTo(c * .08, -len - c * .2); ctx.quadraticCurveTo(c * .2, -len - c * .45, c * .34, -len - c * .42); ctx.stroke(); ctx.fillStyle = '#fff'; for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(e * c * .09, -len, c * .055, 0, TAU); ctx.fill(); } } ctx.restore(); };
    if (axis === 'xy') body(w * .92, true); body(axis === 'y' ? w * .95 : h * .86, axis === 'y');
    cells.forEach((t, i) => { const p = this.cell(i); if (!blanks.includes(i)) return this.tile(ctx, t, p.x, p.y, c); if (this.tiles.some(q => q.at === i)) return; const e = c * .45; rr(ctx, p.x - e, p.y - e, 2 * e, 2 * e, e * .28); ctx.fillStyle = `rgba(255,255,255,${.5 + (this.pick ? .25 * Math.sin(T * 6) : 0)})`; ctx.fill(); ctx.setLineDash([7, 6]); ctx.lineWidth = 3.5; ctx.strokeStyle = '#6b4fb0'; ctx.stroke(); ctx.setLineDash([]); });
    const rot = q => q.shake ? Math.sin(T * 40) * .14 : 0; for (const q of this.tiles) if (q.at !== null) this.tile(ctx, q.t, q.x, q.y, c, rot(q)); if (this.ride) this.drawFox(ctx); ctx.restore();
    this.drawTray(ctx, L); if (!this.ride) this.drawFox(ctx);
    for (const q of [...this.tiles].filter(q => q.at === null).sort((a, b) => (a === this.drag?.r) - (b === this.drag?.r))) { if (q === this.pick) { const e = L.cw * .56; rr(ctx, q.x - e, q.y - e, 2 * e, 2 * e, 14); ctx.fillStyle = '#ffe27a'; ctx.fill(); } this.tile(ctx, q.t, q.x, q.y, L.cw, rot(q)); }
    if (this.help()) { const i = this.free()[0], off = this.tiles.filter(q => q.at === null), q = this.demo(off, off.find(q => sameTile(q.t, cells[i]))); if (q) this.guide(ctx, { x: q.x, y: q.y }, this.cell(i)); } else if (!this.won) spr(ctx, 'fly', this.fox.x + 40 * s, gy - (130 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
}
