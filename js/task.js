// Grundlage der Aufgaben auf den Inseln: Auswahlfelder, Gewinnen, Danebenliegen, Figuren am Rand.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Puzzle, box, burst, look, okBtn, oval, sky } from './core.js';
import { petArt } from './things.js';
export const meadow = (c, y) => { sky(c, '#6fc8f2', '#e6f6e0', y); for (const [x, r] of [[.1, .3], [.55, .42], [.95, .3]]) oval(c, G.W * x, y, G.W * r, y * .22, '#b9e0a0'); spr(c, 'cloud', (G.T * 7 + G.W * .6) % (G.W + 240) - 120, y * .3, .8); c.fillStyle = '#a4db7d'; c.fillRect(0, y, G.W, G.H); };
export class Task extends Puzzle {
  constructor(kind, done, make, task) { super(kind, done); this.q = make ? this.task(make, task) : task; this.fly = []; }
  /** Gleich breite Felder in der Auswahl unten, am Ende auf Wunsch der Haken. */
  tiles(list, ok) {
    const p = this.panel(), n = list.length + (ok ? 1 : 0), W = G.phone ? p.w : Math.min(p.w - 12, n * 124), cols = !G.phone ? n : n > 5 ? 2 : 1, rows = Math.ceil(n / cols), w = W / cols, h = Math.min(p.h / rows - (G.phone ? 6 : 0), 110), x = i => p.cx - W / 2 + w * (i % cols + .5), y = i => p.y + p.h / rows * (Math.floor(i / cols) + .5);
    return [...list.map((t, i) => ({ ...t, x: x(i), y: y(i), w: w - 8, h, draw: c => { box(c, -w / 2 + 4, -h / 2, w - 8, h, 16, '#fff', 3); t.draw(c, w - 8, h); } })), ...(ok ? [okBtn(x(n - 1), y(n - 1), Math.min(h, w - 6) / 2, ok)] : [])];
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
