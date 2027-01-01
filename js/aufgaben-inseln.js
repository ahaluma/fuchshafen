// Aufgaben der weiteren Inseln, nach derselben Regel: zuerst die Lösung (sol), daraus die Aufgabe, und ein Prüfer, der sol nicht kennt.
// Jede Art hat fünf Stufen, im Code 0 bis 4.
import * as F from './aufgaben-fuchs.js';
import { PRUEFER, gebaut, int, pickOf, sum } from './aufgaben.js';
const ok = d => ({ ok: d === 0, diff: d });
const ja = b => ({ ok: !!b, diff: b ? 0 : 1 });
export const mische = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Trägt Erzeuger und Prüfer einer Art ein. */
export const MACH = {};
const art = (k, build, check) => { PRUEFER[k] = check; MACH[k] = (l, r = Math.random, ...mehr) => gebaut(k, () => build(l, r, ...mehr)); };

/* ---------- Eisinsel ---------- */
export const DIR = { r: [1, 0], l: [-1, 0], o: [0, -1], u: [0, 1] };
const at = (a, x, y) => a.findIndex(p => p[0] === x && p[1] === y);
/** Läuft die Schritte ab. end: Platz, stop: 'rand' oder 'loch', wenn es nicht weitergeht, got: eingesammelte Kugeln. */
export function lauf(q, steps) { let [x, y] = q.start; const got = new Set(); let i = 0; for (const d of steps) { const a = x + DIR[d][0], b = y + DIR[d][1]; if (a < 0 || b < 0 || a >= q.w || b >= q.h) return { end: [x, y], got, stop: 'rand', i }; x = a; y = b; if (at(q.loch, x, y) >= 0) return { end: [x, y], got, stop: 'loch', i }; const k = at(q.ball, x, y); if (k >= 0) got.add(k); i++; } return { end: [x, y], got, i }; }
/** Kürzester Weg über alle Kugeln zum Ziel, oder null. */
export function kurz(q, from = q.start, have = new Set()) {
  const key = (x, y, g) => `${x},${y},${[...g].sort()}`, todo = [{ p: from, g: new Set(have), s: [] }], seen = new Set([key(...from, have)]);
  while (todo.length) { const t = todo.shift(); if (t.p[0] === q.ziel[0] && t.p[1] === q.ziel[1] && t.g.size === q.ball.length) return t.s; for (const d in DIR) { const x = t.p[0] + DIR[d][0], y = t.p[1] + DIR[d][1]; if (x < 0 || y < 0 || x >= q.w || y >= q.h || at(q.loch, x, y) >= 0) continue; const g = new Set(t.g), k = at(q.ball, x, y); if (k >= 0) g.add(k); const n = key(x, y, g); if (!seen.has(n)) { seen.add(n); todo.push({ p: [x, y], g, s: [...t.s, d] }); } } } return null;
}
/** Weg zum Eisladen. Lösung: ein Weg ohne Kreuzung, erst danach kommen Löcher und Kugeln dazu. live: Jeder Tipp ist gleich ein Schritt. */
art('weg', (l, r) => {
  const [w, h, n, holes, balls] = [[3, 2, 2, 0, 0], [4, 3, 4, 0, 0], [4, 3, 4, 3, 0], [5, 3, 5, 3, 1], [5, 4, 6, 4, 2]][l];
  for (;;) {
    const p = [[int(r, 0, w - 1), int(r, 0, h - 1)]], sol = []; while (sol.length < n) { const [x, y] = p.at(-1), d = mische(Object.keys(DIR), r).find(d => { const a = x + DIR[d][0], b = y + DIR[d][1]; return a >= 0 && b >= 0 && a < w && b < h && at(p, a, b) < 0; }); if (!d) break; sol.push(d); p.push([x + DIR[d][0], y + DIR[d][1]]); } if (sol.length < n) continue;
    const frei = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(p, x, y) < 0) frei.push([x, y]);
    const q = { w, h, start: p[0], ziel: p.at(-1), loch: mische(frei, r).slice(0, holes), ball: mische(p.slice(1, -1), r).slice(0, balls), live: l < 2, max: 12 }, best = kurz(q); if (best.length < Math.min(n, 2 + l)) continue; if (l === 4) q.max = best.length; return { ...q, sol: l === 4 ? best : sol };
  }
}, (q, steps) => { const e = lauf(q, steps); return ja(!e.stop && steps.length <= q.max && e.end[0] === q.ziel[0] && e.end[1] === q.ziel[1] && e.got.size === q.ball.length); });
/** Eisschollen: Zahlen der Reihe nach. da: So viele stehen schon da. extra sind falsche Schollen. */
art('zahl', (l, r) => {
  const step = [1, 1, -1, pickOf(r, [2, 5, 10]), pickOf(r, [-2, -5, -10, -3])][l], n = [5, 7, 7, 7, 7][l], a = l === 0 ? 1 : l === 1 ? int(r, 1, 9) : l === 2 ? int(r, 7, 12) : l === 3 ? step * int(r, 1, 3) + (step === 2 ? int(r, 0, 1) : 0) : -step * int(r, 7, 9) + (step === -3 ? 0 : int(r, 0, 1) * (step === -2 ? 1 : 0)), sol = Array.from({ length: n }, (_, i) => a + i * step), da = l ? 2 : 1;
  const extra = l < 2 ? [] : mische([...new Set([sol.at(-1) + step, sol[2] + 1, sol[3] - 1, sol[4] + 1])].filter(v => v >= 0 && !sol.includes(v)), r).slice(0, 2); return { a, step, n, da, floes: mische([...sol.slice(da), ...extra], r), sol };
}, (q, list) => ja(list.length === q.n && list.every((v, i) => v === q.a + i * q.step)));
/** Eisladen. card: Kugeln von unten nach oben. Auf der letzten Stufe zählt nur, wie viele von welcher Sorte. */
art('eis', (l, r) => { const n = [2, 3, 4, int(r, 4, 5), int(r, 5, 7)][l], sol = Array.from({ length: n }, () => int(r, 0, l ? 3 : 2)); if (l === 4) { const c = int(r, 0, 3), k = int(r, 2, n - 2); return { n, c, k, show: 'zahl', sol: [...Array(k).fill(c), ...Array(n - k).fill((c + 1) % 4)] }; } return { n, card: [...sol], show: l === 3 ? 'kurz' : 'karte', sol }; },
  (q, a) => ja(q.card ? a.length === q.n && a.every((v, i) => v === q.card[i]) : a.length === q.n && a.filter(v => v === q.c).length === q.k));
/** Entdeckerort: alle Becher mit zwei Kugeln aus n Sorten. */
export const becherKey = a => [...a].sort().join(''), becherZahl = n => n * (n + 1) / 2, alleBecher = n => Array.from({ length: n }, (_, i) => i).flatMap(i => Array.from({ length: n - i }, (_, j) => [i, i + j]));

/* ---------- Obstinsel ---------- */
/** Wählt eine der feineren Stufen aus Fuchsinseln, die zur Stufe gehören. */
const fein = (r, list, l, make) => { const fi = pickOf(r, list[l]); return { fi, ...make(fi, r) }; };
/** Beet. Meist zieht das Kind das Beet selbst auf, Antwort: { a, b }. Mit p wird gerechnet, Antwort: [Zahl]. */
art('beet', (l, r, platz) => {
  if (l === 3 && r() < .5 || l === 4 && r() < .6) { const a = int(r, 3, 9), b = l === 3 ? int(r, 2, 9) : int(r, 12, 19); return { a, b, p: a * b, luecke: l === 3, sol: [l === 3 ? b : a * b] }; }
  const q = fein(r, [[2, 3, 4, 5], [6, 7], [8, 9], [10], [11]], l, (v, r) => F.garden(v, r, platz)); for (let a = 1; a <= q.rows; a++) for (let b = 1; b <= q.cols; b++) if (F.gardenOk(q, a, b)) return { ...q, sol: { a, b } };
}, (q, a) => q.p ? ok(q.luecke ? q.a * a[0] - q.p : a[0] - q.p) : ({ ok: F.gardenOk(q, a.a, a.b), diff: F.gardenArea(q, a.a, a.b) - q.n }));
/** Gerecht teilen. Meist verteilt das Kind Kirschen, Antwort: Anzahl je Tier. Mit rechnen: [je Tier, Rest]. */
art('teilen', (l, r) => {
  if (l > 2 && r() < .5) { const k = int(r, 2 + (l > 3), l > 3 ? 8 : 6), s = l > 3 ? int(r, 11, 24) : int(r, 2, 8), rest = l === 3 ? int(r, 1, k - 1) : 0; return { n: k * s + rest, k, rechnen: true, rest: l === 3, sol: l === 3 ? [s, rest] : [s] }; }
  const q = fein(r, [[0, 1], [2, 3], [4], [5], [6]], l, F.animals); return { ...q, sol: Array(q.k).fill(q.q) };
}, (q, a) => { if (q.rechnen) return ja(a[0] * q.k + (a[1] || 0) === q.n && (a[1] || 0) < q.k); const rest = q.n - sum(a); return ja(a.length === q.k && a.every(v => v === a[0]) && rest >= 0 && rest < q.k); });
/** Stücke, die zusammen genau goal ergeben. */
art('markt', (l, r) => { const q = fein(r, [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]], l, F.market), sol = []; for (let rest = q.goal; rest;) { const v = F.nextCoin(q.coins, rest); sol.push(v); rest -= v; } return { ...q, sol }; }, (q, a) => a.every(v => q.coins.includes(v)) ? ok(sum(a) - q.goal) : ja(false));
/** Entdeckerort: n Pflanzen in gleich lange Reihen. Welche Reihenzahlen gehen auf? */
export const BEETE = [6, 7, 12], teiler = n => Array.from({ length: n }, (_, i) => i + 1).filter(k => n % k === 0);

/* ---------- Spiegelinsel ---------- */
/** Felder, die sich an den Achsen spiegeln, mit der passenden Drehung der Kachel. */
const gegen = (q, i) => { const y = Math.floor(i / q.cols), x = i % q.cols, X = q.cols - 1 - x, Y = q.rows - 1 - y; return [...(q.axis !== 'y' ? [[y * q.cols + X, F.flipX]] : []), ...(q.axis !== 'x' ? [[Y * q.cols + x, F.flipY]] : []), ...(q.axis === 'xy' ? [[Y * q.cols + X, t => F.flipX(F.flipY(t))]] : [])]; };
/** Passt die Kachel auf Feld i zu allen Spiegelbildern, die schon daliegen? */
export const spiegelt = (q, a, i) => !!a[i] && gegen(q, i).every(([j, dreh]) => !a[j] || F.sameTile(dreh(a[j]), a[i]));
/** Schmetterling. cells zeigt das fertige Bild, blanks sind die leeren Felder. Antwort: das ganze Bild. */
art('spiegel', (l, r) => { const q = fein(r, [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]], l, F.wings); return { ...q, sol: q.cells }; },
  (q, a) => ja(a.length === q.cells.length && a.every((t, i) => (q.blanks.includes(i) || F.sameTile(t, q.cells[i])) && spiegelt(q, a, i))));
/** Muster auf Hüpfsteinen. seq ist die ganze Reihe, an den Stellen missing fehlt ein Stein. Bilder wiederholen sich, Zahlen folgen einer Regel: mal m, dann der Reihe nach plus d. */
const folgt = (q, s) => q.p ? F.follows(s, q.p) : s.every((v, i) => !i || v === s[i - 1] * q.m + q.d[(i - 1) % q.d.length] + (q.inc || 0) * (i - 1));
art('muster', (l, r) => {
  if (l < 3) { const q = fein(r, [[0, 1, 2], [3, 4], [5, 6, 7]], l, F.pattern); return { ...q, sol: q.seq }; }
  const q = l === 3 ? { m: 1, d: [pickOf(r, [2, 3, 4, 5, 10, -2, -3])] } : pickOf(r, [{ m: 2, d: [0] }, { m: 1, d: [3], inc: 2 }, { m: 1, d: [1], inc: 1 }, { m: 1, d: [5, -2] }, { m: 1, d: [2, 4] }]), a = l === 3 ? (q.d[0] < 0 ? int(r, 20, 30) : int(r, 1, 9)) : q.inc ? 1 : int(r, 1, 4), sol = [a]; while (sol.length < 6) { const i = sol.length; sol.push(sol[i - 1] * q.m + q.d[(i - 1) % q.d.length] + (q.inc || 0) * (i - 1)); }
  const gaps = l === 3 ? [int(r, 3, 4), 5] : [4, 5], right = gaps.map(i => sol[i]); return { ...q, zahl: true, seq: sol, missing: gaps, choices: [...new Set([...right, ...mische([right[0] + 1, right[1] - 1, right[1] + 2, right[0] - 1, right[1] + 1].filter(v => v > 0 && !right.includes(v)), r).slice(0, 2)])].sort((a, b) => a - b), sol };
}, (q, s) => ja(s.length === q.seq.length && s.every((v, i) => q.missing.includes(i) ? q.choices.includes(v) : q.seq[i] === v) && folgt(q, s)));
/** Formen mit Zahl der Ecken und rechten Winkeln. */
export const FORM = { kreis: [0, 0], dreieck: [3, 0], rdreieck: [3, 1], quadrat: [4, 4], rechteck: [4, 4], raute: [4, 0], trapez: [4, 0], fuenfeck: [5, 0], sechseck: [6, 0] };
export const passt = (w, k) => w.k ? k === w.k : w.ecken !== undefined ? FORM[k][0] === w.ecken : FORM[k][1] > 0;
art('form', (l, r) => {
  if (l < 2 || r() < .55) { const q = fein(r, [[0, 1], [2, 3], [4, 5], [6], [7]], l, F.shapes); return { ...q, sol: q.hole ? F.fills(q.hole, q.choices)[0] : [{ i: q.choices.findIndex(c => c.form === q.form), dx: 0, dy: 0 }] }; }
  const all = [['kreis', 'dreieck', 'quadrat'], ['kreis', 'dreieck', 'quadrat', 'rechteck'], ['dreieck', 'rdreieck', 'quadrat', 'rechteck', 'raute', 'kreis'], Object.keys(FORM), Object.keys(FORM)][l], want = l < 2 ? { k: pickOf(r, ['kreis', 'dreieck', 'quadrat']) } : l === 2 ? { ecken: pickOf(r, [3, 4]) } : l === 3 ? { ecken: pickOf(r, [3, 4, 5, 6]) } : { recht: true }, yes = all.filter(k => passt(want, k)), no = all.filter(k => !passt(want, k)), n = [2, 3, 4, 4, 4][l], m = [3, 4, 5, 5, 5][l];
  const list = mische([...Array.from({ length: n }, () => pickOf(r, yes)), ...Array.from({ length: m }, () => pickOf(r, no))], r).map(k => ({ k, rot: l ? int(r, 0, 7) * 22.5 : 0, s: l ? pickOf(r, [.7, .85, 1]) : 1, c: int(r, 0, 5) })); return { want, list, sol: list.flatMap((f, i) => passt(want, f.k) ? [i] : []) };
}, (q, a) => {
  if (q.list) return ja(q.list.every((f, i) => passt(q.want, f.k) === a.includes(i)));
  if (!q.hole) return ja(a.length === 1 && q.choices[a[0].i].form === q.form);
  return ja(new Set(a.map(p => p.i)).size === a.length && a.reduce((rest, p) => rest && F.cut(rest, q.choices[p.i], p.dx, p.dy), q.hole)?.length === 0);
});

/** Entdeckerort: Spiegelachsen. Ecken der Form um die Mitte, Winkel in Grad. */
const eck = (n, r, a0) => Array.from({ length: n }, (_, i) => { const a = (a0 + i * 360 / n) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; });
const SCHRAEG = Math.atan2(2, 3) * 180 / Math.PI;
export const ACHSEN = [{ p: [[-.9, -.6], [.9, -.6], [.9, .6], [-.9, .6]], w: [0, SCHRAEG, 60, 90, 120, 180 - SCHRAEG] }, { p: eck(3, 1, -90), w: [0, 30, 60, 90, 120, 150] }, { p: eck(4, 1, 45), w: [0, 20, 45, 70, 90, 110, 135, 160] }];
/** Liegt die Form nach dem Falten an dieser Linie genau auf sich selbst? */
export const achse = (p, grad) => { const a = grad * Math.PI / 90, c = Math.cos(a), s = Math.sin(a); return p.every(([x, y]) => p.some(([u, v]) => Math.hypot(u - (x * c + y * s), v - (x * s - y * c)) < .01)); };

export const NEU = Object.keys(MACH);
