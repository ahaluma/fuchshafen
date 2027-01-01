// Aufgaben der weiteren Inseln, nach derselben Regel: zuerst die Lösung (sol), daraus die Aufgabe, und ein Prüfer, der sol nicht kennt.
// Jede Art hat fünf Stufen, im Code 0 bis 4.
import { PRUEFER, gebaut, int, pickOf, sum } from './aufgaben.js';
const ok = d => ({ ok: d === 0, diff: d });
const ja = b => ({ ok: !!b, diff: b ? 0 : 1 });
export const mische = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Trägt Erzeuger und Prüfer einer Art ein. */
export const MACH = {};
const art = (k, build, check) => { PRUEFER[k] = check; MACH[k] = (l, r = Math.random) => gebaut(k, () => build(l, r)); };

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
/** Beet mit a Reihen zu b Pflanzen. Antwort: [Zahl]. */
art('beet', (l, r) => {
  const a = [int(r, 2, 4), pickOf(r, [2, 5, 10, 3, 4]), int(r, 3, 9), int(r, 3, 9), int(r, 3, 8)][l], b = [int(r, 2, 5), int(r, 2, 9), int(r, 4, 9), int(r, 2, 9), int(r, 12, 19)][l]; return { a, b, p: a * b, luecke: l === 3, sol: [l === 3 ? b : a * b] };
}, (q, [x]) => ok(q.luecke ? q.a * x - q.p : x - q.a * q.b));
/** Gerecht teilen. hand: Stück für Stück verteilen, Antwort: Anzahl je Tier. Sonst Zahlen: [je Tier, Rest]. */
const verteilt = (q, a) => ja(a.length === q.k && sum(a) === q.n && a.every(v => v === a[0]));
art('teilen', (l, r) => { const k = [int(r, 2, 3), int(r, 3, 4), int(r, 2, 9), int(r, 2, 6), int(r, 3, 8)][l], s = [int(r, 2, 3), int(r, 2, 4), int(r, 3, 9), int(r, 2, 8), int(r, 11, 24)][l], rest = l === 3 ? int(r, 1, k - 1) : 0; return { n: k * s + rest, k, hand: l < 2, rest: l === 3, sol: l < 2 ? Array(k).fill(s) : l === 3 ? [s, rest] : [s] }; },
  (q, a) => q.hand ? verteilt(q, a) : ja(a[0] * q.k + (a[1] || 0) === q.n && (a[1] || 0) < q.k));
/** Zahlenwert legen: Stücke, die zusammen genau ziel ergeben. Gilt für Geld, Längen, Gewichte und Liter. */
const legen = (q, a) => ok(sum(a) - q.ziel), lege = (r, teile, n) => Array.from({ length: n }, () => pickOf(r, teile)).sort((a, b) => b - a);
art('markt', (l, r) => {
  if (l === 3) { const back = lege(r, [1, 2, 5, 10], int(r, 2, 4)), z = sum(back), give = z < 18 ? pickOf(r, [20, 50]) : pickOf(r, [50, 100]); return { teile: [100, 200, 500, 1000, 2000], ziel: z * 100, preis: (give - z) * 100, gibt: give * 100, sol: back.map(v => v * 100) }; }
  const teile = [[100, 200, 500], [100, 200, 500, 1000, 2000], [100, 200, 500, 1000, 2000, 5000], , [5, 10, 20, 50, 100, 200]][l], sol = lege(r, teile, int(r, 2, 3 + (l > 1))); return { teile, ziel: sum(sol), preis: sum(sol), sol };
}, legen);
/** Entdeckerort: n Pflanzen in gleich lange Reihen. Welche Reihenzahlen gehen auf? */
export const BEETE = [6, 7, 12], teiler = n => Array.from({ length: n }, (_, i) => i + 1).filter(k => n % k === 0);

/* ---------- Spiegelinsel ---------- */
/** Ganzes Bild g mit fest vorgegebenen Feldern (fest). Antwort: das ganze Bild, symmetrisch zu allen Achsen. */
art('spiegel', (l, r) => {
  const [w, h, n, farben, quer, hoch] = [[2, 2, 2, 1, 1, 0], [2, 3, 3, 2, 1, 0], [3, 4, 5, 3, 1, 0], [5, 2, 5, 3, 0, 1], [3, 2, 3, 3, 1, 1]][l], W = quer ? w * 2 : w, H = hoch ? h * 2 : h, cells = mische(Array.from({ length: w * h }, (_, i) => i), r).slice(0, n), q = Array.from({ length: h }, () => Array(w).fill(0)); cells.forEach(i => { q[Math.floor(i / w)][i % w] = int(r, 1, farben); });
  const sol = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => q[hoch && y >= h ? H - 1 - y : y][quer && x >= w ? W - 1 - x : x])), fest = sol.map((row, y) => row.map((_, x) => x < w && y < h)); return { w: W, h: H, quer: !!quer, hoch: !!hoch, farben, fest, g: sol.map((row, y) => row.map((v, x) => fest[y][x] ? v : 0)), sol };
}, (q, a) => ja(a.every((row, y) => row.every((v, x) => (!q.fest[y][x] || v === q.g[y][x]) && (!q.quer || v === row[q.w - 1 - x]) && (!q.hoch || v === a[q.h - 1 - y][x])))));
/** Muster. Bilder wiederholen sich nach p Plätzen, Zahlen folgen einer Regel: mal m, dann der Reihe nach plus d. */
const folgt = (q, s) => q.p ? s.every((v, i) => i < q.p || v === s[i - q.p]) : s.every((v, i) => !i || v === s[i - 1] * q.m + q.d[(i - 1) % q.d.length] + (q.inc || 0) * (i - 1));
art('muster', (l, r) => {
  if (l < 3) { const f = mische([0, 1, 2, 3], r), base = [[f[0], f[1]], pickOf(r, [[f[0], f[0], f[1]], [f[0], f[1], f[1]], [f[0], f[1], f[2]]]), pickOf(r, [[f[0], f[1], f[2], f[1]], [f[0], f[0], f[1], f[2]], [f[0], f[1], f[2]]])][l], n = [6, 8, 9][l], sol = Array.from({ length: n }, (_, i) => base[i % base.length]), gaps = l < 2 ? [n - 2, n - 1].slice(l ? 0 : 1) : [int(r, 4, 5), int(r, 6, 7)]; return { p: base.length, seq: sol.map((v, i) => gaps.includes(i) ? null : v), wahl: [...new Set([...base, f[3], f[2]])].sort(), sol }; }
  const q = l === 3 ? { m: 1, d: [pickOf(r, [2, 3, 4, 5, 10, -2, -3])] } : pickOf(r, [{ m: 2, d: [0] }, { m: 1, d: [3], inc: 2 }, { m: 1, d: [1], inc: 1 }, { m: 1, d: [5, -2] }, { m: 1, d: [2, 4] }]), a = l === 3 ? (q.d[0] < 0 ? int(r, 20, 30) : int(r, 1, 9)) : q.inc ? 1 : int(r, 1, 4), sol = [a]; while (sol.length < 6) { const i = sol.length; sol.push(sol[i - 1] * q.m + q.d[(i - 1) % q.d.length] + (q.inc || 0) * (i - 1)); }
  const gaps = l === 3 ? [int(r, 3, 4), 5] : [4, 5], right = gaps.map(i => sol[i]); return { ...q, zahl: true, seq: sol.map((v, i) => gaps.includes(i) ? null : v), wahl: [...new Set([...right, ...mische([right[0] + 1, right[1] - 1, right[1] + 2, right[0] - 1, right[1] + 1].filter(v => v > 0 && !right.includes(v)), r).slice(0, 2)])].sort((a, b) => a - b), sol };
}, (q, s) => ja(s.length === q.seq.length && s.every((v, i) => v !== null && (q.seq[i] === null || q.seq[i] === v)) && folgt(q, s)));
/** Formen mit Zahl der Ecken und rechten Winkeln. */
export const FORM = { kreis: [0, 0], dreieck: [3, 0], rdreieck: [3, 1], quadrat: [4, 4], rechteck: [4, 4], raute: [4, 0], trapez: [4, 0], fuenfeck: [5, 0], sechseck: [6, 0] };
export const passt = (w, k) => w.k ? k === w.k : w.ecken !== undefined ? FORM[k][0] === w.ecken : FORM[k][1] > 0;
art('form', (l, r) => {
  const all = [['kreis', 'dreieck', 'quadrat'], ['kreis', 'dreieck', 'quadrat', 'rechteck'], ['dreieck', 'rdreieck', 'quadrat', 'rechteck', 'raute', 'kreis'], Object.keys(FORM), Object.keys(FORM)][l], want = l < 2 ? { k: pickOf(r, ['kreis', 'dreieck', 'quadrat']) } : l === 2 ? { ecken: pickOf(r, [3, 4]) } : l === 3 ? { ecken: pickOf(r, [3, 4, 5, 6]) } : { recht: true }, yes = all.filter(k => passt(want, k)), no = all.filter(k => !passt(want, k)), n = [2, 3, 4, 4, 4][l], m = [3, 4, 5, 5, 5][l];
  const list = mische([...Array.from({ length: n }, () => pickOf(r, yes)), ...Array.from({ length: m }, () => pickOf(r, no))], r).map(k => ({ k, rot: l ? int(r, 0, 7) * 22.5 : 0, s: l ? pickOf(r, [.7, .85, 1]) : 1, c: int(r, 0, 5) })); return { want, list, sol: list.flatMap((f, i) => passt(want, f.k) ? [i] : []) };
}, (q, a) => ja(q.list.every((f, i) => passt(q.want, f.k) === a.includes(i))));

/** Entdeckerort: Spiegelachsen. Ecken der Form um die Mitte, Winkel in Grad. */
const eck = (n, r, a0) => Array.from({ length: n }, (_, i) => { const a = (a0 + i * 360 / n) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; });
const SCHRAEG = Math.atan2(2, 3) * 180 / Math.PI;
export const ACHSEN = [{ p: [[-.9, -.6], [.9, -.6], [.9, .6], [-.9, .6]], w: [0, SCHRAEG, 60, 90, 120, 180 - SCHRAEG] }, { p: eck(3, 1, -90), w: [0, 30, 60, 90, 120, 150] }, { p: eck(4, 1, 45), w: [0, 20, 45, 70, 90, 110, 135, 160] }];
/** Liegt die Form nach dem Falten an dieser Linie genau auf sich selbst? */
export const achse = (p, grad) => { const a = grad * Math.PI / 90, c = Math.cos(a), s = Math.sin(a); return p.every(([x, y]) => p.some(([u, v]) => Math.hypot(u - (x * c + y * s), v - (x * s - y * c)) < .01)); };

export const NEU = Object.keys(MACH);
