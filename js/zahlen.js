// Kisteninsel für Größere: große Zahlen aus Stellenwerten, Runden und schriftliches Rechnen.
import { sfx } from './audio.js';
import { G, INK, PAPER, box, crate, dot, pallet, path, poly, text } from './core.js';
import { MACH } from './logic.js';
import { Zahlen, meadow } from './task.js';
import { crane } from './things.js';
const PINGU = 'penguin', FARBE = { 1: '#ff9ad0', 10: '#ff914d', 100: '#ffd23f', 1000: '#7ed957', 10000: '#5aa9ff', 100000: '#c08bff' };
/** Zahl mit Lücke nach jeweils drei Stellen. */
export const gross = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
/** Container mit seinem Wert, Mitte bei x,y. */
const container = (c, x, y, w, h, wert) => { box(c, x - w / 2, y - h / 2, w, h, 7, FARBE[wert], 4); for (let i = 1; i < 6; i++) path(c, 2, 'rgba(36,64,90,.22)', [x - w / 2 + w * i / 6, y - h / 2 + 5], [x - w / 2 + w * i / 6, y + h / 2 - 5]); const s = gross(wert), f = Math.min(h * .5, w * .84 / (s.length * .58)); box(c, x - s.length * f * .31 - 5, y - f * .66, s.length * f * .62 + 10, f * 1.32, 6, PAPER, 0); text(c, s, x, y, f); };
/** Aus Containern eine Zahl lesen: so viele von jedem. Auf der letzten Stufe auf den Stellenwert runden. */
export class Stellen extends Zahlen {
  constructor(done, task) { super('stellen', done, MACH.stellen, task, 1, 7); this.breit = 5; }
  async check([n]) { if (this.judge(n).ok) { const f = this.feld(); return this.win(f.cx, f.cy); } this.zeigt = true; await this.fail(); this.leeren(); }
  hint(solve) { return solve ? this.handZahl([this.loesung()]) : this.tool('n' + (1 + Math.floor(G.T / 2) % 9)); }
  /** Zahl, die der Prüfer annimmt, für die Hand nach zwei Fehlern. */
  loesung() { const q = this.q; return q.rund ? Math.round(q.n / q.rund) * q.rund : q.teile.reduce((a, [w, v]) => a + w * v, 0); }
  draw(c) {
    const f = this.feld(), q = this.q, F = Math.min(f.h * .17, 46); meadow(c, G.H * .5); this.paar(c, PINGU);
    if (q.rund) this.strahl(c, f); else { const n = q.teile.length, cols = n > 3 && f.w < 560 ? 3 : n > 4 ? 3 : n, rows = Math.ceil(n / cols), w = Math.min(f.w / cols - 12, 170), h = Math.min((f.h * .66 - 8) / rows - 10, rows > 1 ? 74 : 110); q.teile.forEach(([wert, v], i) => { const r = Math.floor(i / cols), m = Math.min(cols, n - r * cols), x = f.cx + (i % cols - (m - 1) / 2) * (w + 12), y = f.y + 8 + (rows > 1 ? 0 : f.h * .08) + h / 2 + r * (h + 10) - this.hop(i) * .4; box(c, x - w / 2, y - h / 2, w, h, 13, PAPER, 3); text(c, `${v} ×`, x - w * .28, y, Math.min(h * .48, w * .22)); container(c, x + w * .2, y, w * .54, h * .66, wert); }); }
    this.rechnung(c, q.rund ? [gross(q.n), '≈', '_'] : ['_'], f.cx, f.y + f.h - F * .95, f.w - 40, F); this.tray(c); if (this.won && !q.rund) this.say(c, `${q.teile.map(([w, v]) => gross(w * v)).join(' + ')} = ${gross(this.loesung())}`);
  }
  /** Zahlenstrahl zwischen den beiden Nachbarn. Nach einem Fehler steht die Zahl an ihrem Platz. */
  strahl(c, f) { const { n, rund } = this.q, a = Math.floor(n / rund) * rund, b = a + rund, x0 = f.cx - f.w * .36, x1 = f.cx + f.w * .36, y = f.y + f.h * .47, s = Math.min(26, f.w * .05); container(c, f.cx, f.y + 30, Math.min(120, f.w * .3), 46, rund); path(c, 6, INK, [x0, y], [x1, y]); for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10, h = i % 10 ? i === 5 ? 13 : 8 : 20; path(c, 4, INK, [x, y - h], [x, y + h]); } text(c, this.zeigt || this.won ? gross(a) : '?', x0, y + 38, s); text(c, this.zeigt || this.won ? gross(b) : '?', x1, y + 38, s); if (this.zeigt || this.won) { const x = x0 + (x1 - x0) * (n - a) / rund; poly(c, '#e8435a', 3, [x - 11, y - 32], [x + 11, y - 32], [x, y - 9]); } }
}
/** Schriftlich rechnen: untereinander, von rechts nach links. Die Ziffern füllen sich von den Einern her. */
export class Schrift extends Zahlen {
  constructor(done, task) { super('schrift', done, MACH.schrift, task, 1, 7); this.z = []; this.rot = []; }
  get wert() { return Number([...this.z].reverse().join('')); }
  tipp(n) { if (this.busy) return; if (this.z.length >= 7) return sfx.no(); this.z.push(n); this.rot = []; sfx.pick(); }
  loesche() { if (!this.z.length) return sfx.no(); this.z.pop(); this.rot = []; sfx.boing(); }
  fertig() { if (this.busy) return; if (!this.z.length) return sfx.no(); this.check(); }
  get ziel() { const { a, b, op } = this.q; return String(op === '+' ? a + b : op === '−' ? a - b : a * b).split('').reverse().map(Number); }
  async check() {
    if (this.judge(this.wert).ok) { const g = this.geo(); return this.win(g.x, g.y(3)); }
    // Die richtigen Einer, Zehner … bleiben stehen, ab der ersten falschen Stelle geht es neu los
    const w = this.ziel; let i = 0; while (i < this.z.length && this.z[i] === w[i]) i++; this.rot = this.z.map((_, j) => j).slice(i); await this.fail(); this.z = this.z.slice(0, i); this.rot = [];
  }
  hint(solve) { const w = this.ziel, n = this.z.length; if (!solve) return this.tool('n' + (1 + Math.floor(G.T / 2) % 9)); const i = this.z.findIndex((v, i) => v !== w[i]); return this.tool(i >= 0 ? 'weg' : n === w.length ? 'ok' : 'n' + w[n]); }
  falsch() { return this.tool(this.z.length ? 'ok' : 'n' + (this.ziel[0] + 1) % 10); }
  down() {}
  /** Überträge je Spalte, von den Einern an. Beim Minus steht dort, was geborgt wurde. */
  uebertrag() { const { a, b, op } = this.q, A = String(a).split('').reverse().map(Number), B = String(b).split('').reverse().map(Number), out = []; let u = 0; for (let i = 0; i < 7; i++) { out.push(u); const x = A[i] || 0, y = B[i] || 0, s = op === '+' ? x + y + u : op === '−' ? x - y - u : x * b + u; u = op === '−' ? s < 0 ? 1 : 0 : Math.floor(s / 10); } return out; }
  geo() { const f = this.feld(), n = Math.max(4, this.ziel.length + 1, String(this.q.a).length + 1), h = Math.min(f.h / 4.1, 74), w = Math.min(f.w * .86 / n, h * .86), x = f.cx; return { f, n, w, h, x, X: i => x + (n / 2 - .5 - i) * w, y: r => f.y + h * (r + .55) }; }
  draw(c) {
    const g = this.geo(), { f, n, w, h } = g, { a, b, op } = this.q, F = Math.min(h * .66, w * 1.15); meadow(c, G.H * .5); this.paar(c, PINGU); box(c, g.x - n * w / 2 - 16, f.y - 2, n * w + 32, h * 4 + 8, 16, PAPER, 4); for (let i = 1; i < n; i++) path(c, 1.5, 'rgba(36,64,90,.14)', [g.x - n * w / 2 + i * w, f.y + 6], [g.x - n * w / 2 + i * w, f.y + h * 4 - 2]);
    const reihe = (v, r) => String(v).split('').reverse().forEach((d, i) => text(c, d, g.X(i), g.y(r), F)); reihe(a, 0); reihe(b, 1); text(c, op, g.X(Math.min(n - 1, Math.max(String(b).length, op === '·' ? 1 : String(a).length))), g.y(1), F); path(c, 5, INK, [g.x - n * w / 2, f.y + h * 2.82], [g.x + n * w / 2, f.y + h * 2.82]);
    const k = this.z.length; if (!this.busy && k < n) box(c, g.X(k) - w / 2 + 3, g.y(3) - h * .42, w - 6, h * .84, 9, '#ffe27a', 3); this.z.forEach((d, i) => { if (this.rot.includes(i)) box(c, g.X(i) - w / 2 + 3, g.y(3) - h * .42, w - 6, h * .84, 9, '#ffb3a8', 0); text(c, d, g.X(i), g.y(3) - this.hop(i) * .4, F); });
    // Die kleinen Merkziffern erscheinen für die fertigen Spalten, nach einem Fehler auch für die nächste
    this.uebertrag().forEach((u, i) => { if (u && i <= (this.misses ? k : k - 1) && i < n) text(c, (op === '−' ? '−' : '') + u, g.X(i), g.y(2), F * .48, '#e8435a'); }); this.tray(c);
  }
}
/* ---------- So sieht es auf der Insel aus ---------- */
export const ORTE_ZAHLEN = {
  cargo: { art: c => { c.save(); c.translate(-44, 0); crane(c, 0, -6, 120, 110, 60 + Math.sin(G.T * .7) * 30, -78); c.restore(); pallet(c, -16, 0, 74); pallet(c, -16, -33, 74); crate(c, 62, 0, 20); crate(c, 84, 0, 20); crate(c, 73, -20, 20); }, zeichen: c => { crate(c, -32, -28, 30); path(c, 6, INK, [13, -44], [31, -44]); path(c, 6, INK, [22, -53], [22, -35]); } },
  stellen: { art: c => { container(c, -46, -20, 84, 40, 100); container(c, 46, -20, 84, 40, 10); container(c, 0, -62, 84, 40, 1000); }, zeichen: c => text(c, '1 000', 0, -42, 25) },
  schrift: { art: c => { path(c, 8, '#a0744b', [-46, 0], [-20, -120]); path(c, 8, '#a0744b', [46, 0], [20, -120]); box(c, -62, -116, 124, 92, 9, '#35506b', 5, '#a5673f'); text(c, '348', 8, -98, 25, PAPER); text(c, '+ 275', -7, -74, 25, PAPER); path(c, 3, PAPER, [-44, -58], [42, -58]); text(c, '623', 8, -42, 25, '#ffe27a'); }, zeichen: c => { text(c, '+', -20, -42, 32); path(c, 3.5, INK, [-2, -36], [32, -36]); dot(c, 6, -50, 4, INK); dot(c, 24, -50, 4, INK); } },
};
