// Kistenlager: laden, zusammenstellen, herausgeben. Zehn lose Kisten rasten zu einer Palette ein.
import { drawFox, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { CRATE, G, INK, PALLET, PAL_H, PAPER, Puzzle, box, bubble, burst, clamp, crate, ease, lerp, look, okBtn, oval, pallet, path, sky, text, waves } from './core.js';
import { bundle, cargo, split } from './logic.js';
import { crane, ship } from './things.js';
const PW = 92, CW = 23, DECK = 262, GROUND = 252, FLY = .42, QP = 61;
export class Cargo extends Puzzle {
  constructor(done, task) {
    super('cargo', done); const t = this.q = this.task(cargo, task); const [z, e] = split(t.kind === 'fill' ? t.start : t.a);
    this.deck = { z, e }; this.quay = t.kind === 'join' ? { z: split(t.b)[0], e: split(t.b)[1] } : { z: 0, e: 0 }; this.sign = { z: 0, e: 0 }; this.fly = []; this.hook = null; this.tilt = 0; this.sink = z * 10 + e; this.flash = 0;
  }
  /** Im Querformat rückt die Kamera so nah heran, wie Kai und Schiff es erlauben. */
  geo() { const h = G.H - this.trayH, tall = G.phone || G.W < h * 1.3, w = tall ? 182 : 205, u = Math.min(h / (G.phone ? 312 : 360), G.W / (tall ? 564 : 690)), W = G.W / u, x = W - w - 24; return { u, W, h: h / u, x, w, left: x - w + 14, cx: x - w - 26, oy: G.phone ? Math.min(0, h / u - 360) + Math.max(0, h / u - 360) * .6 : Math.max(0, h / u - 360) * .6 }; }
  /** Plätze auf dem Deck. Paletten stehen zu dritt nebeneinander, lose Kisten in Fünferreihen wie im Zehnerfeld. */
  deckAt(k, i) { const g = this.geo(), y = DECK + g.oy; return k === 'z' ? [g.left + (i % 3) * (PW + 3), y - Math.floor(i / 3) * PW * PAL_H] : [g.left + (i >= 10 ? 0 : 3 * (PW + 3)) + (i >= 10 ? -1 : 0) * 0 + (i % 10 >= 5 ? CW : 0), y - (i % 5) * CW - (i >= 10 ? Math.ceil(this.deck.z / 3) * PW * PAL_H : 0)]; }
  quayAt(k, i) { const g = this.geo(), y = GROUND + g.oy; return k === 'z' ? [12 + (i % 2) * (QP + 4), y + 76 + Math.floor(i / 2) * 28] : [12 + (i % 5) * 21, y + 24 + Math.floor(i / 5) * 21]; }
  total(d = this.deck) { return d.z * 10 + d.e; }
  /** Querformat: oben die Zahl, darunter große Tasten in derselben Farbe, unten der Haken. */
  sideTools() {
    const t = this.q, p = this.panel(), x = i => p.x + p.w * (i ? .75 : .25), w = p.w / 2 - 5, Y = f => p.y + p.h * f, r = Math.min(p.h * .13, 42), out = [okBtn(p.cx, p.y + p.h - r, r, () => this.check())], key = (id, X, W, y, h, act, draw) => out.push({ id, x: X, y, w: W, h, act, draw: c => { box(c, -W / 2, -h / 2, W, h, 16, '#fff', 3); draw(c, W, h); } });
    if (t.kind === 'fill') { const h = p.h * .36, y = Y(.46); if (t.pallets) key('z', x(0), w, y, h, () => this.add('z'), (c, W) => pallet(c, -W * .42, W * .2, W * .84)); key('e', t.pallets ? x(1) : p.cx, t.pallets ? w : p.w, y, h, () => this.add('e'), (c, W, H) => { const b = Math.min(W, H) * .5; crate(c, -b / 2, b / 2, b); }); }
    if (t.kind === 'join') for (const [i, k] of [[0, 'z'], [1, 'e']]) for (const d of [1, -1]) key(k + d, x(i), w, Y(d > 0 ? .22 : .6), p.h * .17, () => { this.sign[k] = (this.sign[k] + d + 10) % 10; }, c => path(c, 8, INK, [-15, d * 6], [0, -d * 7], [15, d * 6]));
    if (t.kind === 'give') key('open', p.cx, p.w, Y(.46), p.h * .34, () => this.open(), (c, W) => { const b = W * .36; pallet(c, -W * .45, b * .25, b); path(c, 5, INK, [-8, 0], [12, 0]); path(c, 5, INK, [5, -7], [12, 0], [5, 7]); for (let j = 0; j < 4; j++) crate(c, W * .17 + (j % 2) * b * .36, b * .34 - (j > 1 ? b * .36 : 0), b * .32); });
    return out;
  }
  tools() {
    if (G.phone) return this.sideTools(); const t = this.q, H = this.trayH - G.bottom, y = G.H - this.trayH + H / 2 - 2, W = G.W - 32, cell = Math.min(W / 5.2, 118), h = H - 34, x0 = G.W / 2 - Math.min(W, cell * 5.2) / 2, at = i => x0 + cell * (i + .5), r = Math.min(h * .44, cell * .44), out = [okBtn(x0 + cell * 4.7, y, r, () => this.check())];
    if (t.kind === 'fill') { const b = Math.min(h * .84, cell * .9); if (t.pallets) out.push({ id: 'z', x: at(0), y, w: cell * .94, h, act: () => this.add('z'), draw: c => { box(c, -cell * .47, -h / 2, cell * .94, h, 16, '#fff', 3); pallet(c, -b * .45, b * .2, b * .9); } }); out.push({ id: 'e', x: at(t.pallets ? 1 : .5), y, w: cell * .94, h, act: () => this.add('e'), draw: c => { box(c, -cell * .47, -h / 2, cell * .94, h, 16, '#fff', 3); crate(c, -b * .22, b * .22, b * .44); } }); }
    if (t.kind === 'join') for (const [i, k] of [[2.2, 'z'], [3, 'e']]) for (const d of [1, -1]) out.push({ id: k + d, x: at(i), y: y - d * h * .36, w: cell * .8, h: h * .3, act: () => { const n = this.sign[k] + d; this.sign[k] = (n + 10) % 10; }, draw: c => path(c, 8, INK, [-15, d * 6], [0, -d * 7], [15, d * 6]) });
    if (t.kind === 'give') out.push({ id: 'open', x: at(.25), y, w: cell * 1.3, h, act: () => this.open(), draw: c => { const b = Math.min(h * .5, cell * .5); box(c, -cell * .65, -h / 2, cell * 1.3, h, 16, '#fff', 3); pallet(c, -cell * .58, b * .28, b); path(c, 5, INK, [-2, 0], [12, 0], [6, -6]); path(c, 5, INK, [12, 0], [6, 6]); for (let j = 0; j < 4; j++) crate(c, cell * .2 + (j % 2) * b * .36, b * .34 - (j > 1 ? b * .36 : 0), b * .32); } });
    return out;
  }
  /** Ein Stück fliegt am Kran. Gezählt wird sofort, zu sehen ist es beim Ankommen. */
  send(k, from, to, then) { this.fly.push({ k, from, to, t: 0, then }); }
  add(k) {
    if (this.total() + (k === 'z' ? 10 : 1) > 99) { sfx.no(); return; }
    const g = this.geo(); if (this.deck.e + (k === 'e') >= 10 && this.fly.length) return; // erst einrasten lassen
    this.deck[k]++; sfx.pick(); this.send(k, [g.cx - 40, GROUND + g.oy], this.deckAt(k, this.deck[k] - 1), () => this.land());
  }
  land() { sfx.rod(.5); if (this.deck.e >= 10) { bundle(this.deck); const g = this.geo(), [x, y] = this.deckAt('z', this.deck.z - 1); sfx.win(); this.flash = 1; burst((x + 45) * g.u, (y - 20) * g.u, 16); } }
  open() { if (!this.deck.z || this.deck.e > 9 || this.fly.length) { sfx.no(); return; } this.deck.z--; this.deck.e += 10; sfx.boing(); const g = this.geo(), [x, y] = this.deckAt('z', this.deck.z); burst((x + 45) * g.u, (y - 20) * g.u, 12, { cols: ['#a0744b', PALLET] }); }
  down(X, Y) {
    if (this.busy || this.q.kind === 'join' || this.fly.length) return; const g = this.geo(), x = X / g.u, y = Y / g.u, give = this.q.kind === 'give', s = Math.max(4, 14 / g.u), hit = (at, n, w, h) => { for (let i = n - 1; i >= 0; i--) { const [a, b] = at(i); if (x > a - s && x < a + w + s && y < b + s && y > b - h - s) return true; } return false; };
    for (const [k, w, h] of [['e', CW, CW], ['z', PW, PW * PAL_H]]) if (hit(i => this.deckAt(k, i), this.deck[k], w, h)) { if (!give && k === 'z' && !this.q.pallets) return sfx.no(); const a = this.deckAt(k, this.deck[k] - 1); this.deck[k]--; sfx.pick(); if (give) { this.quay[k]++; this.send(k, a, this.quayAt(k, this.quay[k] - 1), () => sfx.rod(.4)); } return; }
    if (give) for (const [k, w, h] of [['e', 21, 23], ['z', QP, QP * PAL_H]]) if (hit(i => this.quayAt(k, i), this.quay[k], w, h)) { const a = this.quayAt(k, this.quay[k] - 1); this.quay[k]--; this.deck[k]++; sfx.pick(); this.send(k, a, this.deckAt(k, this.deck[k] - 1), () => sfx.rod(.5)); return; }
  }
  async check() {
    if (this.busy || this.fly.length) return; const t = this.q; this.busy = true;
    if (t.kind === 'join' && this.total(this.quay)) { // Der Kran hebt erst, wenn das Kind vorhergesagt hat
      for (const k of ['z', 'e']) while (this.quay[k]) { const a = this.quayAt(k, this.quay[k] - 1); this.quay[k]--; this.deck[k]++; sfx.pick(); this.send(k, a, this.deckAt(k, this.deck[k] - 1), () => this.land()); await this.wait(k === 'z' ? 480 : 300); while (this.fly.length) await this.wait(60); }
      await this.wait(500);
    }
    const { ok, diff } = this.judge(t.kind === 'join' ? this.sign : t.kind === 'give' ? this.quay : this.deck);
    if (!ok) { this.miss(); this.tilt = .05 * Math.sign(diff); await this.wait(1100); this.tilt = 0; this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.won = G.T; this.mood = 'joy'; this.solvedNow(); sfx.win(); burst(G.W / 2, G.H * .3, 30, { v: 380 });
    const [z, e] = split(t.goal); this.card = t.kind === 'join' ? `${t.a} + ${t.b} = ${t.goal}` : t.kind === 'give' ? `${t.a} − ${t.b} = ${t.goal}` : e ? `${z * 10} + ${e} = ${t.goal}` : `${t.goal}`;
    await this.wait(2700); this.done('cargo');
  }
  update(dt) {
    for (const f of this.fly) f.t += dt / FLY; const landed = this.fly.filter(f => f.t >= 1); this.fly = this.fly.filter(f => f.t < 1); landed.forEach(f => f.then?.());
    this.sink = lerp(this.sink, this.total(), 1 - Math.exp(-dt * 6)); this.flash = Math.max(0, this.flash - dt * 1.6); this.lean = lerp(this.lean || 0, this.tilt + Math.sin(G.T * 1.3) * .004, 1 - Math.exp(-dt * 9));
  }
  hint(solve) {
    const b = id => { const q = this.tools().find(q => q.id === id); return q && { x: q.x, y: q.y }; }, t = this.q, g = this.geo();
    if (t.kind === 'fill') { const d = t.goal - this.total(); if (!solve) return b(t.pallets && Math.floor(G.T / 3) % 2 ? 'z' : 'e'); return d === 0 ? b('ok') : d > 0 ? b(d >= 10 && t.pallets ? 'z' : 'e') : (([x, y]) => ({ x: (x + 10) * g.u, y: (y - 12) * g.u }))(this.deckAt(this.deck.e ? 'e' : 'z', this.deck.e ? this.deck.e - 1 : this.deck.z - 1)); }
    if (t.kind === 'join') { const [z, e] = split(t.goal); return !solve ? b(Math.floor(G.T / 3) % 2 ? 'z1' : 'e1') : this.sign.e !== e ? b(this.sign.e < e ? 'e1' : 'e-1') : this.sign.z !== z ? b(this.sign.z < z ? 'z1' : 'z-1') : b('ok'); }
    const [z, e] = split(t.b), at = k => { const [x, y] = this.deckAt(k, this.deck[k] - 1); return { x: (x + (k === 'z' ? 45 : 10)) * g.u, y: (y - 12) * g.u }; };
    if (!solve) return this.deck.e ? at('e') : b('open'); const qt = this.total(this.quay); if (qt === t.b) return b('ok'); if (this.quay.e < e) return this.deck.e >= e - this.quay.e ? at('e') : b('open'); if (this.quay.z < z && this.deck.z) return at('z'); const k = this.quay.e > e ? 'e' : 'z', [x, y] = this.quayAt(k, Math.max(0, this.quay[k] - 1)); return { x: (x + 10) * g.u, y: (y - 10) * g.u };
  }
  draw(c) {
    const g = this.geo(), t = this.q, { u, oy } = g, sea = (GROUND + oy) * u, away = this.won ? Math.max(0, G.T - this.won - 1.5) ** 2 * 330 : 0;
    sky(c, '#6fc8f2', '#d8f0ea', sea); spr(c, 'cloud', (G.T * 9 + G.W * .3) % (G.W + 240) - 120, sea * .3, u); oval(c, G.W * .8, sea, 220 * u, 60 * u, '#9bd8c4'); c.fillStyle = '#3fb4c9'; c.fillRect(0, sea, G.W, G.H - sea); waves(c, sea + 20, G.H - this.trayH);
    c.save(); c.scale(u, u); const gy = GROUND + oy, edge = g.cx + 30;
    c.fillStyle = '#d9b98a'; c.fillRect(-10, gy, edge + 10, 110); c.fillStyle = '#b98d5c'; c.fillRect(-10, gy + 108, edge + 10, 400); path(c, 4, INK, [-10, gy], [edge, gy], [edge, gy + 400]);
    // Schiff mit Ladung
    const moving = k => this.fly.filter(f => f.k === k && f.then && this.isDeck(f)).length; c.save(); c.translate(g.x + away, DECK + oy + Math.sin(G.T * 1.4) * 2 + this.sink * .1); c.rotate(this.lean || 0); c.translate(-g.x, -DECK - oy);
    ship(c, g.x, DECK + oy, g.w, { cabin: false, tag: t.kind === 'fill' ? null : t.kind === 'join' ? (this.won ? t.goal : this.total(this.quay) ? t.a : '?') : this.won ? t.goal : t.a });
    for (let i = 0; i < this.deck.z - moving('z'); i++) { const [x, y] = this.deckAt('z', i); pallet(c, x, y, PW); if (this.flash && i === this.deck.z - 1) { c.globalAlpha = this.flash * .7; rr(c, x, y - PW * PAL_H, PW, PW * PAL_H, 6); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; } }
    for (let i = 0; i < this.deck.e - moving('e'); i++) crate(c, ...this.deckAt('e', i), CW);
    c.restore();
    // Ware am Kai
    const mq = k => this.fly.filter(f => f.k === k && !this.isDeck(f)).length; for (let i = 0; i < this.quay.z - mq('z'); i++) pallet(c, ...this.quayAt('z', i), QP); for (let i = 0; i < this.quay.e - mq('e'); i++) crate(c, ...this.quayAt('e', i), 20);
    const f = this.fly.at(-1), pos = f => { const q = ease(f.t); return [lerp(f.from[0], f.to[0], q), lerp(f.from[1], f.to[1], q) - Math.sin(q * Math.PI) * 90]; }, hp = f ? pos(f) : [g.x + away * 0, DECK + oy - 130];
    crane(c, g.cx, gy, Math.min(216, gy - 60), g.W - 18, clamp(hp[0] + 20, g.cx - 50, g.W - 24), f ? hp[1] - 42 : DECK + oy - 168);
    for (const f of this.fly) f.k === 'z' ? pallet(c, ...pos(f), PW) : crate(c, ...pos(f), CW);
    const hop = this.won ? Math.abs(Math.sin(G.T * 8)) * 16 : 0; drawFox(c, look(G.P), this.won ? 'joy' : this.mood === 'sad' ? 'oh' : 'smile', 118, gy + 8 - hop, .62); spr(c, 'penguin-' + this.mood, 44, gy + 8 - hop, .6);
    const say = t.kind === 'fill' ? `${t.goal}` : t.kind === 'join' ? `+ ${t.b}` : `− ${t.b}`; const sw = say.length * 21 + 36, free = (this.btnR() * 2 + 20) / u, sx = gy - 140 < (this.btnR() * 2 + 14 + G.top) / u ? free + sw / 2 : Math.max(52, sw / 2 + 8); bubble(c, sx, gy - 72, sw, 54); text(c, say, sx, gy - 113, 38);
    c.restore();
    this.tray(c); if (G.phone) {
      if (this.card) return this.say(c, this.card); const p = this.panel(), d = t.kind === 'join' ? this.sign : t.kind === 'give' ? this.quay : this.deck, h = p.h * (t.kind === 'join' ? .17 : .2), y = p.y + p.h * (t.kind === 'join' ? .41 : .12);
      if (t.kind === 'join') { const q = `${t.a} + ${t.b} =`; text(c, q, p.cx, p.y + p.h * .055, Math.min(p.h * .1, p.w / q.length * 1.75)); } [['z', PALLET, .25], ['e', CRATE, .75]].forEach(([k, col, f]) => { const w = p.w / 2 - 5; box(c, p.x + p.w * f - w / 2, y - h / 2, w, h, 14, col); text(c, d[k], p.x + p.w * f, y, h * .76); }); return;
    }
    const H = this.trayH - G.bottom, cell = Math.min((G.W - 32) / 5.2, 118), h = H - 34, y = G.H - this.trayH + H / 2 - 2, x0 = G.W / 2 - Math.min(G.W - 32, cell * 5.2) / 2;
    const tile = (i, v, col, hh) => { const w = cell * .8; box(c, x0 + cell * (i + .5) - w / 2, y - hh / 2, w, hh, 14, col); text(c, v, x0 + cell * (i + .5), y, Math.min(hh * .74, w * .8)); };
    if (!this.card) { const d = t.kind === 'join' ? this.sign : t.kind === 'give' ? this.quay : this.deck, i = t.kind === 'join' ? [2.2, 3] : t.kind === 'give' ? [1.65, 2.6] : [2.2, 3.1], hh = t.kind === 'join' ? h * .42 : h * .72; if (!this.busy || t.kind !== 'fill') { tile(i[0], d.z, PALLET, hh); tile(i[1], d.e, CRATE, hh); if (t.kind === 'join') { const q = `${t.a} + ${t.b} =`, w = cell * 2.1; text(c, q, x0 + cell * 1.15, y, Math.min(hh * .74, w / q.length * 1.75)); } } } else text(c, this.card, G.W / 2, y, Math.min(h * .6, G.W / this.card.length * 1.4));
  }
  isDeck(f) { return f.to[0] > this.geo().cx; }
}
