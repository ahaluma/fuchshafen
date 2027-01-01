// Aus Fuchsinseln: ein Beet aufziehen (Reihen mal Pflanzen) und Kirschen gerecht an Tiere verteilen.
import { PETS, drawFox, num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, lerp, look, size } from './core.js';
import { Fuchs, near } from './fuchs.js';
import { gardenArea, gardenOk, rounds, seedsLeft, sown } from './aufgaben-fuchs.js';
const TAU = Math.PI * 2;
/* ---------- Garten ---------- */
/** So groß soll ein Feld mindestens sein, damit ein Finger es gut trifft. */
const CELL = 30;
export class Garden extends Fuchs {
  constructor(done, q) {
    super('beet', done, q);
    this.a = this.task.fixed; this.b = 0; this.gesaet = this.task.live; this.bloom = -1; this.open = -9;
  }
  tick(dt) { super.tick(dt); if (G.wipe) this.open = G.T; }
  /** Nächster Tipp zur Lösung, für den Durchspieltest. */
  hint() { const { rows, cols } = this.task, L = this.layout(); for (let a = rows; a; a--) for (let b = cols; b; b--) if (gardenOk(this.task, a, b)) return { x: L.ox + (b - .5) * L.c, y: L.oy + (a - .5) * L.c }; }
  /** Platz für das Beet. */
  static room() {
    const { W, H } = G, s = size(), land = W > H, side = land ? 150 * s : 0, foot = land ? 24 : 150 * s, head = Math.max(Scene.prototype.btnR() * 2 + 26, 50 * s) + G.top;
    return { land, foot, head, w: W - side * 2 - 80 * s - 20, h: H - head - foot - G.bottom - 14 };
  }
  layout() {
    const { W, H } = G, { rows, cols } = this.task, s = size(), { land, foot, head, w, h } = Garden.room(), c = Math.min(w / cols, h / rows, 92);
    return { s, c, ox: (W - c * cols) / 2 + 24 * s, oy: head + (H - head - foot - G.bottom - 14 - c * rows) / 2, sx: land ? G.left + 76 * s : W * .24, sy: H - G.bottom - 20, fx: land ? W - G.right - 78 * s : W * .74 };
  }
  cell(x, y) { const L = this.layout(); return [clamp(Math.floor((y - L.oy) / L.c) + 1, 1, this.task.rows), clamp(Math.floor((x - L.ox) / L.c) + 1, 1, this.task.cols)]; }
  down(x, y) {
    // Ein ungeduldiger Tipp aus der Inselwelt soll nicht schon Samen legen, bevor das Kind den Sack gesehen hat.
    if (this.busy || G.T - this.open < .5) return; const L = this.layout(), { rows, cols } = this.task;
    if (x < L.ox - L.c * .6 || y < L.oy - L.c * .6 || x > L.ox + cols * L.c + L.c * .7 || y > L.oy + rows * L.c + L.c * .7) return;
    const h = this.handle(L), dot = Math.hypot(x - h.x, y - h.y) < 24 * L.s;
    // Solange die Samen einzeln ins Beet wandern, ändert ein Tipp auf gesäte Felder nichts. Kleiner wird das Beet nur mit dem Punkt.
    if (!dot && this.task.live) { const [i, j] = this.cell(x, y); if (this.has(i - 1, j - 1)) { sfx.leaf(); return; } }
    this.drag = { x, y, dot, far: false, a: this.a, b: this.b }; this.gesaet = this.task.live; this.mood = 'smile'; this.move(x, y);
  }
  /** Zahl der Felder im Beet. */
  get area() { return gardenArea(this.task, this.a, this.b); }
  /** Der weiße Punkt zum Vergrößern des Beets. Im Zählbeet liegt er auf dem nächsten freien Feld. */
  handle({ ox, oy, c }) { const { a, b } = this, { fixed, count, rows, cols } = this.task, k = this.area; if (count && k < rows * cols) return { x: ox + (k % cols + .5) * c, y: oy + (Math.floor(k / cols) + .5) * c }; return a * b ? { x: ox + b * c + 5, y: oy + a * c + 5 } : { x: ox + c / 2, y: oy + (fixed ? a * c : c) / 2 }; }
  /** Gehört das Feld zum Beet? Gezählt wird ab 0. */
  has(i, j) { return this.task.count ? i * this.task.cols + j < this.area : i < this.a && j < this.b; }
  move(x, y) {
    const d = this.drag; if (!d) return; const { c } = this.layout(), { rows, cols, count } = this.task; if (Math.hypot(x - d.x, y - d.y) > Math.max(14, c * .5)) d.far = true;
    // Ein Tipp auf den Punkt ist immer genau ein Schritt, egal welche Seite des Punktes der Finger trifft.
    // Beim Ziehen folgt die Ecke des Beets genau dem Weg des Fingers.
    let [a, b] = !d.dot || d.far && !(d.a * d.b) ? this.cell(x, y) : d.far ? [clamp(d.a + Math.round((y - d.y) / c), 1, rows), clamp(d.b + Math.round((x - d.x) / c), 1, cols)] : [Math.min(rows, d.a * d.b ? d.a + 1 : 1), Math.min(cols, d.b + 1)]; if (this.task.fixed) a = this.task.fixed;
    if (count) { const k = Math.min(rows * cols - 1, gardenArea(this.task, d.a, d.b)); [a, b] = d.dot && !d.far ? [Math.floor(k / cols) + 1, k % cols + 1] : this.cell(x, y); }
    if (a !== this.a || b !== this.b) { this.a = a; this.b = b; sfx.count(Math.min(Math.max(0, count ? (this.area - 1) % 10 : a + b - 2), 10)); }
  }
  async up() {
    const d = this.drag; if (!d) return; this.drag = null; this.gesaet = true; this.since = G.T;
    if (this.task.live && this.area < this.task.n) return; // Es sind noch Samen im Sack, das Kind macht einfach weiter.
    this.busy = true;
    if (!this.task.live) { sfx.leaf(); await this.wait(650); }
    if (this.judge({ a: this.a, b: this.b }).ok) { this.bloom = G.T; this.won = true; this.mood = 'joy'; const n = this.area; for (let i = 0; i < Math.min(n, 24); i++) { sfx.count(i % 11); await this.wait(60); } sfx.win(); const L = this.layout(); burst(L.ox + (this.task.count && this.a > 1 ? this.task.cols : this.b) * L.c / 2, L.oy - 6, 12, { key: 'bflyA', s: .7, v: 200, g: -260, life: 1.6 }); await this.wait(1500); return this.finish(); }
    this.miss(); sfx.no(); await this.wait(this.task.live ? 900 : 1300); if (this.task.live) { this.a = d.a; this.b = d.b; sfx.leaf(); } this.mood = 'smile'; this.busy = false;
  }
  help() { return super.help() && (!this.gesaet || !gardenOk(this.task, this.a, this.b)); }
  draw(ctx) {
    const { W, H, T } = G, L = this.layout(), { s, c, ox, oy } = L, { rows, cols, n, fixed, count, live } = this.task, { a, b, area } = this, wide = count && a > 1 ? cols : b;
    // Umriss des Beets. Ist im Zählbeet die letzte Reihe kürzer, hat er eine Stufe.
    const edge = () => { if (wide === b) { rr(ctx, ox - 7, oy - 7, b * c + 14, a * c + 14, 14); return; } const l = ox - 7, t = oy - 7, r = ox + cols * c + 7, m = oy + (a - 1) * c + 7, q = ox + b * c + 7, u = oy + a * c + 7; ctx.beginPath(); ctx.moveTo((l + r) / 2, t); for (const [x1, y1, x2, y2] of [[r, t, r, m], [r, m, q, m], [q, m, q, u], [q, u, l, u], [l, u, l, t], [l, t, r, t]]) ctx.arcTo(x1, y1, x2, y2, x1 === q && y1 === m ? 4 : 12); ctx.closePath(); };
    ctx.fillStyle = '#8fd07a'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#7cc068'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = (i * 197) % W, y = (i * 311) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 11, x + 8, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(110,70,40,.2)'; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { rr(ctx, ox + j * c + 2, oy + i * c + 2, c - 4, c - 4, c * .18); ctx.fill(); }
    if (area) { edge(); ctx.fillStyle = '#8a5a3b'; ctx.fill(); }
    const over = this.gesaet && area > n && !this.drag, less = this.gesaet && area < n;
    for (let i = 0; i < a; i++) for (let j = 0; j < wide; j++) {
      if (!this.has(i, j)) continue; const k = i * wide + j, x = ox + j * c, y = oy + i * c; rr(ctx, x + 3, y + 3, c - 6, c - 6, c * .17); ctx.fillStyle = this.gesaet && k >= n ? '#4a2c1a' : '#6e4329'; ctx.fill();
      if (this.gesaet && k >= n) { if (over) { const q = Math.sin(T * 5 + k) * .12; num(ctx, '○', x + c / 2, y + c / 2, c * (.5 + q), '#ffb3a8'); } continue; }
      const grow = this.bloom > 0 ? clamp((T - this.bloom) * 4 - (i + j) * .3, 0, 1) : 0;
      if (grow > 0) spr(ctx, 'fl' + (count ? 0 : i % 5), x + c / 2, y + c * .92, c / 46 * (grow + Math.sin(grow * Math.PI) * .3));
      else if (count && k === area - 1) num(ctx, area, x + c / 2, y + c / 2, c * .56, '#fffaf0'); // Die letzte Blume trägt die Zahl, bis zu der gezählt wurde.
      else if (this.gesaet && (live || sown(area, T - this.since) > k)) spr(ctx, 'seed', x + c / 2, y + c / 2, c / 40);
    }
    if (this.bloom < 0 && area) { edge(); ctx.setLineDash([12, 9]); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); }
    if (fixed) for (const y of [oy - 8, oy + rows * c + 8]) for (let x = ox; x <= ox + cols * c; x += 26) spr(ctx, 'rock', x, y + 8, .36);
    if (!live) { const f = clamp(c * .6, 24, 38), chip = (t, x, y) => { rr(ctx, x - f * .72, y - f * .62, f * 1.44, f * 1.24, f * .5); ctx.fillStyle = '#fffaf0'; ctx.fill(); num(ctx, t, x, y, f); }; if (b) chip(b, ox + b * c / 2, oy - f * .95); if (a) chip(a, Math.max(f * .8 + 4, ox - f * 1.1), oy + a * c / 2); }
    const { x: hx, y: hy } = this.handle(L); if (this.bloom < 0) { ctx.beginPath(); ctx.arc(hx, hy, 19 * s + Math.sin(T * 4) * 2, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#24405a'; ctx.stroke(); }
    // Jeder Samen im Beet fehlt im Sack: Zahl, Samen darüber und der Sack selbst werden kleiner.
    // Bei großen Beeten wird erst nach dem Loslassen gesät. Vorher bleibt die Zahl stehen, sonst verriete sie die Lösung.
    const left = seedsLeft(n, this.gesaet ? live ? area : sown(area, T - this.since) : 0), jump = less && !this.drag && this.busy ? Math.abs(Math.sin(T * 9)) * 12 : 0;
    spr(ctx, 'sack', L.sx, L.sy - jump, 1.15 * s, { sy: .74 + .26 * left / n }); num(ctx, left, L.sx, L.sy - jump - (27 + 9 * left / n) * s, 42 * s);
    if (n <= 20) for (let i = 0; i < left; i++) spr(ctx, 'seed', L.sx + ((i % 5) - 2) * 21 * s, L.sy - jump - (104 + Math.floor(i / 5) * 22) * s, .85 * s);
    drawFox(ctx, look(G.P), this.mood, L.fx, L.sy - (this.bloom > 0 ? Math.abs(Math.sin(T * 7)) * 18 : 0), .85 * s, { flip: -1, sy: 1 + Math.sin(T * 3) * .015 });
    if (this.bloom > 0) { const k = clamp((T - this.bloom - .3) * 3, 0, 1), f = 62 * s * (k + Math.sin(k * Math.PI) * .25), y = Math.min(oy + a * c + 52 * s, H - G.bottom - 44 * s); if (k) { rr(ctx, ox + wide * c / 2 - f * 1.05, y - f * .64, f * 2.1, f * 1.28, f * .5); ctx.fillStyle = '#fffaf0'; ctx.fill(); num(ctx, n, ox + wide * c / 2, y, f); } }
    if (this.help()) { let best; for (let i = 1; i <= rows; i++) for (let j = 1; j <= cols; j++) if (gardenOk(this.task, i, j) && (!best || Math.abs(i - j) < Math.abs(best[0] - best[1]))) best = [i, j]; const show = this.reveals() ? best : count ? (k => [Math.floor(k / cols) + 1, k % cols + 1])(Math.min(area + 1, rows * cols - 1)) : [Math.min(rows, a + 1), Math.min(cols, b + 1)]; this.guide(ctx, { x: hx, y: hy }, { x: ox + show[1] * c - c * .4, y: oy + show[0] * c - c * .4 }); }
    else if (!this.won) spr(ctx, 'fly', L.fx - 60 * s, L.sy - (120 + Math.sin(T * 2.3) * 10) * s, .75 * s);
  }
}

/* ---------- Tiere ---------- */
export class Animals extends Fuchs {
  constructor(done, q) {
    super('teilen', done, q); const t = this.task, o = Math.floor(Math.random() * PETS.length);
    this.pets = Array.from({ length: t.k }, (_, i) => ({ kind: PETS[(o + i) % PETS.length], got: 0, mood: 'smile', hop: 0 }));
    this.left = t.n; this.turns = 0; this.fruit = t.portion ? [] : Array.from({ length: t.n }, (_, i) => ({ x: G.W / 2, y: G.H, at: null, i }));
  }
  layout() {
    const { W, H } = G, { k } = this.task, s = size(), land = W > H, per = land ? (k <= 5 ? k : Math.ceil(k / 2)) : k <= 3 ? k : k <= 4 ? 2 : 3, rows = Math.ceil(k / per);
    const foot = (this.task.portion ? (land ? 134 : 236) : 150) * s, head = G.top + this.btnR() * 2 + 18, cw = Math.min((W - 24) / per, 230 * s), ch = (H - head - foot - G.bottom) / rows, ps = Math.min(cw / 150, ch / 205, 1.35);
    const seat = i => { const r = Math.floor(i / per), inRow = r === rows - 1 ? k - per * (rows - 1) : per; return { x: W / 2 + (i % per - (inRow - 1) / 2) * cw, y: head + r * ch + ch * .5 + 58 * ps }; };
    const by = H - G.bottom - 14; return { s, land, ps, seat, foot, bx: this.task.portion ? (land ? G.left + 86 * s : W * .3) : W / 2, by: this.task.portion && !land ? by - 112 * s : by };
  }
  spot(f, L) {
    if (f.at === null) { const m = this.fruit.filter(q => q.at === null).indexOf(f); return { x: L.bx + ((m % 6) - 2.5) * 19 * L.s, y: L.by - (62 + Math.floor(m / 6) * 19) * L.s }; }
    const p = L.seat(f.at), m = this.fruit.filter(q => q.at === f.at).indexOf(f), c = this.pets[f.at].got; const per = Math.min(4, c); return { x: p.x + (m % 4 - (per - 1) / 2) * 30 * L.ps, y: p.y + (18 - Math.floor(m / 4) * 22) * L.ps };
  }
  update(dt) { const L = this.layout(); for (const f of this.fruit) if (f !== this.drag?.f) { const t = this.spot(f, L); near(f, t.x, t.y, dt, 11); } for (const p of this.pets) p.hop = Math.max(0, p.hop - dt); }
  cards() { const L = this.layout(), c = this.task.choices, w = clamp((L.land ? G.W - 300 * L.s : G.W - 32) / c.length - 10, 60, 120 * L.s), h = 84 * L.s, x0 = L.land ? G.W - G.right - 16 - c.length * (w + 10) : (G.W - c.length * (w + 10) + 10) / 2; return c.map((v, i) => ({ v, x: x0 + i * (w + 10), y: G.H - G.bottom - h - 12, w, h })); }
  /** Wer sehr viele kleine Runden verteilt, übt noch und steigt dafür nicht auf. */
  get helped() { return super.helped || this.task.portion && this.turns > rounds(this.task.q) + 3; }
  petAt(x, y) { const L = this.layout(); let best = null, d = 120 * L.ps; this.pets.forEach((p, i) => { const q = L.seat(i), e = Math.hypot(x - q.x, y - q.y + 30 * L.ps); if (e < d) { d = e; best = i; } }); return best; }
  down(x, y) {
    if (this.busy) return; const L = this.layout();
    if (this.task.portion) { const c = this.cards().find(c => x > c.x - 4 && x < c.x + c.w + 4 && y > c.y - 6 && y < c.y + c.h + 10); if (c) this.serve(c.v); return; }
    const own = this.fruit.find(f => f.at !== null && Math.hypot(x - f.x, y - f.y) < 24 * L.ps);
    if (own) { this.drag = { f: own, x, y, from: own.at }; own.at = null; this.count(); sfx.pick(); this.calm(); return; }
    if (Math.abs(x - L.bx) < 80 * L.s && y > L.by - 130 * L.s) { const f = this.fruit.filter(f => f.at === null).at(-1); if (f) { this.drag = { f, x, y, from: null }; sfx.pick(); } return; }
    const i = this.petAt(x, y); if (i !== null) this.give(this.fruit.filter(f => f.at === null).at(-1), i);
  }
  move(x, y) { const d = this.drag; if (d) { d.moved ||= Math.hypot(x - d.x, y - d.y) > 10; d.f.x = x; d.f.y = y; } }
  up(x, y) { const d = this.drag; this.drag = null; if (!d) return; if (d.moved) { const i = this.petAt(x, y); if (i !== null) this.give(d.f, i); } }
  calm() { this.pets.forEach(p => p.mood = 'smile'); this.mood = 'smile'; }
  /** Nächster Tipp zur Lösung, für den Durchspieltest. */
  hint() { const t = this.task; if (t.portion) { const v = t.choices.findLast(v => v * t.k <= this.left), c = this.cards().find(c => c.v === v); return c && { x: c.x + c.w / 2, y: c.y + c.h / 2 }; } if (!this.left) { const hi = this.pets.reduce((m, p, i) => p.got > this.pets[m].got ? i : m, 0), f = this.fruit.find(f => f.at === hi); return { x: f.x, y: f.y }; } const q = this.layout().seat(this.pets.reduce((m, p, i) => p.got < this.pets[m].got ? i : m, 0)); return { x: q.x, y: q.y - 60 * this.layout().ps }; }
  count() { this.pets.forEach((p, i) => p.got = this.fruit.filter(f => f.at === i).length); this.left = this.fruit.filter(f => f.at === null).length; }
  async give(f, i) {
    if (!f) { this.pets[i].hop = .3; sfx.pet(); return; }
    f.at = i; this.count(); this.calm(); this.pets[i].hop = .3; sfx.count(this.pets[i].got); if (this.left) return;
    this.busy = true; await this.wait(550); const most = Math.max(...this.pets.map(p => p.got));
    if (this.judge(this.pets.map(p => p.got)).ok) return this.win();
    this.pets.forEach(p => p.mood = p.got < most ? 'sad' : 'smile'); this.miss(); sfx.no(); await this.wait(500); this.busy = false;
  }
  /** Eine Runde: Jedes Tier bekommt eine Handvoll mit `v` Kirschen, bis der Korb leer ist oder der Rest nicht mehr für alle reicht. */
  async serve(v) {
    const before = this.pets.map(p => p.got), had = this.left; this.busy = true; this.calm(); this.pick = v;
    for (const [i, p] of this.pets.entries()) {
      const q = Math.min(v, this.left); this.left -= q; if (q) { this.toss = { i, t: G.T }; await this.wait(110); }
      p.got += q; p.hop = .3; if (q < v) { p.mood = 'sad'; sfx.no(); } else sfx.count(i + 1); await this.wait(70);
    }
    this.toss = null; this.pick = null; await this.wait(250);
    // Reicht die Handvoll nicht für alle, kommt diese Runde zurück in den Korb.
    if (v * this.task.k > had) { this.miss(); await this.wait(1200); this.calm(); this.pets.forEach((p, i) => p.got = before[i]); this.left = had; sfx.leaf(); this.busy = false; return; }
    this.turns++; if (this.left >= this.task.k) { this.busy = false; return; }
    if (this.left) { this.bird = true; sfx.pet(); await this.wait(900); } return this.win();
  }
  async win() { this.busy = true; this.mood = 'joy'; this.pets.forEach(p => p.mood = 'joy'); this.party = true; sfx.win(); burst(G.W / 2, G.H * .4, 16, { key: 'heart', s: .7, v: 320, g: 60, life: 1.5 }); await this.wait(900); this.finish(); }
  draw(ctx) {
    const { W, H, T } = G, L = this.layout(), { s, ps } = L, t = this.task;
    ctx.fillStyle = this.ground?.[0] || '#f6dfa8'; ctx.fillRect(0, 0, W, H); const hy = G.top + this.btnR() * 2 + 14; ctx.fillStyle = '#45bccb'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, hy - 12); for (let x = W; x >= 0; x -= 12) ctx.lineTo(x, hy - 8 + Math.sin(x * .012 + T * .8) * 9); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = 0; x <= W; x += 12) ctx.lineTo(x, hy - 6 + Math.sin(x * .012 + T * .8) * 9); ctx.stroke();
    ctx.fillStyle = this.ground?.[1] || '#ecd095'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 223) % W, hy + 20 + (i * 149) % (H - hy), 3, 0, TAU); ctx.fill(); }
    this.pets.forEach((p, i) => {
      const q = L.seat(i), hop = p.hop > 0 ? Math.sin(p.hop / .3 * Math.PI) * 18 : this.party ? Math.abs(Math.sin(T * 7 + i)) * 20 : 0;
      spr(ctx, `${p.kind}-${p.mood}`, q.x, q.y - 14 * ps - hop, ps, { rot: p.mood === 'sad' ? Math.sin(T * 8) * .04 : 0, sy: 1 + Math.sin(T * 3 + i) * .015 });
      ctx.beginPath(); ctx.ellipse(q.x, q.y + 22 * ps, 68 * ps, 26 * ps, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = p.mood === 'sad' ? '#e8435a' : '#24405a'; ctx.stroke();
      if (t.portion && p.got) { const m = Math.min(p.got, 10); if (p.got <= 10) for (let c = 0; c < m; c++) spr(ctx, 'cherry', q.x + (c % 5 - (Math.min(m, 5) - 1) / 2) * 22 * ps, q.y + (m > 5 ? 12 : 20) * ps + Math.floor(c / 5) * 17 * ps, .62 * ps); else { spr(ctx, 'cherry', q.x - 34 * ps, q.y + 22 * ps, ps); num(ctx, p.got, q.x + 14 * ps, q.y + 22 * ps, 34 * ps); } }
    });
    spr(ctx, 'basket', L.bx, L.by, 1.15 * s);
    if (t.portion) { for (let i = 0; i < Math.min(this.left, 12); i++) spr(ctx, 'cherry', L.bx + (i % 6 - 2.5) * 19 * s, L.by - (66 + Math.floor(i / 6) * 17) * s, .8 * s); if (this.toss) { const q = L.seat(this.toss.i), k = clamp((T - this.toss.t) / .11, 0, 1); spr(ctx, 'cherry', lerp(L.bx, q.x, k), lerp(L.by - 80 * s, q.y, k) - Math.sin(k * Math.PI) * 40 * s, 1.1 * s); } }
    for (const f of this.fruit) if (f.at === null && f !== this.drag?.f) spr(ctx, 'cherry', f.x, f.y, .95 * s);
    if (this.level > 0 || t.portion) { const f = 34 * s; rr(ctx, L.bx - f, L.by - 46 * s, f * 2, f * 1.25, f * .5); ctx.fillStyle = '#fffaf0'; ctx.fill(); num(ctx, this.left, L.bx, L.by - 25 * s, f); }
    for (const f of this.fruit) if (f.at !== null) spr(ctx, 'cherry', f.x, f.y, .95 * ps); if (this.drag) spr(ctx, 'cherry', this.drag.f.x, this.drag.f.y, 1.3 * s);
    if (t.portion) for (const c of this.cards()) { const on = this.pick === c.v; rr(ctx, c.x, c.y + (on ? 4 : 0), c.w, c.h, 18); ctx.fillStyle = on ? '#ffe27a' : '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#24405a'; ctx.stroke(); num(ctx, c.v, c.x + c.w / 2 - 14 * s, c.y + c.h / 2, 40 * s); spr(ctx, 'cherry', c.x + c.w / 2 + (c.v > 9 ? 30 : 22) * s, c.y + c.h / 2 + 6, .8 * s); }
    const fx = t.portion ? (L.land ? L.bx + 120 * s : W * .72) : Math.max(60 * s, L.bx - 160 * s); drawFox(ctx, look(G.P), this.mood, fx, L.by, .72 * s, { sy: 1 + Math.sin(T * 3) * .015 });
    if (t.rest) spr(ctx, 'bird', L.bx + 78 * s, L.by - (this.bird ? Math.abs(Math.sin(T * 9)) * 16 : 0) * s, .8 * s, { flip: -1 });
    if (this.help()) {
      if (t.portion) { const v = this.demo(t.choices, t.choices.findLast(v => v * t.k <= this.left)), c = this.cards().find(c => c.v === v); if (c) this.guide(ctx, { x: c.x + c.w / 2, y: c.y + c.h * .6 }, { x: c.x + c.w / 2, y: c.y + c.h * .6 }); }
      else if (this.left) { const low = this.demo(this.pets.map((_, i) => i), this.pets.reduce((m, p, i) => p.got < this.pets[m].got ? i : m, 0)), q = L.seat(low); this.guide(ctx, { x: L.bx, y: L.by - 70 * s, ghost: (x, y) => spr(ctx, 'cherry', x, y - 10, s) }, { x: q.x, y: q.y }); }
      else { const hi = this.pets.reduce((m, p, i) => p.got > this.pets[m].got ? i : m, 0), lo = this.pets.reduce((m, p, i) => p.got < this.pets[m].got ? i : m, 0), f = this.fruit.find(f => f.at === hi), q = L.seat(lo); this.guide(ctx, { x: f.x, y: f.y, ghost: (x, y) => spr(ctx, 'cherry', x, y, ps) }, { x: q.x, y: q.y + 18 * ps }); }
    } else if (!this.won) spr(ctx, 'fly', fx + 56 * s, L.by - (112 + Math.sin(T * 2.3) * 10) * s, .7 * s);
  }
}
/** So viele Felder in guter Größe passen auf den Bildschirm. */
export const platz = () => { const { w, h } = Garden.room(); return { rows: Math.floor(h / CELL), cols: Math.floor(w / CELL) }; };
