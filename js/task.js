// Grundlage der Aufgaben auf den Inseln: Auswahlfelder, Gewinnen, Danebenliegen, Figuren am Rand.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, Puzzle, box, burst, clamp, look, okBtn, oval, poly, sky, text } from './core.js';
import { petArt } from './things.js';
export const meadow = (c, y) => { sky(c, '#6fc8f2', '#e6f6e0', y); for (const [x, r] of [[.1, .3], [.55, .42], [.95, .3]]) oval(c, G.W * x, y, G.W * r, y * .22, '#b9e0a0'); spr(c, 'cloud', (G.T * 7 + G.W * .6) % (G.W + 240) - 120, y * .3, .8); c.fillStyle = '#a4db7d'; c.fillRect(0, y, G.W, G.H); };
export class Task extends Puzzle {
  constructor(kind, done, make, task) { super(kind, done); this.q = make ? this.task(make, task) : task; this.fly = []; }
  /** Gleich breite Felder in der Auswahl unten, am Ende auf Wunsch der Haken. */
  tiles(list, ok) {
    const p = this.panel(), n = list.length + (ok ? 1 : 0), W = G.phone ? p.w : Math.min(p.w - 12, n * 124), cols = !G.phone ? n : n > 5 ? 2 : 1, rows = Math.ceil(n / cols), w = W / cols, h = Math.min(p.h / rows - (G.phone ? 6 : 0), 110), x = i => p.cx - W / 2 + w * (i % cols + .5), y = i => p.y + p.h / rows * (Math.floor(i / cols) + .5);
    return [...list.map((t, i) => ({ ...t, zieh: !['weg', 'minus'].includes(t.id), bild: t.draw, x: x(i), y: y(i), w: w - 8, h, draw: c => { box(c, -w / 2 + 4, -h / 2, w - 8, h, 16, '#fff', 3); t.draw(c, w - 8, h); } })), ...(ok ? [okBtn(x(n - 1), y(n - 1), Math.min(h, w - 6) / 2, ok)] : [])];
  }
  tool(id) { const b = this.tools().find(b => b.id === id); return b && { x: b.x, y: b.y }; }
  async win(x, y) { this.busy = true; this.won = G.T; this.mood = 'joy'; this.solvedNow(); sfx.win(); burst(x, y, 30, { v: 360 }); await this.wait(2600); this.done(this.kind); }
  async fail() { this.miss(); this.busy = true; await this.wait(1100); this.mood = 'smile'; this.busy = false; this.idle = 0; }
  hop(i = 0) { return this.won ? Math.abs(Math.sin(G.T * 8 + i)) * 14 : 0; }
  /** Spielfläche neben dem Knopf und den Figuren. */
  feld() { const x = G.left + this.btnR() * 2 + 30, y = G.top + 12, h = G.H - this.trayH - 12; return { x, y, w: G.W - x - 14, h: h - y, cx: (x + G.W - 14) / 2, cy: (y + h) / 2 }; }
  /** Fuchs und Tierfreund links unten, damit sie nichts verdecken. */
  paar(c, pet) { const r = this.btnR(), x = G.left + r + 14, y = G.H - this.trayH - 8, s = r / 56; petArt(c, pet, this.mood, x, y - 128 * s - this.hop(), s); drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', x, y - this.hop(1), s); }
}
/** Aufgaben, bei denen das Kind Zahlen eintippt. felder(): Anzahl der Zahlen. this.e sind die Eingaben als Text. */
export class Zahlen extends Task {
  constructor(kind, done, make, task, n = 1, stellen = 3) { super(kind, done, make, task); this.e = Array(n).fill(''); this.akt = 0; this.stellen = stellen; }
  sideW() { return clamp(G.full * .29, 180, 216); }
  tools() {
    const p = this.panel(), cols = G.phone ? 3 : 12, rows = 12 / cols, w = Math.min(p.w / cols, 84), h = Math.min(p.h / rows, 92), at = i => ({ x: p.cx + (i % cols - (cols - 1) / 2) * w, y: p.y + p.h / 2 + (Math.floor(i / cols) - (rows - 1) / 2) * h, w: w - 6, h: h - 6 });
    const key = (id, i, act, d) => ({ id, ...at(i), act, draw: (c, b) => { box(c, -b.w / 2, -b.h / 2, b.w, b.h, 14, '#fff', 3); d(c, Math.min(b.w, b.h)); } }), num = (n, i) => key('n' + n, i, () => this.tipp(n), (c, s) => text(c, n, 0, 0, s * .62)), k = at(11);
    return [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => num(n, i)), key('weg', 9, () => this.loesche(), (c, s) => zurueck(c, s * .8)), num(0, 10), okBtn(k.x, k.y, Math.min(k.w, k.h) / 2, () => this.fertig())];
  }
  tipp(n) { const s = this.e[this.akt]; if (s === '0') this.e[this.akt] = String(n); else if (s.length >= this.stellen) return sfx.no(); else this.e[this.akt] += n; sfx.pick(); }
  loesche() { if (!this.e[this.akt] && this.akt) this.akt--; else if (this.e[this.akt]) this.e[this.akt] = this.e[this.akt].slice(0, -1); else return sfx.no(); sfx.boing(); }
  /** Der Haken geht erst zum nächsten leeren Feld, dann wird geprüft. */
  fertig() { if (this.busy) return; if (!this.e[this.akt]) return sfx.no(); const leer = this.e.indexOf(''); if (leer >= 0) { this.akt = leer; sfx.tap(); return; } this.check(this.e.map(Number)); }
  leeren() { this.e = this.e.map(() => ''); this.akt = 0; }
  /** Hand für die Eingabe: want sind die richtigen Zahlen. */
  handZahl(want) { const i = this.e.findIndex((s, i) => s !== String(want[i])); if (i < 0) return this.tool('ok'); const s = this.e[i], w = String(want[i]); if (i !== this.akt) { if (this.e[this.akt] === String(want[this.akt]) && !this.e[i]) return this.tool('ok'); return this.feldAt?.[i] ? { x: this.feldAt[i][0], y: this.feldAt[i][1] } : this.tool('weg'); } return this.tool(w.startsWith(s) ? 'n' + w[s.length] : 'weg'); }
  down(X, Y) { if (this.busy) return; const i = (this.feldAt || []).findIndex(([x, y, w, h]) => Math.abs(X - x) < w / 2 + 8 && Math.abs(Y - y) < h / 2 + 8); if (i >= 0 && i !== this.akt) { this.akt = i; sfx.tap(); } }
  /** Rechnung mit Feldern, Mitte bei x,y. Jedes '_' ist ein Eingabefeld. */
  rechnung(c, teile, x, y, maxW, f = 40) {
    const br = f => teile.map(t => t === '_' ? f * (.62 * Math.max(2, Math.min(this.stellen, this.breit ?? 3)) + .5) : String(t).length * f * .6 + f * .3), ges = f => br(f).reduce((a, b) => a + b, 0); f = Math.min(f, f * maxW / ges(f)); const b = br(f), W = b.reduce((a, v) => a + v, 0), h = f * 1.35; box(c, x - W / 2 - 14, y - h / 2 - 6, W + 28, h + 12, 18, PAPER, 4); let X = x - W / 2, n = 0; this.feldAt = [];
    teile.forEach((t, i) => { const m = X + b[i] / 2; if (t === '_') { const on = n === this.akt && !this.busy; this.feldAt[n] = [m, y, b[i] - 8, h - 4]; box(c, m - b[i] / 2 + 4, y - h / 2 + 2, b[i] - 8, h - 4, 11, on ? '#ffe27a' : '#fff', on ? 4 : 2.5); text(c, this.e[n], m, y, f); n++; } else text(c, t, m, y, f); X += b[i]; });
  }
}
/** Zeichen für „zurück“, Mitte 0,0. */
export const zurueck = (c, s) => { c.beginPath(); c.arc(0, s * .05, s * .36, -Math.PI * .95, Math.PI * .55); c.lineWidth = s * .17; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); poly(c, INK, 0, [-s * .62, -s * .02], [-s * .12, -s * .02], [-s * .37, s * .34]); };
