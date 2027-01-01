// Gerüst nach dem Vorbild von Fuchsinseln: Bildschirm, Szenen, Knöpfe, Funken, Blende.
import { FONT, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { finish, giveUp, pick } from './lernen.js';
import { MACH, pruefe, save, stars, unlike } from './logic.js';
export const INK = '#24405a', PAPER = '#fffaf0', TAU = Math.PI * 2;
/** full ist die ganze nutzbare Breite. Im Handy-Querformat (phone) liegt das Bedienfeld rechts, W ist dann nur die Spielwelt daneben. ox ist der Rand links neben der Kamera. */
export const G = { full: 0, ox: 0, ir: 0, phone: false, get W() { return this.full - (this.scene?.side || 0); }, H: 0, T: 0, top: 0, bottom: 0, left: 0, right: 0, scene: null, P: null, wipe: null, gabe: null };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
export const size = () => clamp(Math.min(G.W, G.H) / 520, .6, 1.5);
export const look = P => ({ scarf: P.scarf, hat: null, eyes: null, neck: 'scarf' + P.scarf, feet: null });

/* ---------- Zeichenhilfen ---------- */
export const box = (c, x, y, w, h, r, fill, line = 3, stroke = INK) => { rr(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); } };
export const path = (c, w, col, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
export const poly = (c, fill, line, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.lineWidth = line; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); } };
export const dot = (c, x, y, r, fill, line = 0) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
export const oval = (c, x, y, a, b, fill) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = fill; c.fill(); };
export const text = (c, t, x, y, f, col = INK) => { c.font = `800 ${f}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y + f * .04); };
/** Sprechblase, deren Spitze bei x,y liegt. */
export const bubble = (c, x, y, w, h) => { poly(c, PAPER, 3, [x - 10, y - 16], [x, y], [x + 12, y - 16]); box(c, x - w / 2, y - 14 - h, w, h, Math.min(20, h / 2), PAPER); c.fillStyle = PAPER; c.fillRect(x - 9, y - 18, 20, 5); };
export const CRATE = '#ff9ad0', PALLET = '#ff914d';
/** Eine lose Kiste, links unten bei x,y. */
export const crate = (c, x, y, s) => { box(c, x, y - s, s, s, s * .15, CRATE, Math.max(1.5, s * .08)); path(c, Math.max(1.5, s * .08), INK, [x + s * .22, y - s / 2], [x + s * .78, y - s / 2]); };
/** Zehn Kisten auf einer Palette, links unten bei x,y, Breite w. */
export const pallet = (c, x, y, w) => { const k = w * .186, o = w * .035, l = Math.max(1.2, w * .018); for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) box(c, x + o + i * k, y - w * .07 - (r + 1) * k, k, k, k * .12, PALLET, l); box(c, x, y - w * .07, w, w * .07, 2, '#a0744b', l); };
export const PAL_H = .07 + .186 * 2;
export function sky(c, a = '#6fc8f2', b = '#d8f0ea', h = G.H) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, G.W, h); }
export function waves(c, y0, y1, off = 0) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = (((i * 173 + off) % (G.W + 60)) + G.W + 60) % (G.W + 60) - 40 + Math.sin(G.T + i) * 10, y = y0 + (i * 97) % Math.max(8, y1 - y0); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 9, x + 18, y); c.quadraticCurveTo(x + 27, y + 9, x + 36, y); c.stroke(); } }

/* ---------- Funken ---------- */
let parts = [];
export function burst(x, y, n = 18, { cols = ['#ffd23f', '#ff8fb1', '#7ed957', '#6fc8f2', '#c99cff'], v = 260, g = 420, key, s = 1, life = 1 } = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, q = v * (.4 + Math.random() * .8); parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .5, g, c: cols[i % cols.length], key, s: s * (.7 + Math.random() * .6), t: 0, life: life * (.7 + Math.random() * .6) }); } }
export function drawParts(c, dt) { parts = parts.filter(p => (p.t += dt) < p.life); for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; const a = clamp((1 - p.t / p.life) * 2, 0, 1); if (p.key) spr(c, p.key, p.x, p.y, p.s, { alpha: a }); else { c.globalAlpha = a; dot(c, p.x, p.y, 5 * p.s, p.c); c.globalAlpha = 1; } } }

/* ---------- Szenen ---------- */
export class Scene {
  constructor() { this.timers = []; this.idle = 0; this.age = 0; }
  /** Wartet in Spielzeit. Nach einem Szenenwechsel geht es nicht mehr weiter. */
  wait(ms) { return new Promise(r => this.timers.push({ t: G.T + ms / 1000, r })); }
  tick(dt) { this.press(dt); this.idle += dt; this.age += dt; const due = this.timers.filter(t => t.t <= G.T); this.timers = this.timers.filter(t => t.t > G.T); due.forEach(t => t.r()); this.update?.(dt); }
  btnR() { return clamp(Math.min(G.W, G.H) * .072, 28, 44); }
  buttons() { return []; }
  corner(key, act, right = false) { const r = this.btnR(); return { id: key, key, act, r, x: right ? G.W - G.right - r - 12 : G.left + r + 12, y: G.top + r + 12 }; }
  drawButtons(c) { for (const b of this.buttons()) { const k = this.pressed === b.id ? .9 : 1; if (b.draw) { c.save(); c.translate(b.x, b.y); c.scale(k, k); b.draw(c, b); c.restore(); } else spr(c, b.key, b.x, b.y, b.r / 45 * k); if (b.hold && this.ring) { c.beginPath(); c.arc(b.x, b.y, b.r + 5, -Math.PI / 2, -Math.PI / 2 + TAU * this.ring / b.hold); c.lineWidth = 7; c.strokeStyle = '#ffd23f'; c.stroke(); } } if (this.gezogen && this.btn?.bild) { c.save(); c.translate(this.gezogen.x, this.gezogen.y); this.btn.bild(c, this.btn.w, this.btn.h); c.restore(); } }
  hit(b, x, y, more = 8) { return b.w ? Math.abs(x - b.x) < b.w / 2 + more / 2 && Math.abs(y - b.y) < b.h / 2 + more / 2 : Math.hypot(x - b.x, y - b.y) < b.r + more; }
  /** Teile aus der Auswahl lassen sich antippen oder auf die Spielfläche ziehen. */
  ziel(x, y) { return G.phone ? x < G.W : y < G.H - (this.trayH || 0); }
  /** Knöpfe mit hold öffnen sich erst nach so vielen Sekunden Drücken. Ein Ring zeigt, wie weit es ist. */
  press(dt) { const b = this.btn; if (b?.hold) { this.ring = (this.ring || 0) + dt; if (this.ring >= b.hold) { this.ring = 0; this.pressed = this.btn = null; b.act(); } } else this.ring = 0; }
  onDown(x, y) { this.idle = 0; if (G.gabe) return G.gabe.tipp(); const b = this.buttons().find(b => this.hit(b, x, y)); if (b) { this.pressed = b.id; this.btn = b; sfx.tap(); return; } this.down?.(x, y); }
  onMove(x, y) { this.idle = 0; if (!this.btn) this.move?.(x, y); else if (this.btn.zieh && !this.hit(this.btn, x, y, 4)) this.gezogen = { x, y }; else this.gezogen = null; }
  onUp(x, y) { const b = this.btn, zug = this.gezogen; this.pressed = this.btn = this.gezogen = null; if (b) { if (zug && x >= 0 && this.ziel(x, y)) return b.act(); if (b.hold) { this.ring = 0; b.early?.(); } else if (this.hit(b, x, y, 24)) b.act(); return; } this.up?.(x, y); }
}
/** Grundlage der Aufgaben: helles Feld unten, Haus oben links, Hand nach einer Pause, Fehlversuche. */
export class Puzzle extends Scene {
  constructor(kind, done) { super(); this.kind = kind; this.done = done; this.misses = 0; this.shown = false; this.busy = false; this.mood = 'smile'; }
  /** Holt die nächste Aufgabe auf der Stufe, die Lernstand und Wiederholungen vorgeben. */
  task(make, given) { this.t0 = Date.now(); const p = pick(G.P, this.kind, this.t0); this.level = p.l; this.review = p.review; return given || unlike(G.P[this.kind], () => make(p.l)); }
  /** Ob eine Antwort stimmt, entscheidet allein der Prüfer, nie der Vergleich mit der gebauten Lösung. */
  judge(answer) { return pruefe(this.kind, this.q, answer); }
  result() { return { l: this.level, review: this.review, misses: this.misses, shown: this.shown, sec: Math.min(600, (Date.now() - this.t0) / 1000) }; }
  solvedNow() { G.P.first[this.kind] = 1; finish(G.P, this.kind, this.result(), Date.now()); save(); this.star = G.T; }
  quit() { if (this.level !== undefined && !this.won) { giveUp(G.P, this.kind, this.result(), Date.now()); save(); } this.done(null); }
  /** Breite des Bedienfelds rechts im Handy-Querformat, sonst 0. Dann liegt es unten. */
  get side() { return G.phone ? this.sideW() : 0; }
  sideW() { return clamp(G.full * .25, 148, 210); }
  get trayH() { return G.phone ? G.bottom : clamp(G.H * .26, 104, 168) + G.bottom; }
  /** Fläche für die Tasten, x und y sind die linke obere Ecke. */
  panel() { if (G.phone) return { x: G.W + 8, y: 14 + G.top, w: this.side - 16, h: G.H - 28 - G.top - G.bottom, cx: G.W + this.side / 2 }; const H = this.trayH - G.bottom; return { x: 16, y: G.H - this.trayH + 15, w: G.W - 32, h: H - 34, cx: G.W / 2 }; }
  /** Die fertige Rechnung: unten im Feld, im Querformat groß über der Spielwelt. */
  say(c, s) { if (!G.phone) { const H = this.trayH - G.bottom; return text(c, s, G.W / 2, G.H - this.trayH + H / 2, Math.min(H * .44, G.W / s.length * 1.45)); } const room = G.W - 2 * (this.btnR() * 2 + 24), f = Math.min(40, room / s.length * 1.55), w = s.length * f * .6 + 36; box(c, G.W / 2 - w / 2, G.top + 10, w, f * 1.5, 18, PAPER, 4); text(c, s, G.W / 2, G.top + 10 + f * .75, f); }
  buttons() { return [this.corner('bHome', () => this.quit()), ...(this.busy ? [] : this.tools())]; }
  tray(c) { if (G.phone) { c.fillStyle = PAPER; c.fillRect(G.W, 0, this.side + G.ir, G.H); path(c, 4, INK, [G.W, -4], [G.W, G.H + 4]); return; } const h = this.trayH, m = Math.min(16, G.W * .03); box(c, m, G.H - h + 4, G.W - 2 * m, h - G.bottom - 12, 24, PAPER, 0); }
  /** Zuerst zeigt die Hand nur, wo es weitergeht. Den richtigen Handgriff zeigt sie nach zwei Fehlversuchen oder langer Pause. */
  hand(c) {
    this.sterne(c);
    const first = !G.P.first[this.kind], solve = this.misses >= 2 || this.idle > 24; if (this.busy || this.idle < (first ? 2.5 : this.misses >= 2 ? 4 : 9)) return;
    const p = this.hint(solve); if (!p) return; if (this.idle > 25) this.shown = true; spr(c, 'hand', p.x, p.y + Math.abs(Math.sin(G.T * 3)) * 14, size() * .8);
  }
  /** Nach dem Lösen: die neue Zahl der Sterne neben dem Knopf. */
  sterne(c) { if (this.star !== undefined) { const q = Math.min(1, (G.T - this.star) * 2.5), r = this.btnR(), x = G.left + r * 2 + 30, y = G.top + r + 12, k = 1 + Math.sin(q * Math.PI) * .6, n = String(stars(G.P)), f = r * .8; box(c, x - f * .7, y - f * .75, f * (1.7 + n.length * .62), f * 1.5, f * .75, INK, 0); spr(c, 'spark', x, y, r / 24 * k); c.font = `800 ${f}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffd23f'; c.fillText(n, x + f * .65, y + f * .05); } }
  miss() { this.misses++; this.mood = 'sad'; sfx.no(); }
}
/** Neue Aufgabe einer Art, bevor feststeht, welche Spielweise sie bekommt. */
export const neu = (kind, ...more) => { const { l } = pick(G.P, kind, Date.now()); return unlike(G.P[kind], () => MACH[kind](l, Math.random, ...more)); };
/** Runder oder eckiger grüner Haken. */
export const okBtn = (x, y, r, act) => ({ id: 'ok', x, y, r, act, draw: c => { dot(c, 0, 0, r, '#7ed957', r * .1); path(c, r * .22, PAPER, [-r * .42, r * .03], [-r * .1, r * .35], [r * .46, -r * .34]); } });

export function go(make, x = G.W / 2, y = G.H / 2) { if (!G.wipe) G.wipe = { t: 0, x, y, make }; }
export function drawWipe(c, dt) {
  const w = G.wipe; if (!w) return; w.t += dt; const D = .36, R = Math.hypot(G.full, G.H) + G.ox; let k;
  if (w.t < D) k = 1 - w.t / D; else { if (w.make) { G.scene = w.make(); w.make = G.gabe = null; parts = []; w.x = G.full / 2; w.y = G.H / 2; w.t = D; } k = (w.t - D) / D; if (k >= 1) { G.wipe = null; return; } }
  c.fillStyle = '#17607f'; c.beginPath(); c.rect(-G.ox, 0, G.full + G.ox + G.ir, G.H); c.arc(w.x, w.y, Math.max(0, R * ease(k)), 0, TAU, true); c.fill('evenodd');
}
