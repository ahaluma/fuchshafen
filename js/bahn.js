// Bahninsel: Uhrenturm und Fahrplan wie in Fuchsinseln, Gleise über die Schlucht. Dazu ein Entdeckerort: Rundkurse aus gleich vielen Schienen.
import { drawFox, num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, box, burst, clamp, dot, look, neu, path, poly, size, text } from './core.js';
import { Fuchs, near } from './fuchs.js';
import { RUNDEN, rundkurse, save, sum, uhrZiel } from './logic.js';
import { Task, meadow } from './task.js';
import { gift } from './things.js';
const TAU = Math.PI * 2, HOUR = '#e8435a', MIN = '#3f8efc', HALF = 720, KATZE = 'cat';
const mod = (a, n) => (a % n + n) % n;

/* ---------- Uhr ---------- */
/** Uhrzeit mit Doppelpunkt. Ohne `day` zählen die Stunden von 1 bis 12. */
export const time = (t, day = false) => { const h = Math.floor(mod(t, 2 * HALF) / 60), m = mod(t, 60); return `${day ? h : h % 12 || 12}:${String(m).padStart(2, '0')}`; };
/** Dauer mit h und min, volle Teile ohne Rest. */
export const span = (v, whole = true) => { const h = whole ? Math.floor(v / 60) : 0, m = v - h * 60; return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' '); };
/** Ein Zeiger vom Mittelpunkt aus. a = Anteil einer Umdrehung. */
function hand(ctx, x, y, a, len, w, col) { const q = (a - .25) * TAU; ctx.lineCap = 'round'; for (const [c, d] of [[INK, w + Math.max(2, w * .5)], [col, w]]) { ctx.strokeStyle = c; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(q) * len, y + Math.sin(q) * len); ctx.stroke(); } }
/** Zifferblatt mit beiden Zeigern. `t` sind Minuten. `full` schreibt die Stunden dazu, `mins` außen die Minuten. */
export function dial(ctx, x, y, R, t, full = false, mins = false) {
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = Math.max(3, R * .07); ctx.strokeStyle = INK; ctx.stroke(); const at = (i, n, r) => [x + Math.cos((i / n - .25) * TAU) * r, y + Math.sin((i / n - .25) * TAU) * r];
  ctx.fillStyle = INK; for (let i = 0; i < (full ? 60 : 12); i++) { const big = !full || i % 5 === 0; if (big && mins) continue; ctx.beginPath(); ctx.arc(...at(i, full ? 60 : 12, R * (full ? .9 : .8)), R * (full ? big ? .025 : .011 : .055), 0, TAU); ctx.fill(); }
  if (full) for (let i = 1; i <= 12; i++) { num(ctx, i, ...at(i, 12, R * .69), R * .19); if (mins) num(ctx, i * 5 % 60, ...at(i, 12, R * .895), Math.max(10, R * .1), '#1f64c0'); }
  hand(ctx, x, y, t / 60, R * (full ? .57 : .68), R * .055, MIN); hand(ctx, x, y, t / HALF, R * .36, R * .085, HOUR); ctx.beginPath(); ctx.arc(x, y, R * .07, 0, TAU); ctx.fillStyle = INK; ctx.fill();
}
/** Das Kind stellt die Zeiger, zieht sie oder tippt auf die Pfeile. Zeigt die Uhr die Zeit auf der Tafel, geht das Tor auf. Aus Fuchsinseln. */
export class Uhr extends Fuchs {
  constructor(done, q, kind = 'uhr') { super(kind, done, q || neu(kind)); this.at = this.v = this.task.start; this.lift = 0; this.L = this.layout(); }
  get need() { return uhrZiel(this.task); }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, { wahl, snap } = this.task, tw = Math.min(W - 24, 920), r = Math.max(24, 28 * s); let L;
    if (wahl) { const one = (tw - 74) / 4, cw = one < 62 ? (tw - 60) / 2 : Math.min(one, Math.max(104, 120 * s)), ch = Math.max(52, 64 * s); L = { cw, ch, ...this.slots(4, cw, ch) }; }
    else {
      // Je Zeiger zwei Pfeile, dazwischen der Zeiger. Dazu der Haken, auf schmalen Bildschirmen darunter.
      const hands = snap === 60 ? ['h'] : ['h', 'm'], gw = 4 * r + 34 * s, all = hands.length * (gw + 14) + 2 * r, two = all > tw - 24, th = (two ? 4 * r + 12 : 2 * r) + 24, ty = H - G.bottom - th - 10, x0 = W / 2 - (two ? hands.length * (gw + 14) - 14 : all) / 2, y = ty + 12 + r;
      L = { th, ty, tw, tx: (W - tw) / 2, groups: hands.map((k, i) => { const x = x0 + i * (gw + 14); return { k, x, y, w: gw, back: { x: x + r, y }, on: { x: x + gw - r, y } }; }), ok: two ? { x: W / 2, y: y + 2 * r + 12 } : { x: x0 + all - r, y } };
    }
    const gy = Math.round(L.ty - 12 * s), f = tall ? Math.min(34, 38 * s) : 36 * s, board = tall ? { x: W / 2 + 30, y: G.top + 12 + f * .95, w: W - 110 } : { x: W * .165, y: Math.max(G.top + 98, H * .32), w: W * .29 };
    const top = tall ? board.y + f * 1.15 : G.top + 14, dh = tall ? clamp((gy - top) * .24, 62, 130 * s) : Math.min(150 * s, (gy - top) * .6), room = gy - top - (tall ? dh + 18 * s : 0), R = Math.min(room / 2 - 4, W * (tall ? .42 : .2)), cx = W / 2, cy = tall ? top + room / 2 : gy - 6 * s - R, door = tall ? { x: cx, w: dh * .62, h: dh } : { x: Math.min(W * .87, W - 62 * s), w: dh * .6, h: dh };
    const key = `${W}x${H}x${gy}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    return { s, tall, r, gy, f, board, R, cx, cy, door, fx: tall ? cx - Math.max(door.w * .5 + 62 * s, 70) : (cx + R + door.x - door.w / 2) / 2, ...L };
  }
  update(dt) { this.L = this.layout(); if (!this.run) this.v += (this.at - this.v) * (1 - Math.exp(-dt * 12)); if (!this.busy) { this.fox.x = this.L.fx; this.fox.y = this.L.gy; } }
  turn(d) { if (!d) return; this.at += d; this.moved = true; this.mood = 'smile'; sfx.tap(); }
  /** Stellt einen Zeiger auf den Winkel des Fingers. Beim Ziehen läuft der Stundenzeiger mit, wenn die Minuten über die Zwölf gehen. */
  aim(k, x, y, follow) {
    const { cx, cy } = this.L, a = mod(Math.atan2(y - cy, x - cx) / TAU + .25, 1), m = mod(this.at, 60);
    if (k === 'h') { const d = mod(Math.round(a * 12 - m / 60) * 60 + m - this.at, HALF); this.turn(d > HALF / 2 ? d - HALF : d); return; }
    const to = Math.round(a * 60 / this.task.snap) * this.task.snap % 60; if (!follow) return this.turn(to - m); const d = mod(to - m, 60); this.turn(d > 30 ? d - 60 : d);
  }
  down(x, y) {
    if (this.busy) return; const L = this.L, on = p => Math.hypot(p.x - x, p.y - y) < L.r + 6;
    if (this.task.wahl) { const i = L.at.findIndex(p => Math.abs(p.x - x) < L.cw / 2 + 5 && Math.abs(p.y - y) < L.ch / 2 + 7); if (i >= 0) this.choose(i); return; }
    if (on(L.ok)) { if (this.moved) this.check(); else sfx.no(); return; }
    for (const g of L.groups) for (const [p, d] of [[g.back, -1], [g.on, 1]]) if (on(p)) return this.turn(d * (g.k === 'h' ? 60 : this.task.snap));
    const q = Math.hypot(x - L.cx, y - L.cy); if (q > L.R + 14 || q < 12) return;
    const tip = (a, len) => Math.hypot(L.cx + Math.cos((a - .25) * TAU) * len - x, L.cy + Math.sin((a - .25) * TAU) * len - y), h = tip(this.at / HALF, L.R * .34), m = tip(this.at / 60, L.R * .55), nah = Math.max(26, L.R * .2), k = L.groups.length < 2 ? 'h' : Math.min(h, m) < nah ? h < m ? 'h' : 'm' : q < L.R * .45 ? 'h' : 'm';
    this.drag = { r: this, k }; sfx.pick(); if (Math.min(h, m) >= nah || k === 'h' && L.groups.length < 2) this.aim(k, x, y, false);
  }
  move(x, y) { if (this.drag && !this.busy) this.aim(this.drag.k, x, y, true); }
  up() { this.drag = null; }
  async check() {
    this.busy = true; this.drag = null; sfx.pick(); await this.wait(350); if (this.judge(this.at).ok) return this.win();
    this.miss(); sfx.boing(); this.told = time(mod(this.at, HALF) + (this.need >= HALF && this.task.day ? HALF : 0), this.task.day); await this.wait(1900); this.told = null; this.mood = 'smile'; this.busy = false;
  }
  /** Bei der Dauer läuft die Uhr um die gewählte Zeit weiter. Dann ist zu sehen, ob sie ankommt. */
  async choose(i) {
    const { wahl, start } = this.task, d = wahl[i]; this.busy = this.run = true; this.pick = i; sfx.pick(); await this.wait(250); const n = 24 + Math.round(d / 2); for (let k = 1; k <= n; k++) { this.v = start + d * k / n; if (k % 8 === 0) sfx.tap(); await this.wait(16); }
    this.told = time(start + d); await this.wait(500); if (this.judge(d).ok) return this.win(); this.miss(); sfx.boing(); await this.wait(1600); this.told = null; this.pick = undefined; this.run = false; this.v = start; this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.mood = 'joy'; sfx.win(); const { cx, cy, R, door, gy } = this.L; burst(cx, cy - R * .5, 22); for (let k = 1; k <= 34; k++) { this.lift = k / 34; await this.wait(16); } burst(door.x, gy - 10, 12, { cols: ['#e8d2a8', '#fff1d6'], v: 150 }); await this.walk(door.x); await this.wait(300); this.finish();
  }
  drawTower(ctx) {
    const { cx, cy, R, gy, door, tall, s } = this.L, K = this.look, wall = (x, w, y, r) => { rr(ctx, x - w / 2 - 6 * s, y - 6 * s, w + 12 * s, gy - y + 6 * s, r); ctx.fillStyle = K.line; ctx.fill(); rr(ctx, x - w / 2, y, w, gy - y, r); ctx.fillStyle = K.cliff; ctx.fill(); };
    wall(cx, R * 1.5, cy, 10 * s); if (!tall) wall(door.x, door.w * 1.5, gy - door.h * 1.22, 30 * s);
    ctx.save(); rr(ctx, door.x - door.w / 2, gy - door.h, door.w, door.h + 2, door.w * .42); ctx.fillStyle = '#ffeeb0'; ctx.fill(); ctx.clip(); ctx.translate(0, -this.lift * door.h); ctx.fillStyle = '#8a5a3b'; ctx.fillRect(door.x - door.w / 2, gy - door.h, door.w, door.h + 2); ctx.fillStyle = '#a5673f'; for (let k = 0; k < 3; k++) ctx.fillRect(door.x - door.w / 2 + door.w * (.04 + k * .325), gy - door.h, door.w * .27, door.h + 2); ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, R + 5 * s, 0, TAU); ctx.fillStyle = K.line; ctx.fill();
  }
  /** Die Tafel: beim Uhrenturm die Zeit, beim Fahrplan Abfahrt und Fahrzeit mit einer kleinen Lok davor. */
  drawBoard(ctx) {
    const { start, add, ziel, day, to } = this.task, { board: { x, y, w: max }, f, tall } = this.L, lines = to !== undefined ? (tall ? [`${time(start)} → ${time(to)}`] : [time(start), `→ ${time(to)}`]) : add ? (tall ? [`${time(start)}  +  ${span(add)}`] : [time(start), `+ ${span(add)}`]) : [time(ziel, day)], long = Math.max(...lines.map(t => t.length)), F = Math.min(f * 1.15, max / (long * .56 + 1 + (day ? 1.4 : 0))), w = F * (long * .56 + 1 + (day ? 1.4 : 0)), h = F * (1.65 + (lines.length - 1) * 1.2);
    rr(ctx, x - w / 2, y - h / 2, w, h, F * .4); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); lines.forEach((t, i) => num(ctx, t, x - (day ? F * .7 : 0), y + (i - (lines.length - 1) / 2) * F * 1.2, F));
    if (!tall && (add || to !== undefined)) { ctx.save(); ctx.translate(x, y + h / 2 + F * 1.75); ctx.scale(-F / 62, F / 62); gift(ctx, 'loco', 0, 0, 0, 1); ctx.restore(); }
    if (!day) return; const X = x + w / 2 - F * 1.05, light = ziel >= 360 && ziel < 1200, q = F * .42; ctx.beginPath(); ctx.arc(X, y, q, 0, TAU); ctx.fillStyle = light ? '#ffd23f' : '#5b6fb5'; ctx.fill(); if (!light) { ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(X + q * .5, y - q * .3, q * .85, 0, TAU); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.restore(); }
    else { ctx.strokeStyle = '#f0a92b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.moveTo(X + Math.cos(a) * q * 1.2, y + Math.sin(a) * q * 1.2); ctx.lineTo(X + Math.cos(a) * q * 1.5, y + Math.sin(a) * q * 1.5); } ctx.stroke(); }
  }
  /** Pfeil im Kreis, d = 1 mit der Uhr. */
  arrow(ctx, p, d, col) { const { r } = this.L, q = r * .46; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke(); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(d, 1); ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineWidth = r * .15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, q, -TAU * .42, TAU * .1); ctx.stroke(); const a = TAU * .13, x = Math.cos(a) * q, y = Math.sin(a) * q; ctx.beginPath(); ctx.moveTo(x - r * .3, y - r * .08); ctx.lineTo(x + r * .28, y - r * .02); ctx.lineTo(x - r * .1, y + r * .34); ctx.fill(); ctx.restore(); }
  drawKeys(ctx) {
    const L = this.L, { wahl } = this.task, { s, r } = L; this.drawTray(ctx, L);
    if (wahl) { wahl.forEach((c, i) => { const p = L.at[i], hot = this.pick === i, t = span(c, false); rr(ctx, p.x - L.cw / 2, p.y - L.ch / 2, L.cw, L.ch, 14 * s); ctx.fillStyle = hot ? '#e3d8fa' : '#fff'; ctx.fill(); ctx.lineWidth = hot ? 5 : 3.5; ctx.strokeStyle = hot ? '#6b4fb0' : INK; ctx.stroke(); num(ctx, t, p.x, p.y, Math.min(L.ch * .42, L.cw * .86 / (t.length * .58))); }); return; }
    for (const g of L.groups) { const col = g.k === 'h' ? HOUR : MIN, big = g.k === 'm', x = g.x + g.w / 2, len = r * (big ? 1.5 : .95); this.arrow(ctx, g.back, -1, col); this.arrow(ctx, g.on, 1, col); hand(ctx, x, g.y + len / 2, 0, len, (big ? 6 : 9) * Math.max(s, .8), col); }
    const on = this.moved && !this.busy; spr(ctx, 'bOk', L.ok.x, L.ok.y, r / 42 * (on ? 1 + Math.sin(G.T * 5) * .04 : 1), { alpha: on ? 1 : .4 });
  }
  /** Der nächste richtige Handgriff. */
  hint() {
    const { wahl, snap } = this.task, L = this.L; if (wahl) return L.at[wahl.indexOf(this.need)]; const d = mod(this.need - this.at + HALF / 2, HALF) - HALF / 2; if (!d && this.moved) return L.ok;
    const h = L.groups[0], m = L.groups[1], rest = mod(d + 30, 60) - 30; return !m || !(rest % snap === 0 && rest) ? d > 0 ? h.on : h.back : rest > 0 ? m.on : m.back;
  }
  /** Zuerst zeigt die Hand nur, was sich bewegen lässt. */
  zeig(ctx) { const L = this.L, { wahl } = this.task, p = this.reveals() ? this.hint() : wahl ? L.at[Math.floor(G.T / 2.2) % 4] : L.groups[Math.floor(G.T / 2.2) % L.groups.length].on; this.guide(ctx, { x: p.x, y: p.y + 24 * L.s }, p); }
  draw(ctx) {
    const { cx, cy, R, gy, s, f, tall } = this.L; this.drawSky(ctx); this.drawTower(ctx); dial(ctx, cx, cy, R, this.v, true, !this.task.wahl && this.task.snap < 30 && (this.misses > 0 || this.stufe === 3)); this.drawBoard(ctx); this.drawFox(ctx); this.drawKeys(ctx);
    if (this.told) { const F = f * .95, w = F * (this.told.length * .58 + .9), y = cy + (Math.cos(this.v / HALF * TAU) < 0 ? -1 : 1) * R * .34; rr(ctx, cx - w / 2, y - F * .72, w, F * 1.44, F * .4); ctx.fillStyle = this.mood === 'oh' ? '#ffb3a8' : '#fffaf0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); num(ctx, this.told, cx, y, F); }
    if (this.help()) this.zeig(ctx); else if (!this.won && !this.busy) spr(ctx, 'fly', this.fox.x + (tall ? -10 : 40) * s, this.fox.y - (200 + Math.sin(G.T * 2.3) * 10) * s, .7 * s);
  }
}
/** Der Zug fährt um start ab und braucht add Minuten. Das Kind stellt die Ankunft ein oder findet die Dauer. */
export class Fahrplan extends Uhr { constructor(done, q) { super(done, q, 'fahrplan'); } }

/* ---------- Gleise ---------- */
/** Ein Gleisstück von der Seite, links oben bei x,y. */
function schiene(c, x, y, w, h, label, f) {
  const n = Math.max(1, Math.round(w / (h * 1.1))); for (let i = 0; i < n; i++) box(c, x + w * (i + .5) / n - h * .26, y + h * .28, h * .52, h * .62, 2, '#a5673f', 2); box(c, x + 1, y, w - 2, h * .36, 3, '#c9d6e2', 2.5);
  if (label) { const W = label.length * f * .58 + 10; if (W < w - 4) { box(c, x + w / 2 - W / 2, y + h * .5 - f * .2, W, f * 1.25, 6, PAPER, 2); text(c, label, x + w / 2, y + h * .5 + f * .42, f); } }
}
/** Stücke verlegen, bis die Lücke geschlossen ist. Dann fährt die Bahn hinüber. Ein zu langes Stück springt zurück. */
export class Gleis extends Fuchs {
  constructor(done, q) { super('gleis', done, q || neu('gleis')); this.laid = []; this.zug = 0; this.zuviel = null; this.einzeln = this.task.von !== undefined; this.L = this.layout(); this.stapel = this.task.stuecke.map((v, slot) => ({ v, slot, ...this.L.at[slot] })); }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, gx = Math.round(W * .19), gap = W - 2 * gx, n = this.task.stuecke.length, cw = clamp((Math.min(W - 24, 920) - 60) / n, 90, 190), slots = this.slots(n, cw, Math.max(54, 64 * s)), gy = Math.round(slots.ty * (tall ? .55 : .63)), key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(gx, gap, gy); }
    return { s, cw, ch: Math.max(54, 64 * s), gx, gy, gap, u: gap / this.task.n, d: clamp(30 * s, 20, 40), k: Math.min(s * .95, gx / 222), ...slots };
  }
  update(dt) { this.L = this.layout(); for (const q of this.stapel) { if (q === this.drag?.r && this.drag.moved) continue; near(q, this.L.at[q.slot].x, this.L.at[q.slot].y, dt, 16); } }
  get liegt() { return sum(this.laid); }
  down(x, y) {
    if (this.busy) return; const { cw, ch, gx, gap, gy, d } = this.L, q = this.stapel.find(q => Math.abs(q.x - x) < cw / 2 + 5 && Math.abs(q.y - y) < ch / 2 + 7); if (q) return this.grab(q, x, y);
    if (this.laid.length && x > gx && x < gx + gap && Math.abs(y - gy - d / 2) < 44) { this.laid.pop(); sfx.boing(); }
  }
  up(x, y) { const d = this.drag; this.drag = null; if (!d || this.busy || d.moved && y > this.L.ty - 6) return; if (d.moved) Object.assign(d.r, this.L.at[d.r.slot]); this.lege(d.r.v); }
  async lege(v) {
    const t = this.judge([...this.laid, v]); this.mood = 'smile'; if (t.diff > 0 || this.einzeln && !t.ok) { this.busy = true; this.zuviel = { v, kurz: t.diff < 0 }; sfx.rod(.4); await this.wait(350); this.miss(); sfx.boing(); await this.wait(1500); this.zuviel = null; this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.laid.push(v); sfx.rod(this.liegt / this.task.n); if (t.ok) this.fahre();
  }
  async fahre() { this.busy = true; this.mood = 'joy'; const { gx, gap, gy, d } = this.L; burst(gx + gap / 2, gy, 18); await this.wait(400); sfx.boost(); for (let i = 1; i <= 80; i++) { this.zug = i / 80; if (i % 12 === 0) { sfx.tap(); burst(this.zx() + 20, gy - 70 * this.L.k, 1, { cols: ['#fff'], v: 50, g: -60, s: 1.6 }); } await this.wait(16); } sfx.win(); burst(gx + gap + 30, gy - d, 24); this.finish(); }
  zx() { const { gx, gap, k } = this.L; return gx - 46 * k + this.zug ** 1.3 * (gap + 100 * k); }
  hint() { const rest = this.task.n - this.liegt, v = this.einzeln ? rest : Math.max(...this.task.stuecke.filter(v => v <= rest)), q = this.stapel.find(q => q.v === v); return q && { x: q.x, y: q.y }; }
  /** Maßband am Grund der Schlucht oder die Länge auf einem Schild. */
  mass(c) {
    const { gx, gy, gap, u, d, s, ty } = this.L, { von, n, schild } = this.task, y = gy + d + 12 * s, f = clamp(u * .42, 13, 24 * s + 4);
    if (this.einzeln) { const h = Math.min(f * 2.1, ty - y - 6), m = von ? Math.min(u * .35, 14) : 6; box(c, gx - m, y, gap + 2 * m, h, 6, '#ffe27a', 3); for (let i = 0; i <= n; i++) { const x = gx + i * u; path(c, 3, INK, [x, y], [x, y + h * .32]); if (i < n) path(c, 1.5, INK, [x + u / 2, y], [x + u / 2, y + h * .18]); text(c, von + i, x, y + h * .64, f); } return; }
    const Y = y + 18 * s, F = 30 * s + 4, w = schild.length * F * .58 + 24; path(c, 4, PAPER, [gx + 4, Y], [gx + gap - 4, Y]); for (const [x, e] of [[gx + 3, 1], [gx + gap - 3, -1]]) { path(c, 4, PAPER, [x + 12 * e, Y - 9], [x, Y], [x + 12 * e, Y + 9]); path(c, 4, PAPER, [x, Y - 13], [x, Y + 13]); } box(c, gx + gap / 2 - w / 2, Y - F * .72, w, F * 1.44, 12, PAPER, 4); text(c, schild, gx + gap / 2, Y, F);
  }
  draw(c) {
    const L = this.L, { gx, gy, gap, u, d, s, k } = L, { stuecke, namen } = this.task, name = v => namen[stuecke.indexOf(v)], f = clamp(18 * s, 13, 22); this.drawSky(c); this.mass(c);
    for (const [a, b] of [[0, gx], [gx + gap, G.W]]) { c.save(); c.beginPath(); c.rect(a - G.ox, gy - d, b - a + G.ox + G.ir, d * 2); c.clip(); schiene(c, a - 30, gy - d * .36, b - a + 60, d * .9); c.restore(); }
    gift(c, 'station', 0, gx + gap + Math.min(gx * .55, 110 * s), gy - d * .3, Math.min(s, gx / 190)); let x = gx; for (const v of this.laid) { schiene(c, x, gy - d * .36, v * u, d, name(v), f); x += v * u; }
    if (this.zuviel) { const w = this.zuviel.v * u, r = this.mood === 'oh' ? Math.sin(G.T * 40) * 3 : 0; schiene(c, x, gy - d * .36 + r, w, d, name(this.zuviel.v), f); c.globalAlpha = .55 + Math.sin(G.T * 9) * .25; const a = Math.min(x + w, gx + gap), b = Math.max(x + w, gx + gap); box(c, a, gy - d * .5, b - a, d * 1.1, 5, '#e8435a', 0); c.globalAlpha = 1; }
    const zx = this.zx(), y = gy - d * .3, j = this.zug && this.zug < 1 ? Math.abs(Math.sin(G.T * 14)) * 2 : 0; c.save(); c.translate(zx, y - j); c.scale(-k, k); drawFox(c, look(G.P), this.mood, 98, -46, .62); gift(c, 'wagon', 0, 98, 0, .92); gift(c, 'loco', 0, 0, 0, 1); c.restore();
    this.drawTray(c, L); const max = Math.max(...stuecke); for (const q of this.stapel) { if (!this.drag?.moved || q !== this.drag.r) box(c, L.at[q.slot].x - L.cw / 2, L.at[q.slot].y - L.ch / 2, L.cw, L.ch, 14, '#fff', 3); const w = Math.max(18, (L.cw - 20) * (this.einzeln ? q.v / max : Math.sqrt(q.v / max))), b = L.ch * .28; schiene(c, q.x - w / 2, q.y - L.ch * .34, w, b); text(c, name(q.v), q.x, q.y + L.ch * .2, Math.min(L.ch * .4, 26)); }
    if (this.help()) { const off = this.stapel, w = this.hint(), a = this.demo(off, off.find(q => w && q.x === w.x)); if (a) this.guide(c, { x: a.x, y: a.y }, { x: Math.min(x + a.v * u / 2, gx + gap), y: gy }); }
  }
}

/* ---------- Entdeckerort: Rundkurse aus gleich vielen Schienen ---------- */
/** Ein Tipp auf einen Punkt legt ein Rechteck von der Ecke links unten bis dorthin. Passen alle Schienen genau, fährt die Bahn und der Kurs ist gefunden. */
export class Runden extends Task {
  constructor(done) { const F = G.P.found.runden; super('runden', done, null, { n: RUNDEN[F.i % RUNDEN.length] }); this.F = F; this.all = rundkurse(this.q.n); if (F.list.length >= this.all.length) F.list = []; this.r = null; this.fahrt = 0; }
  sideW() { return 0; }
  get trayH() { return G.bottom; }
  tools() { return []; }
  geo() { const f = this.feld(), cols = Math.max(4, this.q.n / 2 - 1), rows = Math.max(3, this.q.n / 4), u = Math.min(f.w * .66 / cols, (f.h - 20) / rows, 84); return { f, cols, rows, u, x: f.x + 14 + (f.w * .68 - cols * u) / 2, y: f.cy + rows * u / 2 }; }
  async down(X, Y) {
    if (this.busy) return; const g = this.geo(), a = Math.round((X - g.x) / g.u), b = Math.round((g.y - Y) / g.u); if (a < 1 || b < 1 || a > g.cols || b > g.rows) return; this.r = { a, b }; sfx.hop(); const k = Math.min(a, b); if (2 * (a + b) !== this.q.n || this.F.list.includes(k)) return;
    this.busy = true; this.fahrt = 0; sfx.boost(); for (let i = 1; i <= 90; i++) { this.fahrt = i / 90; await this.wait(16); } this.F.list.push(k); G.P.first.runden = 1; save(); sfx.gift(); burst(g.x + a * g.u / 2, g.y - b * g.u / 2, 20); await this.wait(600); this.fahrt = 0;
    if (this.F.list.length < this.all.length) { this.busy = false; this.idle = 0; return; } this.won = G.T; this.mood = 'joy'; sfx.win(); burst(G.W / 2, G.H * .4, 40, { v: 420 }); await this.wait(2600); const last = this.F.i === RUNDEN.length - 1, gold = last && !this.F.done; if (!last) { this.F.i++; this.F.list = []; } if (gold) this.F.done = true; save(); this.done(gold ? 'gold' : null);
  }
  hint(solve) { const g = this.geo(), k = solve ? this.all.find(k => !this.F.list.includes(k)) : 1 + Math.floor(G.T / 2) % 2, a = solve ? this.q.n / 2 - k : 2; return { x: g.x + a * g.u, y: g.y - k * g.u }; }
  draw(c) {
    const g = this.geo(), { f, u, x, y } = g, { n } = this.q; meadow(c, G.H * .3); this.paar(c, KATZE); box(c, x - 16, y - g.rows * u - 16, g.cols * u + 32, g.rows * u + 32, 16, '#b7dc8c', 4);
    const r = this.r, used = r ? 2 * (r.a + r.b) : 0; if (r) { c.fillStyle = 'rgba(255,226,122,.75)'; c.fillRect(x, y - r.b * u, r.a * u, r.b * u); for (let i = 0; i < r.a; i++) for (let j = 0; j < r.b; j++) box(c, x + i * u + 3, y - (j + 1) * u + 3, u - 6, u - 6, 6, null, 1.5, 'rgba(36,64,90,.25)'); const p = [[x, y], [x + r.a * u, y], [x + r.a * u, y - r.b * u], [x, y - r.b * u], [x, y]]; path(c, 15, '#a5673f', ...p); path(c, 8, used === n ? '#eef4f8' : '#c9d6e2', ...p); }
    for (let i = 0; i <= g.cols; i++) for (let j = 0; j <= g.rows; j++) dot(c, x + i * u, y - j * u, i || j ? 6.5 : 10, i || j ? PAPER : '#ffd23f', 2.5);
    if (this.fahrt && r) { let s = this.fahrt * n; const S = [[r.a, 1, 0], [r.b, 0, -1], [r.a, -1, 0], [r.b, 0, 1]]; let px = 0, py = 0, dir = -1; for (const [l, dx, dy] of S) { const d = Math.min(l, s); px += dx * d; py += dy * d; if (d && dx) dir = -dx; s -= d; if (s <= 0) break; } c.save(); c.translate(x + px * u, y + py * u + 10); c.scale(dir * u / 130, u / 130); gift(c, 'loco', 0, 0, 0, 1); c.restore(); }
    // Rechts: wie viele Schienen es gibt, wie viele gerade liegen, und die gefundenen Kurse mit ihrer Fläche
    const X = f.x + f.w * .86, w = f.w * .26, H = Math.min(58, f.h / (this.all.length + 1.3)); box(c, X - w / 2, f.y, w, H, 12, used === n ? '#d5f5c0' : used > n ? '#ffd0c8' : PAPER, 4); box(c, X - w * .4, f.y + H * .4, w * .2, 7, 3, '#c9d6e2', 2); text(c, `${used || '?'} / ${n}`, X + w * .1, f.y + H / 2, Math.min(26, H * .55, w * .2));
    this.all.forEach((_, i) => { const v = this.F.list[i], Y = f.y + H * (i + 1.3); box(c, X - w / 2, Y, w, H - 6, 10, v ? '#fff4dc' : 'rgba(255,255,255,.5)', v ? 3 : 2); if (!v) return; const q = Math.min((H - 20) / Math.min(4, v), w * .36 / (n / 2 - v)); for (let a = 0; a < n / 2 - v; a++) for (let b = 0; b < v; b++) box(c, X - w * .42 + a * q, Y + (H - 6) / 2 - v * q / 2 + b * q, q, q, 0, '#ffe27a', 1.5); text(c, v * (n / 2 - v), X + w * .27, Y + (H - 6) / 2, Math.min(25, H * .55)); });
  }
}

/* ---------- So sieht es auf der Insel aus ---------- */
const mini = (c, x, s) => { c.save(); c.translate(x, 0); c.scale(-s, s); gift(c, 'loco', 0, 0, 0, 1); c.restore(); };
export const ORTE_BAHN = {
  uhr: { art: c => { box(c, -42, -92, 84, 92, 5, '#c98f5e', 4); poly(c, '#e8435a', 4, [-56, -90], [0, -136], [56, -90]); box(c, -13, -34, 26, 34, 11, '#8a5a3b', 3); dial(c, 0, -64, 28, G.T * 6); }, zeichen: c => text(c, '3:00', 0, -42, 27) },
  gleis: { art: c => { box(c, -94, -14, 60, 16, 4, '#b98a5e', 3); box(c, 34, -14, 60, 16, 4, '#b98a5e', 3); schiene(c, -94, -24, 60, 20); schiene(c, 34, -24, 60, 20); schiene(c, -32, -42 - Math.sin(G.T * 2) * 5, 64, 20); mini(c, -66, .62); }, zeichen: c => { box(c, -34, -54, 68, 24, 5, '#ffe27a', 2.5); for (let i = 0; i < 6; i++) path(c, 2.5, INK, [-28 + i * 11.2, -54], [-28 + i * 11.2, i % 5 ? -46 : -41]); } },
  fahrplan: { art: c => { for (const x of [-66, 58]) box(c, x, -66, 9, 66, 2, '#a0744b', 3); box(c, -80, -116, 160, 62, 10, '#35506b', 4); text(c, '8:00', -34, -86, 27, '#ffe27a'); path(c, 4, PAPER, [6, -86], [22, -86]); text(c, '?', 48, -86, 32, PAPER); mini(c, 0, .55); }, zeichen: c => { dial(c, -14, -43, 17, 480); text(c, '+', 20, -43, 32); } },
  runden: { zeichen: c => { path(c, 9, '#a5673f', [-32, -94], [6, -94], [6, -66], [-32, -66], [-32, -94]); path(c, 4, '#eef4f8', [-32, -94], [6, -94], [6, -66], [-32, -66], [-32, -94]); text(c, '?', 27, -79, 30); } },
};
/** Kleines Bild für die Seekarte. */
export const kartenbild = c => { spr(c, 'pine', -112, 20, .7); c.save(); c.translate(-14, 22); c.scale(.72, .72); ORTE_BAHN.uhr.art(c); c.restore(); path(c, 9, '#a5673f', [-70, 48], [76, 48]); path(c, 4, '#eef4f8', [-70, 48], [76, 48]); c.save(); c.translate(0, 47); mini(c, 42, .5); c.restore(); spr(c, KATZE + '-smile', 102, 50, .6); };
