// Aufgaben der weiteren Inseln, nach derselben Regel: zuerst die Lösung (sol), daraus die Aufgabe, und ein Prüfer, der sol nicht kennt.
// Jede Art hat fünf Stufen, im Code 0 bis 4.
import * as F from './aufgaben-fuchs.js';
import { PRUEFER, cubes, gebaut, int, pickOf, sum } from './aufgaben.js';
const ok = d => ({ ok: d === 0, diff: d });
const ja = b => ({ ok: !!b, diff: b ? 0 : 1 });
export const mische = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clampDa = n => Math.max(1, Math.min(10, n));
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
/** Mit welchem Wert an Platz i folgt die ganze Reihe wieder ihrem Muster? null: mit keinem. Bilder müssen sich mindestens einmal ganz wiederholen. */
export function heil(q, i) {
  const mit = v => q.seq.map((w, j) => j === i ? v : w); if (q.seq[i] === undefined) return null;
  if (q.zahl) { const v = i ? q.seq[i - 1] * q.m + q.d[(i - 1) % q.d.length] : (q.seq[1] - q.d[0]) / q.m; return v !== q.seq[i] && folgt(q, mit(v)) ? v : null; }
  for (const v of new Set(q.seq)) if (v !== q.seq[i]) for (let p = 2; p <= q.seq.length / 2; p++) if (mit(v).every((w, j, a) => j < p || w === a[j - p])) return v; return null;
}
/** Den Fehler im Muster finden. Zuerst entsteht die richtige Reihe, dann wird genau ein Stein vertauscht. Antwort: der Platz des falschen Steins. */
art('fehler', (l, r) => {
  for (;;) {
    let gut, mehr = {}; if (l < 3) { const [units, n] = [[['AB'], 6], [['AAB', 'ABB'], 7], [['ABC', 'AABB', 'ABAC'], 8]][l], unit = pickOf(r, units), f = mische([0, 1, 2, 3, 4], r); gut = Array.from({ length: n }, (_, i) => 11 * f['ABC'.indexOf(unit[i % unit.length])]); if (l === 0) mehr.fremd = 11 * f[3]; }
    else { const g = l === 3 ? { m: 1, d: [pickOf(r, [1, 2, 5, 10, -1, -2])] } : pickOf(r, [{ m: 2, d: [0] }, { m: 1, d: [pickOf(r, [3, 4, 6, 7, -3, -4])] }, { m: 1, d: [5, -2] }, { m: 1, d: [2, 4] }]); gut = [g.d[0] < 0 ? int(r, 24, 35) : int(r, 1, g.m > 1 ? 4 : 9)]; while (gut.length < 6) gut.push(gut.at(-1) * g.m + g.d[(gut.length - 1) % g.d.length]); mehr = { ...g, zahl: true }; }
    const { fremd, ...regel } = mehr, sol = int(r, 1, gut.length - 1), falsch = regel.zahl ? gut[sol] + pickOf(r, [-2, -1, 1, 2]) : fremd ?? pickOf(r, [...new Set(gut)].filter(v => v !== gut[sol])), q = { ...regel, seq: gut.map((v, i) => i === sol ? falsch : v), missing: [], choices: [], sol };
    if (falsch > 0 || !regel.zahl) if (q.seq.every((_, i) => (heil(q, i) !== null) === (i === sol))) return q;
  }
}, (q, i) => ja(heil(q, i) !== null));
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

/* ---------- Igelinsel: Stimmt das? ---------- */
/** Der Igel hat schon Möhren geholt (da). Das Kind prüft und ändert nur, wenn es nicht passt. show wie bei den Kaninchen, teile: Auf dem Schild steht eine Rechnung. */
art('stimmt', (l, r) => { const sol = int(r, ...[[2, 3], [4, 6], [3, 5], [4, 9], [5, 9]][l]), a = int(r, 1, sol - 1), da = clampDa(sol + pickOf(r, l < 3 ? [-1, 0, 1] : [-2, -1, 0, 0, 1, 2])); return { n: sol, da, show: ['da', 'da', 'kurz', 'zahl', 'zahl'][l], ...(r() < .4 ? { floss: true } : l === 4 ? { teile: [a, sol - a] } : {}), sol }; }, (q, n) => ok(n - q.n));

export const NEU = Object.keys(MACH);

/* ---------- Waldinsel: erste Mengen und Sortieren, aus Igels Heimweg und slides&ice ---------- */
/** Drei Antworten zur Auswahl, die richtige ist dabei. */
const wahl = (n, r, near = [n - 1, n + 1, n - 2, n + 2], k = 3) => [...mische([...new Set(near)].filter(v => v > 0 && v !== n), r).slice(0, k - 1), n].sort((a, b) => a - b);
/** Gehört das Ding in diesen Korb? Ein Korb verlangt nur die Merkmale, die auf seinem Schild stehen. */
export const imKorb = (korb, d) => Object.keys(korb).every(m => korb[m] === d[m]);
/** Sortieren. Merkmale: k Art oder Form, f Farbe, g Größe. Antwort: je Ding die Nummer des Korbs. */
art('sortier', (l, r) => {
  const OBST = ['apple', 'pear', 'melon', 'carrot'], FORMEN = ['kreis', 'dreieck', 'quadrat', 'fuenfeck'], forms = mische(FORMEN, r).slice(0, 3), cols = mische([0, 1, 2, 3], r).slice(0, 3), n = [4, 5, 6, 6, 8][l];
  const korb = l === 0 ? mische(OBST, r).slice(0, 2).map(k => ({ k })) : l === 1 ? cols.map(f => ({ f })) : l === 2 ? forms.map(k => ({ k })) : l === 3 ? [0, 1, 2].map(g => ({ g })) : [0, 1].flatMap(i => [0, 1].map(j => ({ k: forms[i], f: cols[j] })));
  const sol = mische([...korb.keys(), ...Array.from({ length: n - korb.length }, () => int(r, 0, korb.length - 1))], r); return { n, korb, items: sol.map(i => ({ k: pickOf(r, forms), f: pickOf(r, cols), g: 2, ...(l === 3 ? { k: 'apple' } : {}), ...korb[i] })), sol };
}, (q, a) => ja(a.length === q.items.length && a.every((i, j) => q.korb[i] && imKorb(q.korb[i], q.items[j]))));
/** Glühwürmchen auf einen Blick. g: Gruppen, zeig: wie die Antworten aussehen. */
art('blick', (l, r) => { const g = [[int(r, 1, 3)], [int(r, 2, 5)], [int(r, 4, 6)], [5, int(r, 1, 4)], [10, int(r, 1, 9)]][l], n = sum(g); return { g, lage: l < 2 ? mische([0, 1, 2, 3, 4, 5, 6, 7, 8], r).slice(0, n) : null, zeig: l < 2 ? 'punkte' : 'zahl', wahl: wahl(n, r), sol: n }; }, (q, n) => ok(n - sum(q.g)));
/** Vögel kommen und fliegen weg. d: Änderungen der Reihe nach. laub: Die Blätter verdecken, wie viele dann da sitzen. */
art('vogel', (l, r) => {
  for (;;) { const s = [int(r, 1, 3), int(r, 2, 6), int(r, 2, 7), int(r, 2, 6), int(r, 4, 9)][l], pm = (a, b) => int(r, a, b) * (r() < .5 ? -1 : 1), d = l === 0 ? [1] : l === 1 ? [pm(1, 1)] : l === 2 ? [pm(1, 3)] : l === 3 ? [s] : [pm(1, 4), pm(1, 4)], sol = s + sum(d); if (sol < 1 || s + d[0] < 1 || s + d[0] > 15 || sol > (l === 2 ? 9 : 15)) continue; return { start: s, d, laub: l > 1, wahl: wahl(sol, r, [sol - 1, sol + 1, sol + 2, s]), sol }; }
}, (q, n) => ok(n - q.start - sum(q.d)));
/** Der Specht klopft. Zählen mit den Ohren, zuletzt zwei Gruppen zusammen. */
art('specht', (l, r) => { const g = [[int(r, 1, 3)], [int(r, 2, 5)], [int(r, 4, 7)], [int(r, 6, 10)], [int(r, 3, 6), int(r, 2, 5)]][l], n = sum(g); return { g, zeig: l < 2 ? 'punkte' : 'zahl', wahl: wahl(n, r), sol: n }; }, (q, n) => ok(n - sum(q.g)));
/** Wippe: Welche Seite ist schwerer? weit: Diese Seite liegt weiter auseinander. vor: So viele waren es vorher auf beiden Seiten. */
art('wippe', (l, r) => {
  const sol = l === 0 ? pickOf(r, ['l', 'r']) : pickOf(r, ['l', 'g', 'r']), s = { l: 1, g: 0, r: -1 }[sol], weit = pickOf(r, ['l', 'r']); if (l === 3) { const n = int(r, 4, 7); return { a: [n + (s > 0 ? 1 : 0)], b: [n + (s < 0 ? 1 : 0)], vor: n, weit, wahl: ['l', 'g', 'r'], sol }; }
  const b = [int(r, 1, 3), int(r, 2, 5), int(r, 4, 8), 0, int(r, 5, 9)][l], m = l === 0 ? 2 : l === 4 ? int(r, 1, 2) : 1, hi = b + m, [x, y] = s > 0 ? [hi, b] : s < 0 ? [b, hi] : [b, b]; if (l < 4) return { a: [x], b: [y], weit, wahl: ['l', 'g', 'r'], sol }; const t = int(r, 1, x - 1); return { a: [t, x - t], b: [y], zahl: true, wahl: ['l', 'g', 'r'], sol };
}, (q, a) => ja(a === ['r', 'g', 'l'][Math.sign(sum(q.a) - sum(q.b)) + 1]));
/** Maschine der Eisinsel: eins mehr, eins weniger. Bei rueck ist gefragt, was hineinging. Antwort: die fehlende Zahl. */
art('maschine', (l, r) => { for (;;) { const m = l === 0 ? [1] : l === 1 ? [pickOf(r, [1, -1])] : l === 4 ? [pickOf(r, [2, 3, 5]), pickOf(r, [-1, -2, -3])] : [pickOf(r, [2, -2, 3, -3])], n = int(r, 1, [4, 7, 9, 10, 12][l]), e = n + sum(m); if (e < 1 || n + m[0] < 1) continue; const rueck = l === 3, sol = rueck ? n : e; return { rein: rueck ? null : n, raus: rueck ? e : null, m: l === 4 ? mische(m, r) : m, wahl: wahl(sol, r, [sol - 1, sol + 1, sol + 2, rueck ? e : n]), sol }; } }, (q, a) => ok(q.rein === null ? a + sum(q.m) - q.raus : a - q.rein - sum(q.m)));

/* ---------- Strandinsel: Lage, Größe, Reihe und Glück ---------- */
/** Nach Plan legen. folge: Dinge in der Reihenfolge, in der sie kommen. Antwort: je Ding sein Feld. */
art('plan', (l, r) => { const [w, h, n] = [[3, 1, 2], [2, 2, 3], [3, 2, 4], [3, 3, 5], [3, 3, 5]][l], sol = mische(Array.from({ length: w * h }, (_, i) => i), r).slice(0, n), ding = l < 3 ? mische([0, 1, 2, 3], r).slice(0, n) : Array.from({ length: n }, () => int(r, 0, 3)), plan = Array(w * h).fill(null); sol.forEach((p, i) => { plan[p] = ding[i]; }); return { w, h, plan, folge: ding, merk: l === 4, sol }; }, (q, a) => ja(a.length === q.folge.length && new Set(a).size === a.length && a.every((p, i) => q.plan[p] === q.folge[i])));
/** Treppe: v sind die Stufen durcheinander, ab heißt von groß nach klein, zahl heißt, dass nur Zahlen zu sehen sind. */
art('treppe', (l, r) => { const n = [3, 4, 5, 5, 6][l], ab = l > 1 && r() < .5, alle = l === 4 ? Array.from({ length: 19 }, (_, i) => i + 2) : l === 0 ? [2, 5, 8] : l === 1 ? [1, 3, 5, 7, 9] : Array.from({ length: l === 2 ? 7 : 10 }, (_, i) => i + (l === 2 ? 2 : 3)), sol = mische(alle, r).slice(0, n).sort((a, b) => ab ? b - a : a - b); let v; do v = mische(sol, r); while (v.join() === sol.join()); return { v, ab, zahl: l === 4, sol }; }, (q, a) => ja(a.length === q.v.length && a.every((x, i) => q.v.includes(x) && (!i || (q.ab ? x < a[i - 1] : x > a[i - 1])))));
/** Der Erste, Zweite, Dritte. Gezählt wird von der Fahne aus, vorn ist links oder rechts. Antwort: Platz von links, ab 0. */
art('platz', (l, r) => { const n = [3, 5, 6, 8, 10][l], p = int(r, l > 2 ? 4 : 1, l > 3 ? 9 : n), vorn = l > 1 ? pickOf(r, ['l', 'r']) : 'l'; return { n, p, vorn, karte: l < 2, sol: vorn === 'l' ? p - 1 : n - p }; }, (q, i) => ok((q.vorn === 'l' ? i + 1 : q.n - i) - q.p));
/** Glück: [goldene, andere] je Kiste. Gesucht ist eine Kiste mit der besten Chance. */
art('glueck', (l, r) => {
  const c = ([g, a]) => g / (g + a); for (;;) { let k; if (l === 0) { const n = int(r, 2, 4); k = [[n, 0], [0, n]]; } else if (l === 1) { const n = int(r, 4, 5); k = [[n - 1, 1], [1, n - 1]]; } else if (l === 2) k = mische([1, 2, 3, 4, 5], r).slice(0, 3).map(g => [g, 6 - g]); else if (l === 3) { const g = int(r, 1, 3), a = int(r, 1, 2); k = [[g, a], [g, a + int(r, 2, 4)]]; } else { const g = int(r, 1, 3); k = [[g, 1], [g + int(r, 1, 2), int(r, 3, 5)]]; }
    k = mische(k, r); const s = [...k].sort((a, b) => c(b) - c(a)); if (c(s[0]) - c(s[1]) < .12) continue; return { k, sol: k.indexOf(s[0]) }; }
}, (q, i) => ja(q.k[i] && q.k.every(([g, a]) => q.k[i][0] * (g + a) >= g * (q.k[i][0] + q.k[i][1]))));

/* ---------- Bahninsel ---------- */
const mod = (a, n) => (a % n + n) % n;
/** Was gesucht ist, in Minuten: eine Uhrzeit oder mit `to` die Dauer. Zeiten zählen ab Mitternacht. */
export const uhrZiel = q => q.to !== undefined ? q.to - q.start : q.add ? q.start + q.add : q.ziel;
const uhrOk = (q, t) => ja(q.to !== undefined ? t === uhrZiel(q) : mod(t - uhrZiel(q), 720) === 0);
/** Uhrenturm wie in Fuchsinseln: Zeiger auf die Zeit der Tafel stellen. snap: Schritt des Minutenzeigers. Mit day geht es um 24 Stunden. */
art('uhr', (l, r) => {
  const h = l === 4 ? pickOf(r, [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]) : int(r, 1, l ? 12 : 11), m = [0, 30, pickOf(r, [15, 45, 15, 45, 30]), 5 * pickOf(r, [1, 2, 4, 5, 7, 8, 10, 11]), 5 * int(r, 1, 11)][l], sol = h * 60 + m;
  return { start: 0, ziel: sol, snap: [60, 30, 15, 5, 5][l], ...(l === 4 ? { day: true } : {}), sol };
}, uhrOk);
/** Fahrplan: Wann kommt der Zug an, wenn er add Minuten braucht? Auf der letzten Stufe ist die Dauer gesucht. Zuerst steht die Ankunft fest. */
art('fahrplan', (l, r) => {
  if (l === 4) { const sol = 5 * int(r, 5, 19), to = int(r, 2, 12) * 60 + 5 * int(r, 1, Math.min(11, Math.max(1, sol / 5 - 1))), start = to - sol, falsch = mische([...new Set([sol + 10, sol - 10, sol + 5, sol - 5, sol + 40])].filter(v => v > 0), r).slice(0, 3); return { start, to, wahl: mische([sol, ...falsch], r), sol }; }
  const h = int(r, 2, 12) * 60, [add, sol, snap] = l === 0 ? [60 * int(r, 1, 4), h, 60] : l === 1 ? [30 * int(r, 1, 7), h + pickOf(r, [0, 30]), 30] : l === 2 ? (m => [5 * int(r, 1, m / 5), h + m, 5])(5 * int(r, 2, 11)) : (m => [5 * int(r, m / 5 + 1, 11), h + m, 5])(5 * int(r, 1, 9));
  return { start: mod(sol - add, 720) || 720, add, snap, sol };
}, uhrOk);
/** Gleise: Stücke, die zusammen genau so lang sind wie die Schlucht. Mit von liegt ein Maßband daneben, dann passt genau ein Stück. */
const GLEISE = {
  cm: { v: [50, 20, 10], n: ['50 cm', '20 cm', '10 cm'], s: g => [g >= 100 ? `${Math.floor(g / 100)} m` : '', g % 100 ? `${g % 100} cm` : ''].filter(Boolean).join(' ') },
  dm: { v: [10, 5, 1], n: ['1 dm', '5 cm', '1 cm'], s: g => `${g} cm` },
  km: { v: [1000, 500, 100], n: ['1 km', '500 m', '100 m'], s: g => `${Math.floor(g / 1000)} km ${g % 1000} m` },
  kmk: { v: [1000, 500, 100], n: ['1 km', '500 m', '100 m'], s: g => `${g / 1000} km`.replace('.', ',') },
  mk: { v: [100, 50, 5], n: ['1 m', '50 cm', '5 cm'], s: g => `${(g / 100).toFixed(2)} m`.replace('.', ',') },
  mm: { v: [10, 5, 1], n: ['1 cm', '5 mm', '1 mm'], s: g => `${g / 10} cm`.replace('.', ',') },
};
art('gleis', (l, r) => {
  if (l < 2) { const sol = int(r, 2, l ? 6 : 9), von = l ? int(r, 1, 10 - sol) : 0, nah = mische([sol - 1, sol + 1, sol + 2, ...(l ? [von + sol, von + sol] : [])], r).filter(v => v > 0 && v !== sol && v <= 10), v = [sol, ...new Set(nah)].slice(0, 3); return { n: sol, von, stuecke: v.sort((a, b) => a - b), namen: v.map(v => `${v} m`), sol: [sol] }; }
  const art = pickOf(r, [['cm'], ['dm', 'km'], ['kmk', 'mk', 'mm']][l - 2]), G = GLEISE[art]; let z;
  do z = [int(r, art === 'cm' ? 0 : 1, 3), int(r, 0, 1), int(r, 0, 4)]; while (!z[1] && !z[2] || sum(z) < 2 || sum(z) > 7); const sol = z.flatMap((n, i) => Array(n).fill(G.v[i])), n = sum(sol); return { n, schild: G.s(n), stuecke: G.v, namen: G.n, sol };
}, (q, a) => a.every(v => q.stuecke.includes(v)) ? ok(sum(a) - q.n) : ja(false));
/** Entdeckerort: n Schienen zu einem rechteckigen Rundkurs legen. Welche Rechtecke gehen? Gemerkt wird die kurze Seite. */
export const RUNDEN = [8, 12, 16], rundkurse = n => Array.from({ length: Math.floor(n / 4) }, (_, i) => i + 1);

/* ---------- Wasserinsel ---------- */
/** Wasserwerk aus Fuchsinseln. Antwort: Teile im Rohr (fill), der Bruch des vollsten Fasses (tanks), der fehlende Bruch (rest) oder eine Zahl (part). */
art('bruch', (l, r) => { const q = fein(r, [[0, 1], [2, 3], [4], [5, 6], [7, 8, 9]], l, F.water); return { ...q, sol: q.mode === 'tanks' ? q.tanks[2] : q.mode === 'rest' ? [q.need, q.d] : q.need }; }, (q, a) => {
  if (q.mode === 'tanks') return ja(q.tanks.every(([x, y]) => x * a[1] <= a[0] * y) && q.tanks.some(([x, y]) => x === a[0] && y === a[1])); if (q.mode === 'rest') return ja(a[1] === q.d && q.have + a[0] === q.d); const [[x, y], z] = q.terms; if (q.mode === 'part') return ok(a * y - x * q.n);
  return z ? ok(a * y * z[1] - q.d * (x * z[1] + (q.op === '-' ? -1 : 1) * z[0] * y)) : ok(a * y - x * q.d);
});
/** Messen mit Litern und Gewichten. v: Stücke, n: ihre Namen, s: die gesuchte Menge als Schild, m: höchstens so viele von jedem. */
const komma = (v, e) => `${String(v).replace('.', ',')} ${e}`, teil = (g, a, A, e) => [g >= a ? `${Math.floor(g / a)} ${A}` : '', g % a ? `${g % a} ${e}` : ''].filter(Boolean).join(' ');
const VIERTEL = { 0: '', 25: '¼', 50: '½', 75: '¾' }, gemischt = (g, e) => `${Math.floor(g / 100) || ''}${g >= 100 && g % 100 ? ' ' : ''}${VIERTEL[g % 100]} ${e}`;
const MASSE = {
  krug: [
    [{ v: [5, 2, 1], n: ['5 l', '2 l', '1 l'], m: [1, 1, 1], s: g => `${g} l` }],
    [{ v: [100, 50], n: ['1 l', '½ l'], m: [3, 3], s: g => gemischt(g, 'l') }],
    [{ v: [1000, 500, 100], n: ['1 l', '500 ml', '100 ml'], m: [2, 1, 3], s: g => teil(g, 1000, 'l', 'ml') }],
    [{ v: [100, 50, 25], n: ['1 l', '500 ml', '250 ml'], m: [2, 1, 1], s: g => gemischt(g, 'l') }],
    [{ v: [1000, 500, 100], n: ['1 l', '500 ml', '100 ml'], m: [2, 1, 3], s: g => komma(g / 1000, 'l') }, { v: [500, 100, 50], n: ['500 ml', '100 ml', '50 ml'], m: [1, 3, 1], s: g => komma(g / 1000, 'l') }],
  ],
  waage: [
    [{ v: [5, 2, 1], n: ['5 kg', '2 kg', '1 kg'], m: [1, 1, 1], s: g => `${g} kg` }],
    [{ v: [10, 5, 1], n: ['10 kg', '5 kg', '1 kg'], m: [2, 1, 3], zwei: true, s: g => `${g} kg` }],
    [{ v: [500, 100, 50], n: ['500 g', '100 g', '50 g'], m: [1, 3, 1], s: g => `${g} g` }],
    [{ v: [1000, 500, 50], n: ['1 kg', '500 g', '50 g'], m: [2, 1, 3], s: g => teil(g, 1000, 'kg', 'g') }],
    [{ v: [1000, 500, 100], n: ['1 kg', '500 g', '100 g'], m: [2, 1, 3], s: g => komma(g / 1000, 'kg') }, { v: [1000, 500, 100], n: ['1 t', '500 kg', '100 kg'], m: [2, 1, 3], s: g => komma(g / 1000, 't') }],
  ],
};
for (const k of ['krug', 'waage']) art(k, (l, r) => {
  const M = pickOf(r, MASSE[k][l]); let sol; do sol = M.v.flatMap((v, i) => Array(int(r, 0, M.m[i])).fill(v)); while (sol.length < 2 || sol.length > 6 || new Set(sol).size < 2); const n = sum(sol), a = M.zwei ? int(r, 1, n - 1) : 0;
  return { n, schild: M.zwei ? [M.s(a), M.s(n - a)] : [M.s(n)], stuecke: M.v, namen: M.n, ...(M.zwei ? { a } : {}), sol };
}, (q, a) => a.every(v => q.stuecke.includes(v)) ? ok(sum(a) - q.n) : ja(false));
/** Entdeckerort: Mit zwei Krügen ohne Striche genau z Liter abmessen. */
export const UMFUELLEN = [{ a: 5, b: 3, z: 2 }, { a: 5, b: 3, z: 4 }, { a: 7, b: 4, z: 5 }];
/** Ein Handgriff: fa, fb füllen, ea, eb leeren, ab, ba umgießen. */
export function giess(q, [x, y], z) { const k = z === 'ab' ? Math.min(x, q.b - y) : z === 'ba' ? Math.min(y, q.a - x) : 0; return { fa: [q.a, y], fb: [x, q.b], ea: [0, y], eb: [x, 0], ab: [x - k, y + k], ba: [x + k, y - k] }[z]; }
/** Kürzester Weg vom Stand s zum Ziel, als Handgriffe. */
export function giessWeg(q, s = [0, 0]) { const todo = [[s, []]], seen = new Set([s.join()]); while (todo.length) { const [p, w] = todo.shift(); if (p.includes(q.z)) return w; for (const z of ['fa', 'fb', 'ab', 'ba', 'ea', 'eb']) { const n = giess(q, p, z), k = n.join(); if (!seen.has(k)) { seen.add(k); todo.push([n, [...w, z]]); } } } return null; }

/* ---------- Krakeninsel ---------- */
/** Perlen nehmen: abwechselnd 1 bis k, wer die letzte nimmt, gewinnt. Gebaut vom letzten Zug aus rückwärts. klug: Der Krake spielt so gut er kann. Antwort: alle Züge, das Kind beginnt. */
art('nim', (l, r) => { const k = [2, 2, 3, 3, 4][l], runden = [pickOf(r, [1, 2]), pickOf(r, [2, 3]), pickOf(r, [1, 2]), pickOf(r, [2, 3, 4]), pickOf(r, [3, 4])][l], sol = [int(r, 1, k)]; for (let i = 0; i < runden; i++) { const x = int(r, 1, k); sol.unshift(k + 1 - x, x); } return { n: sum(sol), k, klug: l > 0, sol }; }, (q, a) => ja(a.length % 2 === 1 && a.every(v => v >= 1 && v <= q.k) && sum(a) === q.n));
/** Sicherer Zug: danach bleibt ein Vielfaches von k + 1 übrig. Gibt es keinen, 0. */
export const nimZug = (rest, k) => rest % (k + 1);
/** Glücksrad: Felder vergolden, bis die Chance stimmt. soll: sicher, nie, mehr, weniger, halb oder ein Bruch [a, b]. Antwort: je Feld true oder false. */
art('rad', (l, r) => {
  const gold = (n, g) => mische(Array.from({ length: n }, (_, i) => i < g), r); let n, g, soll;
  if (l === 0) { n = int(r, 4, 6); soll = pickOf(r, ['sicher', 'nie']); g = soll === 'sicher' ? n : 0; } else if (l === 1) { n = int(r, 5, 8); soll = pickOf(r, ['mehr', 'weniger']); g = soll === 'mehr' ? int(r, Math.floor(n / 2) + 1, n - 1) : int(r, 1, Math.ceil(n / 2) - 1); } else if (l === 2) { n = 2 * int(r, 2, 5); soll = 'halb'; g = n / 2; }
  else { const b = pickOf(r, l === 3 ? [3, 4, 5, 6, 8] : [2, 3, 4, 5]), a = int(r, 1, b - 1), m = l === 3 ? 1 : int(r, 2, b > 3 ? 2 : 4); n = b * m; g = a * m; soll = [a, b]; }
  const sol = gold(n, g); let start; do start = gold(n, int(r, 0, n)); while (radOk({ n, soll }, start)); return { n, soll, start, sol };
}, (q, a) => ja(a.length === q.n && radOk(q, a)));
function radOk({ n, soll }, a) { const g = a.filter(Boolean).length, h = n - g; return soll === 'sicher' ? !h : soll === 'nie' ? !g : soll === 'mehr' ? g > h && h > 0 : soll === 'weniger' ? g < h && g > 0 : soll === 'halb' ? g === h : g * soll[1] === n * soll[0]; }
/** Fischfang aus Fuchsinseln. Antwort: wie viele Fische jede der drei Säulen zeigt. */
art('fang', (l, r) => { const q = fein(r, [[0, 1], [2, 3], [4, 5], [6], [7]], l, F.chart); return { ...q, sol: q.cols.map(c => c.v) }; }, (q, a) => {
  const c = q.cols; if (a.some((v, i) => v < 0 || v % q.unit || !c[i].open && v !== c[i].v)) return ja(false); if (q.show === 'level') return ja(a.every(v => v === a[0]) && sum(a) === sum(c.map(c => c.from)));
  return q.show === 'mean' ? ok(sum(a) - 3 * q.mean) : q.show === 'sum' ? ok(sum(a) - q.total) : q.show === 'minus' ? ok(a[2] - a[0] + a[1]) : ja(a.every((v, i) => v === c[i].v));
});
/** Entdeckerort: Auf wie viele Arten zeigen ein roter und ein blauer Würfel zusammen n Augen? */
export const AUGEN = [4, 5, 7], wuerfe = n => Array.from({ length: 6 }, (_, i) => i + 1).filter(a => n - a >= 1 && n - a <= 6).map(a => `${a}${n - a}`);

/* ---------- Kisteninsel: große Zahlen ---------- */
const ganz = (r, k) => [int(r, 1, 9), ...Array.from({ length: k - 1 }, () => int(r, 0, 9))], wert = z => z.reduce((a, v) => a * 10 + v, 0);
/** Stellenwerte: teile sind [Wert, Anzahl], zuletzt ist n auf den Stellenwert rund zu runden. */
art('stellen', (l, r) => {
  if (l === 4) { const rund = pickOf(r, [10, 100, 1000]), k = String(rund).length + int(r, 1, 2), sol = int(r, Math.ceil(10 ** (k - 1) / rund) + 1, 10 ** k / rund - 1) * rund; let n; do n = sol + int(r, -rund / 2, rund / 2 - 1); while (n === sol); return { n, rund, sol }; }
  let z; do z = ganz(r, [2, 3, 4, int(r, 5, 6)][l]); while (z.filter(Boolean).length < 2 || l && l < 3 && !z.includes(0) && r() < .6); const teile = z.map((v, i) => [10 ** (z.length - 1 - i), v]).filter(t => t[1]); return { teile: l ? mische(teile, r) : teile, sol: wert(z) };
}, (q, a) => q.rund ? ok(a - Math.floor(q.n / q.rund + .5) * q.rund) : ok(a - sum(q.teile.map(([w, v]) => w * v))));
/** Schriftlich rechnen. Gebaut aus dem Ergebnis: Plus und Minus zerlegen es, beim Malnehmen steht der Faktor zuerst fest. */
const uebertrag = (a, b) => { let c = 0, n = 0; while (a || b) { c = a % 10 + b % 10 + c > 9 ? 1 : 0; n += c; a = Math.floor(a / 10); b = Math.floor(b / 10); } return n; };
art('schrift', (l, r) => {
  for (;;) {
    if (l === 3) { const b = int(r, 2, 9), a = int(r, 102, 999), sol = a * b; return { a, b, op: '·', sol }; }
    const g = l === 4 ? int(r, 10000, 999999) : int(r, 210, 999), b = l === 4 ? int(r, 1000, Math.max(1001, g - 1000)) : int(r, 101, g - 101), a = g - b, u = uebertrag(a, b); if (a < 100 || (l === 0 ? u : !u)) continue; if (l === 2 || l === 4 && r() < .5) return { a: g, b, op: '−', sol: a }; return { a, b, op: '+', sol: g };
  }
}, (q, n) => ok(n - (q.op === '+' ? q.a + q.b : q.op === '−' ? q.a - q.b : q.a * q.b)));

/* ---------- Bauinsel: Ansichten ---------- */
/** Umriss eines Würfelhauses von links vorne oder rechts vorne, als Höhen von links nach rechts. */
export const ansicht = (h, seite) => seite === 'l' ? h[0].map((_, x) => Math.max(...h.map(z => z[x]))) : h.map(z => Math.max(...z)).reverse();
art('ansicht', (l, r) => { for (;;) {
  const { h } = cubes(Math.min(3, l + (l < 3 ? 1 : 0)), r), seite = l ? pickOf(r, ['l', 'r']) : 'l', sol = ansicht(h, seite), top = Math.max(...sol), nah = [ansicht(h, seite === 'l' ? 'r' : 'l'), [...sol].reverse(), ...sol.flatMap((v, i) => [-1, 1].map(d => sol.map((w, j) => i === j ? w + d : w)))].filter(a => a.length === sol.length && a.every(v => v >= 0 && v <= top + 1) && Math.max(...a) > 0), andere = [...new Set(mische(nah, r).map(String))].filter(a => a !== String(sol)).slice(0, 2).map(a => a.split(',').map(Number)); if (andere.length < 2) continue;
  return { h, seite, bunt: l < 3, wahl: mische([sol, ...andere], r), sol };
} }, (q, a) => ja(String(a) === String(ansicht(q.h, q.seite))));

/* ---------- Spiegelinsel: Dinge verwandeln, aus slides&ice ---------- */
/** Was die Maschinen m der Reihe nach aus einem Ding machen. Jede ändert ein Merkmal: f Farbe, k Form, g Größe. */
export const wandle = (d, m) => m.reduce((d, x) => ({ ...d, ...x }), d);
const gleichDing = (a, b) => a.f === b.f && a.k === b.k && a.g === b.g;
art('wandel', (l, r) => {
  const F4 = [0, 1, 2, 3], K = ['kreis', 'dreieck', 'quadrat', 'sechseck'], neu = (m, alt) => m === 'f' ? { f: pickOf(r, F4.filter(v => v !== alt.f)) } : m === 'k' ? { k: pickOf(r, K.filter(v => v !== alt.k)) } : { g: 1 - alt.g }, rein = { f: pickOf(r, F4), k: pickOf(r, K), g: l ? int(r, 0, 1) : 1 };
  const art = mische(['f', 'k', 'g'], r), m = (l === 0 ? ['f'] : l === 1 ? [pickOf(r, ['k', 'g'])] : l === 3 ? [art[0]] : art.slice(0, 2)).map(x => neu(x, rein)), raus = wandle(rein, m);
  if (l < 3) { const falsch = [rein, ...m.slice(1).map((_, i) => wandle(rein, [m[i]])), ...['f', 'k', 'g'].map(x => ({ ...raus, ...neu(x, raus) }))].filter((d, i, a) => !gleichDing(d, raus) && a.findIndex(e => gleichDing(d, e)) === i); return { rein, m, raus: null, wahl: mische([raus, ...falsch.slice(0, 2)], r), sol: raus }; }
  const i = int(r, 0, m.length - 1), sol = m[i], falsch = []; while (falsch.length < 2) { const x = falsch.length ? neu(pickOf(r, ['f', 'k']), rein) : neu(Object.keys(sol)[0] === 'g' ? 'k' : Object.keys(sol)[0], raus); if (![sol, ...falsch, ...m].some(y => JSON.stringify(x) === JSON.stringify(y))) falsch.push(x); }
  return { rein, m: m.map((x, j) => j === i ? null : x), raus, wahl: mische([sol, ...falsch], r), sol };
}, (q, a) => ja(q.raus ? gleichDing(wandle(q.rein, q.m.map(x => x || a)), q.raus) : gleichDing(wandle(q.rein, q.m), a)));
