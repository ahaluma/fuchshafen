// Igels Spielhaus und die Rutsche: Spielen ohne Aufgabe. Hier gibt es keine Sterne, keinen Lernstand und kein Verlieren.
import { drawFox, spr } from './art.js';
import { sfx } from './audio.js';
import { G, INK, PAPER, Scene, box, burst, clamp, dot, ease, go, lerp, look, oval, path, poly, size, sky, text } from './core.js';
import { kugel, laden } from './eis.js';
import { save } from './logic.js';
import { gift, petArt } from './things.js';
import { wuerfel } from './wald.js';
const OBST = ['apple', 'pear', 'cherry', 'melon', 'carrot'], BILDER = [...OBST, 'teddy', 'ball', 'kite', 'umbrella', 'snowman', 'rocket', 'mushroom', 'cake', 'sunflower', 'lantern'];
/** Ein Bild, Mitte 0,0, Radius r. */
const bild = (c, k, r) => OBST.includes(k) ? spr(c, k, 0, 0, r / 28) : gift(c, k, 0, 0, r * .9, r / 62);
const mische = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const stube = c => { c.fillStyle = '#f0cf9f'; c.fillRect(0, 0, G.W, G.H); c.fillStyle = '#e6c08a'; for (let y = 0; y < G.H; y += 52) c.fillRect(0, y, G.W, 4); c.fillStyle = '#c98f5e'; c.fillRect(0, G.H * .86, G.W, G.H); };
/** Gemeinsames: Knopf zurück, Hand nach einer Pause, Fuchs und Igel links. */
class Spiel extends Scene {
  constructor(stufe, done) { super(); this.stufe = stufe; this.done = done; this.busy = false; this.mood = 'smile'; }
  buttons() { return [this.corner('bBack', () => this.done())]; }
  feld() { const x = G.left + this.btnR() * 2 + 34, y = G.top + 12, h = G.H - G.bottom - 12 - y; return { x, y, w: G.W - x - 14, h, cx: (x + G.W - 14) / 2, cy: y + h / 2 }; }
  hop(i = 0) { return this.won ? Math.abs(Math.sin(G.T * 8 + i)) * 14 : 0; }
  paar(c, aktiv) { const r = this.btnR(), s = r / 60, x = G.left + r + 14, y = G.H - G.bottom - 10; if (aktiv) oval(c, x, y - (aktiv === 'i' ? 128 * s : 0), 62 * s, 16 * s, '#ffe27a'); petArt(c, 'igel', this.won ? 'joy' : 'smile', x, y - 128 * s - this.hop(), s * .95); drawFox(c, look(G.P), this.won ? 'joy' : 'smile', x, y - this.hop(1), s * .95); }
  async fertig() { this.busy = true; this.won = G.T; sfx.win(); const f = this.feld(); burst(f.cx, f.cy, 40, { v: 420 }); await this.wait(2600); this.done(); }
  hand(c) { if (this.busy || this.idle < (this.spielte ? 10 : 3)) return; const p = this.hint(this.idle > 16); if (p) spr(c, 'hand', p.x, p.y + Math.abs(Math.sin(G.T * 3)) * 14, size() * .8); }
}

/* ---------- Auswahl: drei Spiele, je drei Stufen ---------- */
export class Spielhaus extends Spiel {
  constructor(done) { super(0, done); this.spielte = G.P.first.haus; }
  buttons() {
    const f = this.feld(), w = f.w / 3, out = [super.buttons()[0]], h = Math.min((f.h * .46) / 3 - 4, 62); ['memory', 'paar', 'blasen'].forEach((k, i) => { for (let s = 0; s < 3; s++) { const b = { id: k + s, x: f.x + w * (i + .5), y: f.y + f.h * .5 + (s + .5) * (f.h * .47 / 3), w: Math.min(w - 26, 190), h: Math.max(h, 40) }; out.push({ ...b, act: () => { G.P.first.haus = 1; save(); go(() => new SPIELE[k](s, () => go(() => new Spielhaus(this.done))), b.x, b.y); }, draw: c => { box(c, -b.w / 2, -b.h / 2, b.w, b.h, 14, '#fff', 3); for (let j = 0; j < 3; j++) spr(c, 'spark', (j - 1) * b.h * .72, 0, b.h / 62, { alpha: j <= s ? 1 : .18 }); } }); } }); return out;
  }
  hint() { const b = this.buttons()[1 + Math.floor(G.T / 2) % 3 * 3]; return { x: b.x, y: b.y }; }
  draw(c) {
    stube(c); this.paar(c); const f = this.feld(), w = f.w / 3; ['memory', 'paar', 'blasen'].forEach((k, i) => { const x = f.x + w * (i + .5), y = f.y + f.h * .24, r = Math.min(w * .3, f.h * .19); box(c, x - w / 2 + 6, f.y, w - 12, f.h, 22, '#fff4dc', 4); c.save(); c.translate(x, y); if (k === 'memory') for (const [d, b] of [[-1, 'apple'], [1, 'apple']]) { c.save(); c.translate(d * r * .55, 0); c.rotate(d * .12); box(c, -r * .46, -r * .62, r * .92, r * 1.24, 10, PAPER, 3); bild(c, b, r * .32); c.restore(); } if (k === 'paar') for (const d of [-1, 1]) { dot(c, d * r * .62, 0, r * .62, PAPER, 3); [['cherry', 0, -.28], [d < 0 ? 'pear' : 'melon', -.25, .2], [d < 0 ? 'carrot' : 'apple', .25, .2]].forEach(([b, x, y]) => { c.save(); c.translate(d * r * .62 + x * r, y * r); bild(c, b, r * .2); c.restore(); }); } if (k === 'blasen') [[-.8, -.5, 0], [0, -.5, 0], [.8, -.5, 1], [-.4, .15, 2], [.4, .15, 0], [0, .85, 0]].forEach(([x, y, f]) => { c.save(); c.translate(x * r * .8, y * r * .75); blase(c, f, r * .32); c.restore(); }); c.restore(); });
  }
}

/* ---------- Memory: abwechselnd mit dem Igel ---------- */
export class Memory extends Spiel {
  constructor(stufe, done) { super(stufe, done); const n = [3, 6, 8][stufe], ks = stufe === 2 ? [1, 2, 3, 4, 5, 6, 7, 8] : mische(BILDER).slice(0, n); this.k = mische(ks.flatMap(k => [{ k, art: 'a' }, { k, art: stufe === 2 ? 'b' : 'a' }])); this.auf = []; this.weg = {}; this.dran = 'k'; this.merkt = new Set(); this.zu = this.k.map(() => 0); }
  geo() { const f = this.feld(), n = this.k.length, cols = n === 6 ? (f.w > f.h * 1.4 ? 6 : 3) : n === 12 ? (f.w > f.h ? 6 : 4) : f.w > f.h * 1.4 ? 8 : 4, rows = n / cols, a = Math.min(f.w / cols, (f.h - 30) / rows / 1.12, 130); return { f, cols, rows, a, x: f.cx - a * cols / 2, y: f.y + 30 + (f.h - 30 - a * 1.12 * rows) / 2 }; }
  mitte(i) { const g = this.geo(); return [g.x + (i % g.cols + .5) * g.a, g.y + (Math.floor(i / g.cols) + .5) * g.a * 1.12]; }
  at(X, Y) { const g = this.geo(); return this.k.findIndex((_, i) => { const [x, y] = this.mitte(i); return Math.abs(X - x) < g.a / 2 && Math.abs(Y - y) < g.a * .56; }); }
  down(X, Y) { if (this.busy || this.dran !== 'k') return; const i = this.at(X, Y); if (i >= 0) this.dreh(i); }
  offen() { return this.k.map((_, i) => i).filter(i => !this.weg[i] && !this.auf.includes(i)); }
  async dreh(i) {
    if (this.weg[i] || this.auf.includes(i)) return; this.spielte = true; this.auf.push(i); sfx.pick(); if (Math.random() < (G.P.haus?.memory ?? .5)) this.merkt.add(i); if (this.auf.length < 2) return; this.busy = true; await this.wait(950); const [a, b] = this.auf, paar = this.k[a].k === this.k[b].k;
    if (paar) { this.weg[a] = this.weg[b] = this.dran; this.auf = []; sfx.ding(); const [x, y] = this.mitte(b); burst(x, y, 12); if (!this.offen().length) return this.ende(); } else { await this.wait(450); this.auf = []; sfx.boing(); this.dran = this.dran === 'k' ? 'i' : 'k'; }
    this.busy = false; this.idle = 0; if (this.dran === 'i') this.igel();
  }
  /** Der Igel deckt auf, woran er sich erinnert. Wie gut, passt sich dem Kind an. */
  async igel() { this.busy = true; await this.wait(700); const o = this.offen(), kennt = o.filter(i => this.merkt.has(i)), zwei = kennt.find(i => kennt.some(j => j !== i && this.k[j].k === this.k[i].k)), a = zwei ?? mische(o)[0]; await this.dreh(a); await this.wait(700); const rest = this.offen(), b = rest.find(j => this.k[j].k === this.k[a].k && this.merkt.has(j)) ?? mische(rest)[0]; await this.dreh(b); }
  ende() { const n = w => Object.values(this.weg).filter(v => v === w).length, alt = G.P.haus?.memory ?? .5; G.P.haus = { memory: clamp(alt + (n('k') > n('i') ? .1 : -.2), .05, .9) }; save(); this.fertig(); }
  update(dt) { this.zu = this.zu.map((v, i) => lerp(v, this.weg[i] || this.auf.includes(i) ? 1 : 0, 1 - Math.exp(-dt * 14))); }
  hint(solve) { const o = this.offen(); if (this.dran !== 'k' || !o.length) return null; const a = this.auf[0], i = solve ? (a === undefined ? o[0] : o.find(j => this.k[j].k === this.k[a].k)) : o[Math.floor(G.T / 2) % o.length], [x, y] = this.mitte(i); return { x, y }; }
  draw(c) {
    const g = this.geo(), { f, a } = g; stube(c); this.paar(c, this.won ? null : this.dran); const paare = w => Object.values(this.weg).filter(v => v === w).length / 2; for (const [w, d] of [['k', -1], ['i', 1]]) for (let i = 0; i < paare(w); i++) dot(c, f.cx + d * (16 + i * 19), f.y + 12, 7.5, w === 'k' ? '#ff914d' : '#a9744f', 2.5);
    this.k.forEach((q, i) => { const [x, y] = this.mitte(i), t = this.zu[i], s = Math.abs(Math.cos(t * Math.PI)) * .96 + .04, w = a * .44, h = a * .5, vorn = t > .5; c.save(); c.translate(x, y - (this.weg[i] ? this.hop(i) * .5 : 0)); c.scale(s, 1); c.globalAlpha = this.weg[i] && !this.won ? .55 : 1; box(c, -w, -h, 2 * w, 2 * h, 13, vorn ? this.weg[i] === 'k' ? '#ffe9c4' : this.weg[i] ? '#eadac9' : PAPER : '#6fa8dc', 3.5); if (!vorn) { dot(c, 0, 0, a * .2, '#8fc0ec'); spr(c, 'spark', 0, 0, a / 110); } else if (typeof q.k === 'number') { if (q.art === 'a') text(c, q.k, 0, 0, a * .52); else wuerfel(c, q.k, a * .34, '#e8435a'); } else bild(c, q.k, a * .31); c.restore(); });
  }
}

/* ---------- Finde das Paar: Genau ein Bild ist auf beiden Karten ---------- */
const KREIS = { 3: [[0, -.48], [-.46, .32], [.46, .32]], 5: [[0, -.58], [-.58, -.08], [.58, -.08], [-.34, .54], [.34, .54]], 7: [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.047) * .64, Math.sin(i * 1.047) * .64])] };
export class Paar extends Spiel {
  constructor(stufe, done) { super(stufe, done); this.n = [3, 5, 7][stufe]; this.runde = 0; this.neu(); }
  neu() { const b = mische(BILDER), n = this.n, eins = b[0], karte = l => { const o = mische(KREIS[n]); return mische(l).map((k, i) => ({ k, x: o[i][0], y: o[i][1], s: this.stufe ? .75 + Math.random() * .35 : 1, r: this.stufe ? Math.random() * 1.2 - .6 : 0 })); }; this.gleich = eins; this.K = [karte([eins, ...b.slice(1, n)]), karte([eins, ...b.slice(n, 2 * n - 1)])]; this.treff = null; this.da = 0; }
  geo() { const f = this.feld(), r = Math.min(f.w * .235, (f.h - 34) / 2); return { f, r, y: f.y + 30 + (f.h - 30) / 2, x: i => f.cx + (i ? 1 : -1) * (r + Math.min(18, f.w * .015)), b: r * ({ 3: .36, 5: .27, 7: .235 }[this.n]) }; }
  async down(X, Y) {
    if (this.busy) return; const g = this.geo(); let hit = null; this.K.forEach((k, i) => k.forEach(b => { const d = Math.hypot(X - g.x(i) - b.x * g.r, Y - g.y - b.y * g.r); if (d < Math.max(24, g.b * 1.15) && (!hit || d < hit.d)) hit = { d, b }; })); if (!hit) return; this.spielte = true; if (hit.b.k !== this.gleich) { hit.b.nein = G.T; return sfx.no(); }
    this.busy = true; this.treff = G.T; sfx.gift(); this.runde++; burst(X, Y, 16); await this.wait(1100); if (this.runde >= 6) return this.fertig(); this.neu(); this.busy = false; this.idle = 0;
  }
  update(dt) { this.da = Math.min(1, this.da + dt * 3); }
  hint(solve) { const g = this.geo(), i = Math.floor(G.T / 2) % 2, b = solve ? this.K[i].find(b => b.k === this.gleich) : this.K[i][Math.floor(G.T) % this.n]; return { x: g.x(i) + b.x * g.r, y: g.y + b.y * g.r }; }
  draw(c) {
    const g = this.geo(); stube(c); this.paar(c); for (let i = 0; i < 6; i++) dot(c, g.f.cx + (i - 2.5) * 26, g.f.y + 12, 9, i < this.runde ? '#ffd23f' : PAPER, 3);
    this.K.forEach((k, i) => { const e = ease(this.da); c.save(); c.translate(g.x(i), g.y); c.scale(e, e); dot(c, 0, 0, g.r, '#fffdf5', 4); for (const b of k) { const ja = this.treff && b.k === this.gleich, w = G.T - (b.nein ?? -9) < .4 ? Math.sin(G.T * 50) * .2 : 0; c.save(); c.translate(b.x * g.r, b.y * g.r); if (ja) dot(c, 0, 0, g.b * 1.15, '#ffe27a', 3); c.rotate(b.r + w); bild(c, b.k, g.b * b.s * (ja ? 1.1 : .9)); c.restore(); } c.restore(); });
  }
}

/* ---------- Seifenblasen: Drei gleiche platzen ---------- */
const FARBE = ['#ff8fb1', '#6fc8f2', '#ffd966', '#9be07c'];
/** Jede Farbe hat auch ein Zeichen, damit man nicht nur auf die Farbe achten muss. */
const blase = (c, f, r) => { dot(c, 0, 0, r, FARBE[f], Math.max(2, r * .1)); const q = r * .42; if (f === 0) dot(c, 0, 0, q * .8, PAPER); else if (f === 1) box(c, -q * .75, -q * .75, q * 1.5, q * 1.5, 2, PAPER, 0); else if (f === 2) poly(c, PAPER, 0, [0, -q], [q, q * .8], [-q, q * .8]); else { path(c, q * .5, PAPER, [-q * .8, 0], [q * .8, 0]); path(c, q * .5, PAPER, [0, -q * .8], [0, q * .8]); } oval(c, -r * .42, -r * .48, r * .2, r * .12, 'rgba(255,255,255,.9)'); };
export class Blasen extends Spiel {
  constructor(stufe, done) { super(stufe, done); this.cols = 9; const rows = [3, 4, 5][stufe]; this.sorten = stufe ? 4 : 3; this.b = new Map(); for (let y = 0; y < rows; y++) for (let x = 0; x < this.cols - y % 2; x++) { const l = this.b.get(`${x - 1},${y}`); this.b.set(`${x},${y}`, l !== undefined && Math.random() < .45 ? l : Math.floor(Math.random() * this.sorten)); } this.schuss = null; this.faellt = []; this.jetzt = this.ladung(); this.dann = this.ladung(); }
  ladung() { const da = [...new Set(this.b.values())]; return da[Math.floor(Math.random() * da.length)] ?? 0; }
  geo() { const f = this.feld(), d = Math.min(f.w / (this.cols + .2), f.h / 7.6, 74); return { f, d, x: f.cx - d * this.cols / 2, y: f.y, kx: f.cx, ky: f.y + f.h - d * .6, l: f.cx - d * this.cols / 2, r: f.cx + d * this.cols / 2 }; }
  pos(k) { const g = this.geo(), [x, y] = k.split(',').map(Number); return [g.x + (x + .5 + (y % 2) * .5) * g.d, g.y + (y * .87 + .5) * g.d]; }
  nachbarn(k) { const [x, y] = k.split(',').map(Number), o = y % 2 ? 1 : 0; return [[x - 1, y], [x + 1, y], [x - 1 + o, y - 1], [x + o, y - 1], [x - 1 + o, y + 1], [x + o, y + 1]].map(([a, b]) => `${a},${b}`); }
  /** Flugbahn bis zur ersten Berührung. Gibt den Platz zurück, an dem die Blase hängen bleibt, und den Weg dorthin. */
  bahn(X, Y) {
    const g = this.geo(), r = g.d / 2; let x = g.kx, y = g.ky, w = Math.atan2(Math.min(Y, g.ky - g.d * .35) - y, X - x), vx = Math.cos(w), vy = Math.sin(w); const weg = [[x, y]], da = [...this.b.keys()].map(k => this.pos(k));
    for (let i = 0; i < 900; i++) { x += vx * 4; y += vy * 4; if (x < g.l + r || x > g.r - r) { vx *= -1; x = clamp(x, g.l + r, g.r - r); } weg.push([x, y]); if (y < g.y + r || da.some(([a, b]) => Math.hypot(a - x, b - y) < g.d * .86)) break; }
    let best = null, bd = 1e9; for (let b = 0; b < 8; b++) for (let a = 0; a < this.cols - b % 2; a++) { const k = `${a},${b}`; if (this.b.has(k) || (b && !this.nachbarn(k).some(n => this.b.has(n)))) continue; const [p, q] = this.pos(k), d = Math.hypot(p - x, q - y); if (d < bd) { bd = d; best = k; } } return { k: best, weg };
  }
  gruppe(k, f) { const g = new Set([k]), todo = [k]; while (todo.length) for (const n of this.nachbarn(todo.pop())) if (!g.has(n) && this.b.get(n) === f) { g.add(n); todo.push(n); } return g; }
  move(X, Y) { if (this.ziele) this.ziele = [X, Y]; }
  down(X, Y) { if (!this.busy && X > this.feld().x - 10) this.ziele = [X, Y]; }
  up(X, Y) { if (!this.ziele) return; this.ziele = null; if (X >= 0 && !this.busy && Y < this.geo().ky + 10) this.schiess(X, Y); }
  async schiess(X, Y) {
    const { k, weg } = this.bahn(X, Y); if (!k) return; this.spielte = true; this.busy = true; const f = this.jetzt; this.jetzt = null; this.schuss = { f, weg, t: 0 }; sfx.hop(); await this.wait(Math.max(160, weg.length * 2.6)); this.schuss = null; this.b.set(k, f); const g = this.gruppe(k, f);
    if (g.size > 2) { let i = 0; for (const n of g) { const [x, y] = this.pos(n); this.b.delete(n); burst(x, y, 7, { cols: [FARBE[f], '#fff'], v: 170, life: .6 }); sfx.count(i++); } const fest = new Set([...this.b.keys()].filter(k => k.endsWith(',0'))), todo = [...fest]; while (todo.length) for (const n of this.nachbarn(todo.pop())) if (this.b.has(n) && !fest.has(n)) { fest.add(n); todo.push(n); } for (const n of [...this.b.keys()]) if (!fest.has(n)) { const [x, y] = this.pos(n); this.faellt.push({ f: this.b.get(n), x, y, v: 0 }); this.b.delete(n); } } else sfx.boing();
    // Niemand verliert: Wird es unten zu voll, platzt die unterste Reihe von selbst.
    for (const n of [...this.b.keys()]) if (Number(n.split(',')[1]) >= 6) { const [x, y] = this.pos(n); this.b.delete(n); burst(x, y, 6); }
    if (!this.b.size) return this.fertig(); const da = new Set(this.b.values()); this.jetzt = da.has(this.dann) ? this.dann : this.ladung(); this.dann = this.ladung(); this.busy = false; this.idle = 0;
  }
  update(dt) { if (this.schuss) this.schuss.t += dt; for (const p of this.faellt) { p.v += 1400 * dt; p.y += p.v * dt; } this.faellt = this.faellt.filter(p => p.y < G.H + 60); }
  hint() { if (this.jetzt === null) return null; const g = this.geo(); if (this.rat?.n === this.b.size && this.rat.j === this.jetzt) return this.rat.p; let best = null, m = 0; for (let i = 1; i < 30; i++) { const a = Math.PI * (1 + i / 30), p = { x: clamp(g.kx + Math.cos(a) * g.d * 4, g.f.x + 4, G.W - 20), y: Math.max(20, g.ky + Math.sin(a) * g.d * 4) }, { k } = this.bahn(p.x, p.y), n = k ? this.gruppe(k, this.jetzt).size : 0; if (n > m) { m = n; best = p; } } this.rat = { n: this.b.size, j: this.jetzt, p: best }; return best; }
  draw(c) {
    const g = this.geo(), r = g.d / 2; sky(c, '#8fd0f5', '#e6f6fb'); box(c, g.l - 6, -20, g.r - g.l + 12, G.H + 40, 0, 'rgba(255,255,255,.35)', 3, '#9fc9de'); const bl = (f, x, y, k = 1) => { c.save(); c.translate(x, y); blase(c, f, r * .94 * k); c.restore(); }; for (const [k, f] of this.b) bl(f, ...this.pos(k)); for (const p of this.faellt) bl(p.f, p.x, p.y);
    if (this.ziele && this.jetzt !== null) { const { weg } = this.bahn(...this.ziele); for (let i = 6; i < weg.length; i += 7) dot(c, ...weg[i], 3.5, INK); } oval(c, g.kx, g.ky + r * .8, r * 1.5, r * .4, '#c98f5e'); if (this.jetzt !== null) bl(this.jetzt, g.kx, g.ky); bl(this.dann, g.kx + g.d * 1.35, g.ky + r * .35, .62); if (this.schuss) { const w = this.schuss.weg; bl(this.schuss.f, ...w[Math.min(w.length - 1, Math.floor(this.schuss.t * 385))]); } this.paar(c);
  }
}
const SPIELE = { memory: Memory, paar: Paar, blasen: Blasen };

/* ---------- Rutsche auf der Eisinsel: rutschen, springen, Eis sammeln ---------- */
const LANG = 3600;
export class Rutsche extends Spiel {
  constructor(done) { super(0, done); this.x = 0; this.v = 150; this.h = 0; this.vh = 0; this.eis = Array.from({ length: 12 }, (_, i) => ({ x: 420 + i * 250 + Math.random() * 60, h: i % 2 ? 105 : 26, f: i % 4 })); this.n = []; }
  /** Höhe der Bahn an der Stelle x, nach unten positiv. */
  bahn(x) { return x * .34 + Math.sin(x / 210) * 46 + Math.sin(x / 90) * 10; }
  down() { if (this.h <= 0 && !this.won) { this.vh = 430; this.h = 1; this.spielte = true; sfx.hop(); } }
  hint() { return { x: G.W * .6, y: G.H * .5 }; }
  update(dt) { if (this.won) return; const s = (this.bahn(this.x + 8) - this.bahn(this.x - 8)) / 16; this.v = clamp(this.v + (s * 330 - 40) * dt, 190, 430); this.x += this.v * dt; if (this.h > 0) { this.h += this.vh * dt; this.vh -= 900 * dt; if (this.h <= 0) this.h = this.vh = 0; } for (const e of this.eis) if (!e.weg && Math.abs(e.x - this.x) < 34 && Math.abs(e.h - this.h - 26) < 62) { e.weg = true; this.n.push(e.f); sfx.count(this.n.length); } if (this.x > LANG) { this.x = LANG; this.h = 0; this.fertig(); } }
  draw(c) {
    const k = clamp(G.H / 430, .7, 1.7), cx = G.W * .34, y0 = this.bahn(this.x), X = x => cx + (x - this.x) * k, Y = y => G.H * .62 + (y - y0) * k; sky(c, '#8fcdf2', '#eaf7ff'); for (let i = 0; i < 5; i++) { const x = ((i * 310 - this.x * .25) % (G.W + 400) + G.W + 400) % (G.W + 400) - 200; poly(c, '#b9dcf0', 0, [x - 190, G.H], [x, G.H * .28], [x + 190, G.H]); poly(c, '#fff', 0, [x - 36, G.H * .28 + 52], [x, G.H * .28], [x + 36, G.H * .28 + 52]); }
    const pts = []; for (let x = -40; x <= G.W + 40; x += 14) pts.push([x, Y(this.bahn((x - cx) / k + this.x))]); poly(c, '#eef7fc', 0, [-60, G.H + 80], ...pts, [G.W + 60, G.H + 80]); path(c, 14 * k, '#8fd0ee', ...pts); path(c, 5 * k, '#d9f2fc', ...pts.map(([a, b]) => [a, b - 3 * k])); for (let i = 0; i < 14; i++) { const x = 180 + i * 270; if (Math.abs(X(x) - G.W / 2) < G.W) spr(c, 'snowpine', X(x), Y(this.bahn(x)) + 46 * k, .55 * k); }
    for (const e of this.eis) if (!e.weg) kugel(c, X(e.x), Y(this.bahn(e.x) - e.h) + Math.sin(G.T * 4 + e.x) * 3, 15 * k, e.f); laden(c, X(LANG + 120), Y(this.bahn(LANG + 120)) + 4, 1.5 * k); const s = Math.atan((this.bahn(this.x + 8) - this.bahn(this.x - 8)) / 16); c.save(); c.translate(cx, Y(y0 - this.h) - 4 * k); c.rotate(this.h > 0 ? s * .5 : s); oval(c, 0, 0, 44 * k, 9 * k, '#ff6b5e'); drawFox(c, look(G.P), 'joy', 0, -2 * k - this.hop(), .62 * k); c.restore();
    const r = Math.min(13, G.W / 40); box(c, G.W / 2 - 6 * r * 2.3 - 10, G.top + 10, 12 * r * 2.3 + 20, r * 2 + 16, r + 8, 'rgba(255,255,255,.7)', 3); for (let i = 0; i < 12; i++) { const x = G.W / 2 + (i - 5.5) * r * 2.3, y = G.top + 18 + r; if (this.n[i] !== undefined) kugel(c, x, y, r, this.n[i]); else dot(c, x, y, r * .35, '#9cc7dc'); }
  }
}
export const ORT_RUTSCHE = { art: c => { path(c, 20, INK, [-84, -112], [-30, -84], [10, -34], [84, -12]); path(c, 13, '#8fd0ee', [-84, -112], [-30, -84], [10, -34], [84, -12]); path(c, 6, INK, [-84, -106], [-84, 0]); path(c, 6, INK, [-30, -76], [-30, 0]); poly(c, '#e8435a', 3, [-84, -112], [-84, -146], [-54, -130]); }, zeichen: c => { oval(c, 0, -34, 26, 6, '#ff6b5e'); path(c, 4, '#8fd0ee', [-26, -56], [-8, -46]); path(c, 4, '#8fd0ee', [-32, -44], [-14, -40]); kugel(c, 12, -50, 10, 0); } };
