// Aus Fuchsinseln: Hüpfsteine mit Zahlen oder Bildern und das Loch im Weg, in das ein Stein genau passt.
import { num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, neu, size } from './core.js';
import { Fuchs, near } from './fuchs.js';
import { heil } from './logic.js';
import { PICTURES, cut, extent, fills, outline } from './aufgaben-fuchs.js';
const TAU = Math.PI * 2, INK = '#24405a', COLORS = ['#ff6b5e', '#3f8efc', '#ffd23f', '#58c13c', '#9b6be0'], STONES = ['#ff8f6b', '#6db3f8', '#ffd23f', '#8edb6a', '#c19bf2'];

/* ---------- Hüpfsteine ---------- */
/** Fehlende Steine einsetzen. Der Fuchs hüpft los, sobald alle liegen. Ein falscher Stein versinkt. */
export class Steps extends Fuchs {
  constructor(done, q, kind = 'muster') {
    super(kind, done, q); this.stones = this.task.choices.map((v, slot) => ({ v, slot, at: null })); this.down_ = -1; this.L = this.layout(); this.stones.forEach(r => Object.assign(r, this.target(r)));
  }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, n = this.task.seq.length, gap = Math.min(W * this.breit(n), 820), gx = (W - gap) / 2, gy = Math.round(H * (tall ? .44 : .46)), pitch = gap / n, r = Math.min(pitch * .43, 56 * s), cw = Math.max(54, Math.min(2 * r + 8, 84)), ch = clamp(H * .13, 52, 78);
    const key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(gx, gap, gy); }
    return { s, gap, gx, gy, pitch, r, cw, ch, top: gy + 14 * s, sea: gy + H * .2, ...this.slots(this.task.choices.length, cw, ch) };
  }
  breit(n) { return n > 5 ? .7 : .66; }
  pos(i) { const { gx, pitch, top } = this.L; return { x: gx + (i + .5) * pitch, y: top }; }
  target(r) { return r.at === null ? this.L.at[r.slot] : this.pos(r.at); }
  /** Nächster Tipp zur Lösung, für den Durchspieltest. */
  hint() { const i = this.free()[0], q = this.stones.find(o => o.at === null && o.v === this.task.seq[i]); return q && { x: q.x, y: q.y }; }
  free() { return this.task.missing.filter(i => !this.stones.some(r => r.at === i)); }
  update(dt) {
    this.L = this.layout(); for (const r of this.stones) { if (r === this.drag?.r && this.drag.moved) continue; const t = this.target(r); near(r, t.x, t.y, dt); }
    if (!this.busy) { this.fox.x = this.L.gx - 40 * this.L.s; this.fox.y = this.L.gy; }
  }
  down(x, y) {
    if (this.busy) return; const { cw, ch, r } = this.L;
    const q = [...this.stones].reverse().find(q => q.at === null ? Math.abs(q.x - x) < cw / 2 + 7 && Math.abs(q.y - y) < ch / 2 + 7 : Math.abs(q.x - x) < r + 5 && y > q.y - r && y < q.y + 3 * r); if (q) this.grab(q, x, y);
  }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return; const was = d.r.at, want = d.moved ? y < this.L.ty - 6 : was === null; d.r.at = null;
    if (!want) { if (was !== null) sfx.leaf(); return; }
    const f = this.free(); if (!f.length) return; d.r.at = d.moved ? f.reduce((a, b) => Math.abs(this.pos(b).x - x) < Math.abs(this.pos(a).x - x) ? b : a) : f[0]; this.mood = 'smile'; sfx.rod(.6); if (!this.free().length) this.run();
  }
  async run() {
    this.busy = true; const { task, L } = this, gut = this.judge(task.seq.map((v, i) => task.missing.includes(i) ? this.stones.find(r => r.at === i).v : v)).ok; await this.wait(420);
    for (let i = 0; i < task.seq.length; i++) {
      const p = this.pos(i), q = this.stones.find(r => r.at === i); sfx.count(i); await this.glide(p.x, p.y + 4, 300, 46 * L.s);
      if (!gut && q && q.v !== task.seq[i]) {
        this.miss(); sfx.boing(); this.down_ = i; const y0 = this.fox.y; for (let k = 0; k <= 26; k++) { this.sunk = (k / 26) ** 2 * (L.sea - L.top + 90 * L.s); this.fox.y = y0 + this.sunk; await this.wait(16); }
        sfx.splash(); burst(p.x, L.sea, 22, { cols: ['#fff', '#bfeaf5'], v: 300 }); await this.wait(700);
        for (const r of this.stones) if (r.at !== null && r.v !== task.seq[r.at]) r.at = null; this.down_ = -1; this.sunk = 0; this.fox.x = L.gx - 40 * L.s; this.fox.y = L.gy; this.wet = G.T + .8; burst(this.fox.x, L.gy - 60 * L.s, 14, { cols: ['#bfeaf5'], v: 200, life: .6 }); await this.wait(800); this.mood = 'smile'; this.busy = false; return;
      }
    }
    this.mood = 'joy'; await this.glide(L.gx + L.gap + 36 * L.s, L.gy, 340, 50 * L.s); this.open = true; burst(this.chestX(), L.gy - 40 * L.s, 26); sfx.win(); await this.wait(650); this.finish();
  }
  /** Von wo nach wo die Hand zeigt. */
  zeig() { const i = this.free()[0], off = this.stones.filter(o => o.at === null), q = this.demo(off, off.find(o => o.v === this.task.seq[i])); if (!q) return null; const p = this.pos(i); return [{ x: q.x, y: q.y }, { x: p.x, y: p.y + this.L.r }]; }
  chestX() { const { gx, gap, s } = this.L; return gx + gap + Math.min(gx * .62, 210 * s); }
  /** Ein Stein ragt als Säule aus der Tiefe, in der Auswahl ist er eine Platte. */
  stone(ctx, x, y, r, v, foot) {
    const K = this.look; rr(ctx, x - r, y - r * .3, 2 * r, foot, r * .35); ctx.fillStyle = K.line; ctx.fill(); rr(ctx, x - r, y - r * .3, 2 * r, Math.min(foot, r * 2.1), r * .35); ctx.fillStyle = '#c3d0e4'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(36,64,90,.85)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - r * .1, r * .86, r * .2, 0, 0, TAU); ctx.fillStyle = K.grass; ctx.fill(); this.face(ctx, v, x, y, r);
  }
  /** Was auf dem Stein steht: die Zahl. */
  face(ctx, v, x, y, r) {
    const t = String(v).replace('-', '−'), fs = Math.min(r * .98, r * 1.75 / (t.length * .62)); num(ctx, t, x, y + r * .95, fs); 
  }
  draw(ctx) {
    const { W, H, T } = G, L = this.L, { gy, r, s, sea } = L, { seq, missing } = this.task; this.drawSky(ctx);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, sea + 10); ctx.clip();
    seq.forEach((v, i) => { const p = this.pos(i); if (!missing.includes(i)) return this.stone(ctx, p.x, p.y, r, v, sea - p.y + 40); const q = this.stones.find(o => o.at === i && !(o === this.drag?.r && this.drag.moved)); if (q) return this.stone(ctx, q.x, q.y + (this.down_ === i ? this.sunk : 0), r, q.v, sea - q.y + 40); rr(ctx, p.x - r, p.y - r * .3, 2 * r, r * 2.1, r * .35); ctx.fillStyle = `rgba(255,255,255,${.3 + .12 * Math.sin(T * 4)})`; ctx.fill(); ctx.setLineDash([9, 8]); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); });
    if (this.sunk) this.drawFox(ctx); ctx.restore();
    spr(ctx, this.open ? 'chestOpen' : 'chest', this.chestX(), gy + 2, .95 * s); this.drawTray(ctx, L); if (!this.sunk) this.drawFox(ctx);
    const loose = q => q.at === null || q === this.drag?.r && this.drag.moved; for (const q of [...this.stones].filter(loose).sort((a, b) => (a === this.drag?.r) - (b === this.drag?.r))) { const k = L.ch / 2.4; this.stone(ctx, q.x, q.y - k * .75, Math.min(k, L.cw / 2), q.v, k * 2.1); }
    if (this.help()) { const g = this.zeig(); if (g) this.guide(ctx, ...g); }
    else if (!this.won) spr(ctx, 'fly', this.fox.x + 62 * s, gy - (150 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
}
const POINTS = {
  square: [[-.86, -.86], [.86, -.86], [.86, .86], [-.86, .86]], rect: [[-1, -.52], [1, -.52], [1, .52], [-1, .52]], rhomb: [[0, -1], [.62, 0], [0, 1], [-.62, 0]], trapez: [[-.48, -.7], [.48, -.7], [1, .7], [-1, .7]],
  triangle: [[0, -.92], [1, .8], [-1, .8]], corner: [[-.85, -.9], [.9, .85], [-.85, .85]], kite: [[0, -.8], [.66, -.25], [0, 1], [-.66, -.25]],
  hexagon: Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6), Math.sin(i * TAU / 6)]), star: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .46 : 1; return [Math.sin(i * TAU / 10) * r, -Math.cos(i * TAU / 10) * r]; }),
};
/** Umriss einer Form um den Nullpunkt, r ist der halbe Durchmesser. */
export function formPath(ctx, form, r) {
  ctx.beginPath();
  if (form === 'circle') ctx.arc(0, 0, r * .95, 0, TAU);
  else if (form === 'oval') ctx.ellipse(0, 0, r, r * .6, 0, 0, TAU);
  else if (form === 'half') ctx.arc(0, r * .48, r, Math.PI, TAU);
  else if (form === 'drop') { ctx.moveTo(0, -r); ctx.bezierCurveTo(r * .3, -r * .4, r * .7, -r * .1, r * .7, r * .32); ctx.arc(0, r * .32, r * .7, 0, Math.PI); ctx.bezierCurveTo(-r * .7, -r * .1, -r * .3, -r * .4, 0, -r); }
  else if (form === 'heart') { ctx.moveTo(0, r * .92); ctx.bezierCurveTo(-r * 1.5, -r * .1, -r * .8, -r * 1.25, 0, -r * .42); ctx.bezierCurveTo(r * .8, -r * 1.25, r * 1.5, -r * .1, 0, r * .92); }
  else for (const [x, y] of POINTS[form]) ctx.lineTo(x * r, y * r);
  ctx.closePath();
}

/* ---------- Muster auf Hüpfsteinen ---------- */
/** Wie die Hüpfsteine, aber mit Bildern statt Zahlen. */
export class Patterns extends Steps {
  face(ctx, v, x, y, r) { ctx.save(); ctx.translate(x, y + r * .98); formPath(ctx, PICTURES[Math.floor(v / 10)], r * .72); ctx.fillStyle = COLORS[v % 10]; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, r * .09); ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
}

/* ---------- Formen im Weg ---------- */
/** Im Weg fehlt ein Stück. Das Kind legt den Stein hinein, der genau passt, später mehrere zusammen. */
export class Shapes extends Fuchs {
  constructor(done, q) {
    super('form', done, q); const t = this.task; this.hole = t.hole ? { ...extent(t.hole), line: outline(t.hole) } : { w: 2, h: 2, form: t.form };
    this.stones = t.choices.map((c, slot) => ({ slot, at: null, shake: 0, col: STONES[slot], ...(t.hole ? { cells: c, line: outline(c), turn: 0, ...extent(c) } : { form: c.form, turn: c.turn * Math.PI / 180, w: 2, h: 2 }) })); for (const q of this.stones) q.rot = q.turn;
    this.L = this.layout(); this.stones.forEach(q => Object.assign(q, this.target(q)));
  }
  layout() {
    const { W, H } = G, s = size(), tw = Math.min(W - 24 - G.left - G.right, 920), { w, h } = this.hole;
    // Steine und Loch haben denselben Maßstab. So lässt sich mit dem Auge vergleichen.
    let u = Math.min(W * .5 / w, 84 * s) + 2, at, th, band; do {
      u -= 2; at = []; let x = 0; const rows = [[]]; for (const q of this.stones) { const need = Math.max(q.w * u, 48); if (x && x + need > tw - 28) { rows.push([]); x = 0; } rows.at(-1).push({ need, h: q.h * u }); x += need + 18; }
      const high = rows.map(l => Math.max(48, ...l.map(q => q.h))); th = high.reduce((a, v) => a + v + 14, 14); let y = H - G.bottom - 10 - th + 14;
      rows.forEach((l, k) => { let X = W / 2 - (l.reduce((a, q) => a + q.need, 0) + 18 * (l.length - 1)) / 2; for (const q of l) { at.push({ x: X + q.need / 2, y: y + high[k] / 2 }); X += q.need + 18; } y += high[k] + 14; });
      band = h * u + 34 * s;
    } while (u > 16 && th + band + G.top + H * .16 + 44 > H);
    const ty = H - G.bottom - th - 10, sky = G.top + H * .16, free = ty - sky - band, gy = Math.round(sky + free * .55), cy = Math.round(gy + free * .2 + band / 2), key = `${W}x${H}x${gy}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    return { s, u, at, th, ty, tx: (W - tw) / 2, tw, gy, band, cx: W / 2, cy, x0: W / 2 - w * u / 2, y0: cy - h * u / 2 };
  }
  /** Mitte eines Steins, der im Loch an der Stelle `at` liegt. */
  inHole(q, at) { const { x0, y0, u, cx, cy } = this.L; return this.task.hole ? { x: x0 + (at.dx + q.w / 2) * u, y: y0 + (at.dy + q.h / 2) * u } : { x: cx, y: cy }; }
  target(q) { return q.at ? this.inHole(q, q.at) : this.L.at[q.slot]; }
  /** Nächster Tipp zur Lösung, für den Durchspieltest. */
  hint() { const q = this.free().find(q => this.places(q).length); return q && { x: q.x, y: q.y }; }
  free() { return this.stones.filter(q => !q.at); }
  /** Was vom Loch noch offen ist. */
  rest() { return this.stones.reduce((a, q) => q.at ? cut(a, q.cells, q.at.dx, q.at.dy) : a, this.task.hole); }
  /** Alle Stellen, an denen Stein `q` liegen kann, sodass der Rest noch aufgeht. */
  places(q) {
    if (!this.task.hole) return q.form === this.task.form ? [{ dx: 0, dy: 0 }] : [];
    const free = this.free(), i = free.indexOf(q); return fills(this.rest(), free.map(o => o.cells)).flatMap(w => w.filter(p => p.i === i));
  }
  update(dt) {
    this.L = this.layout(); for (const q of this.stones) { q.shake = Math.max(0, q.shake - dt); q.rot += ((q.at ? 0 : q.turn) - q.rot) * Math.min(1, dt * 12); if (q === this.drag?.r && this.drag.moved) continue; const t = q.stuck || this.target(q); near(q, t.x, t.y, dt, 16); }
    if (!this.busy) { this.fox.x = Math.max(36 * this.L.s, this.L.x0 * .5); this.fox.y = this.L.cy + 22 * this.L.s; }
  }
  down(x, y) {
    if (this.busy) return; const { u } = this.L, q = [...this.stones].reverse().find(q => !q.at && Math.abs(q.x - x) < Math.max(q.w * u / 2, 24) + 6 && Math.abs(q.y - y) < Math.max(q.h * u / 2, 24) + 6); if (q) this.grab(q, x, y);
  }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return; const q = d.r; if (!d.moved) { this.put(q, this.L.cx, this.L.cy); return; } if (q.y < this.L.ty) this.put(q, q.x, q.y);
  }
  async put(q, x, y) {
    this.busy = true; this.mood = 'smile'; const far = p => { const c = this.inHole(q, p); return Math.hypot(c.x - x, c.y - y); }, at = this.places(q).sort((a, b) => far(a) - far(b))[0];
    if (at) { q.at = at; await this.wait(220); const p = this.target(q); sfx.rod(.4 + .2 * this.stones.filter(o => o.at).length); burst(p.x, p.y, 8, { cols: ['#fff', q.col], v: 140, life: .6 }); await this.wait(180); if (this.judge(this.stones.flatMap((q, i) => q.at ? [{ ...q.at, i }] : [])).ok) return this.win(); this.busy = false; return; }
    // Der Stein liegt schief auf dem Loch, wackelt und kommt zurück.
    this.miss(); const { x0, y0, u, cx, cy } = this.L, mid = (v, a, len, own) => len < own ? a + len / 2 : Math.max(a + own / 2, Math.min(a + len - own / 2, v)); q.stuck = this.task.hole ? { x: mid(x, x0, this.hole.w * u, q.w * u), y: mid(y, y0, this.hole.h * u, q.h * u) } : { x: cx, y: cy }; await this.wait(260); q.shake = .9; sfx.no(); await this.wait(1000); q.stuck = null; await this.wait(450); this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.mood = 'joy'; await this.wait(250); const { cx, x0, u, s } = this.L; await this.walk(cx); sfx.win(); burst(cx, this.fox.y - 40 * s, 22); await this.walk(Math.min(x0 + this.hole.w * u + 40 * s, this.chestX() - 50 * s)); this.open = true; burst(this.chestX(), this.fox.y - 40 * s, 22); await this.wait(550); this.finish();
  }
  chestX() { const { x0, u, s } = this.L, e = x0 + this.hole.w * u; return Math.max(e + 40 * s, Math.min(G.W - 40 * s, e + (G.W - e) * .62)); }
  zeig() {
    const free = this.free(), right = free.find(q => this.places(q).length), q = this.demo(free, right); if (!q) return null; const p = q === right ? this.inHole(q, this.places(q)[0]) : { x: this.L.cx, y: this.L.cy }; return [{ x: q.x, y: q.y }, p];
  }
  /** Zeichenweg eines Steins oder des Lochs um seine Mitte. */
  trace(ctx, o, u) { if (o.form) return formPath(ctx, o.form, u); ctx.beginPath(); for (const [x, y] of o.line) ctx.lineTo((x - o.w / 2) * u, (y - o.h / 2) * u); ctx.closePath(); }
  stone(ctx, q) {
    const { u } = this.L; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot + (q.shake ? Math.sin(G.T * 36) * .07 : 0)); ctx.lineJoin = 'round';
    if (!q.at) { ctx.save(); ctx.translate(0, 5); this.trace(ctx, q, u); ctx.fillStyle = 'rgba(40,25,15,.28)'; ctx.fill(); ctx.restore(); }
    this.trace(ctx, q, u); ctx.fillStyle = q.col; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  draw(ctx) {
    const { W, H, T } = G, L = this.L, { s, u, gy, cx, cy, band } = L, K = this.look; this.drawSky(ctx); ctx.fillStyle = K.grass; ctx.fillRect(0, gy, W, H - gy);
    // Der Weg von oben gesehen, links und rechts des Lochs mit Fugen
    const top = cy - band / 2; ctx.fillStyle = K.line; ctx.fillRect(0, top, W, band + 9 * s); ctx.fillStyle = '#fff1d6'; ctx.fillRect(0, top, W, band); ctx.strokeStyle = 'rgba(120,80,50,.28)'; ctx.lineWidth = 3; ctx.beginPath(); for (const d of [-1, 1]) for (let x = this.hole.w * u / 2 + 22 * s; x < W / 2 + 10; x += 64 * s) { ctx.moveTo(cx + d * x, top); ctx.lineTo(cx + d * x, top + band); } ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = 'round'; this.trace(ctx, this.hole, u); ctx.fillStyle = '#5b3a28'; ctx.fill(); ctx.save(); ctx.clip(); ctx.translate(0, 9 * s); this.trace(ctx, this.hole, u); ctx.fillStyle = '#7d5238'; ctx.fill(); ctx.restore(); this.trace(ctx, this.hole, u); ctx.setLineDash([9, 8]); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,255,255,${.75 + .25 * Math.sin(T * 4)})`; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    spr(ctx, this.open ? 'chestOpen' : 'chest', this.chestX(), cy + 24 * s, .72 * s); for (const q of this.stones) if (q.at) this.stone(ctx, q); this.drawFox(ctx); this.drawTray(ctx, L);
    for (const q of this.stones.filter(q => !q.at).sort((a, b) => (a === this.drag?.r || !!a.stuck) - (b === this.drag?.r || !!b.stuck))) this.stone(ctx, q);
    if (this.help()) { const g = this.zeig(); if (g) this.guide(ctx, ...g); } else if (!this.won) spr(ctx, 'fly', this.fox.x + 44 * s, this.fox.y - (140 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
}
/** Muster: erst Bilder, dann Zahlenfolgen, immer auf Hüpfsteinen. */
export function Muster(done, q = neu('muster')) { return new (q.zahl ? Steps : Patterns)(done, q); }

/* ---------- Den Fehler im Muster finden ---------- */
/** Alle Steine liegen schon, einer passt nicht ins Muster. Ein Tipp darauf: Er versinkt, und der richtige taucht auf. */
export class Fehler extends Steps {
  constructor(done, q = neu('fehler')) { super(done, q, 'fehler'); this.ab = { i: -1, y: 0, x: 0 }; }
  breit() { return .76; }
  drawTray() {}
  face(...a) { return (this.q.zahl ? Steps : Patterns).prototype.face.apply(this, a); }
  pos(i) { const p = super.pos(i), b = this.ab; return b && b.i === i ? { x: p.x + b.x, y: p.y + b.y } : p; }
  punkt(i) { const p = super.pos(i); return { x: p.x, y: p.y + this.L.r * .8 }; }
  hint() { const i = this.task.seq.findIndex((_, i) => this.judge(i).ok); return i < 0 ? null : this.punkt(i); }
  zeig() { const all = this.task.seq.map((_, i) => this.punkt(i)), p = this.demo(all, all.find((_, i) => this.judge(i).ok)); return p && [p, p]; }
  up() {}
  async down(x, y) {
    if (this.busy) return; const L = this.L, i = Math.floor((x - L.gx) / L.pitch); if (i < 0 || i >= this.task.seq.length || y < L.top - L.r || y > L.sea + 20) return; this.busy = true; sfx.pick(); const b = this.ab = { i, x: 0, y: 0 };
    if (!this.judge(i).ok) { this.miss(); sfx.no(); for (let k = 0; k < 40; k++) { b.x = Math.sin(k * .9) * 5 * (1 - k / 40); await this.wait(16); } this.ab = { i: -1, x: 0, y: 0 }; await this.wait(450); this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    const tief = L.sea - L.top + 60 * L.s, p = super.pos(i); this.mood = 'joy'; sfx.boing(); for (let k = 0; k <= 22; k++) { b.y = (k / 22) ** 2 * tief; await this.wait(16); } sfx.splash(); burst(p.x, L.sea, 18, { cols: ['#fff', '#bfeaf5'], v: 260 });
    this.task = { ...this.q, seq: this.q.seq.map((v, j) => j === i ? heil(this.q, i) : v) }; for (let k = 22; k >= 0; k--) { b.y = (k / 22) ** 2 * tief; await this.wait(16); } this.ab = { i: -1, x: 0, y: 0 }; burst(p.x, p.y, 14);
    for (let j = 0; j < this.task.seq.length; j++) { const p = this.pos(j); sfx.count(j); await this.glide(p.x, p.y + 4, 210, 40 * L.s); } await this.glide(L.gx + L.gap + 36 * L.s, L.gy, 300, 50 * L.s); this.open = true; burst(this.chestX(), L.gy - 40 * L.s, 26); sfx.win(); await this.wait(500); this.finish();
  }
  draw(ctx) {
    super.draw(ctx); if (this.won) return; const x = G.W / 2, y = G.top + 38; rr(ctx, x - 50, y - 28, 100, 56, 16); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); lupe(ctx, x - 20, y - 4, 1); ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(x + 25 - 10 * d, y - 10); ctx.lineTo(x + 25 + 10 * d, y + 10); } ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = '#e8435a'; ctx.stroke();
  }
}
/** Lupe: Hier ist etwas zu suchen. */
export const lupe = (ctx, x, y, s) => { ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x + 8 * s, y + 8 * s); ctx.lineTo(x + 18 * s, y + 18 * s); ctx.lineWidth = 7 * s; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 11 * s, 0, TAU); ctx.fillStyle = '#d5f3ff'; ctx.fill(); ctx.lineWidth = 4.5 * s; ctx.stroke(); };
