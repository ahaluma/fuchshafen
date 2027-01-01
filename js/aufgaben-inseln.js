// Aufgaben der weiteren Inseln, nach derselben Regel: zuerst die Lösung (sol), daraus die Aufgabe, und ein Prüfer, der sol nicht kennt.
// Jede Art hat fünf Stufen, im Code 0 bis 4.
import { PRUEFER, gebaut, int, pickOf, same, sum } from './aufgaben.js';
const ok = diff => ({ ok: diff === 0, diff }), ja = b => ({ ok: !!b, diff: b ? 0 : 1 });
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
/** Halbschriftlich malnehmen: Teilprodukte und Summe. */
export const malTeile = q => q.zehner ? [[q.a - q.a % 10, q.b - q.b % 10], [q.a - q.a % 10, q.b % 10], [q.a % 10, q.b - q.b % 10], [q.a % 10, q.b % 10]] : [100, 10, 1].map(s => Math.floor(q.a / s) % 10 * s).filter(Boolean).map(v => [v, q.b]);
art('mal', (l, r) => { const a = [int(r, 1, 1) * 10 + int(r, 1, 9), int(r, 2, 5) * 10 + int(r, 1, 9), int(r, 5, 9) * 10 + int(r, 2, 9), int(r, 1, 6) * 100 + int(r, 1, 9) * 10 + int(r, 1, 9), int(r, 1, 4) * 10 + int(r, 2, 9)][l], b = [int(r, 2, 5), int(r, 2, 5), int(r, 3, 9), int(r, 2, 8), int(r, 1, 3) * 10 + int(r, 2, 9)][l], q = { a, b, zehner: l === 4 }, t = malTeile(q).map(([x, y]) => x * y); return { ...q, sol: [...t, sum(t)] }; },
  (q, a) => ja(malTeile(q).every(([x, y], i) => a[i] === x * y) && a.at(-1) === q.a * q.b && a.length === malTeile(q).length + 1));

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
const passt = (w, k) => w.k ? k === w.k : w.ecken !== undefined ? FORM[k][0] === w.ecken : FORM[k][1] > 0;
art('form', (l, r) => {
  const all = [['kreis', 'dreieck', 'quadrat'], ['kreis', 'dreieck', 'quadrat', 'rechteck'], ['dreieck', 'rdreieck', 'quadrat', 'rechteck', 'raute', 'kreis'], Object.keys(FORM), Object.keys(FORM)][l], want = l < 2 ? { k: pickOf(r, all) } : l === 2 ? { ecken: pickOf(r, [3, 4]) } : l === 3 ? { ecken: pickOf(r, [3, 4, 5, 6]) } : { recht: true }, yes = all.filter(k => passt(want, k)), no = all.filter(k => !passt(want, k)), n = [2, 3, 4, 4, 4][l], m = [3, 4, 5, 5, 5][l];
  const list = mische([...Array.from({ length: n }, () => pickOf(r, yes)), ...Array.from({ length: m }, () => pickOf(r, no))], r).map(k => ({ k, rot: l ? int(r, 0, 7) * 22.5 : 0, s: l ? pickOf(r, [.7, .85, 1]) : 1, c: int(r, 0, 5) })); return { want, list, sol: list.flatMap((f, i) => passt(want, f.k) ? [i] : []) };
}, (q, a) => ja(q.list.every((f, i) => passt(q.want, f.k) === a.includes(i))));

/* ---------- Bahninsel und Wasserinsel: messen ---------- */
// zeig: wie das Ziel geschrieben steht. Alle Werte in der kleinsten Einheit der Aufgabe.
const komma = (v, s, n) => (v / s).toFixed(n).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
const zwei = (v, s, a, b) => [Math.floor(v / s) ? `${Math.floor(v / s)} ${a}` : '', v % s ? `${v % s} ${b}` : ''].filter(Boolean).join(' ');
const messen = (k, stufen) => art(k, (l, r) => { const s = stufen[l], sol = lege(r, s.teile, int(r, ...s.n)), ziel = sum(sol); return { teile: s.teile, ziel, zeig: s.zeig(ziel), name: Object.fromEntries(s.teile.map(v => [v, s.name(v)])), sol }; }, legen);
messen('gleis', [
  { teile: [10, 20, 50], n: [2, 3], zeig: v => `${v} cm`, name: v => `${v} cm` }, { teile: [10, 20, 50, 100], n: [3, 4], zeig: v => zwei(v, 100, 'm', 'cm'), name: v => v === 100 ? '1 m' : `${v} cm` }, { teile: [10, 25, 50, 100], n: [3, 4], zeig: v => `${komma(v, 100, 2)} m`, name: v => v === 100 ? '1 m' : `${v} cm` },
  { teile: [5, 10, 20, 50], n: [3, 4], zeig: v => `${komma(v, 10, 1)} cm`, name: v => v === 50 ? '5 cm' : `${v} mm` }, { teile: [100, 250, 500, 1000], n: [3, 4], zeig: v => `${komma(v, 1000, 3)} km`, name: v => v === 1000 ? '1 km' : `${v} m` }]);
messen('waage', [
  { teile: [1, 2, 5], n: [2, 3], zeig: v => `${v} kg`, name: v => `${v} kg` }, { teile: [50, 100, 200, 500], n: [2, 3], zeig: v => zwei(v, 1000, 'kg', 'g'), name: v => `${v} g` }, { teile: [100, 200, 500, 1000], n: [3, 4], zeig: v => zwei(v, 1000, 'kg', 'g'), name: v => v === 1000 ? '1 kg' : `${v} g` },
  { teile: [50, 200, 500, 1000], n: [3, 4], zeig: v => `${komma(v, 1000, 3)} kg`, name: v => v === 1000 ? '1 kg' : `${v} g` }, { teile: [100, 200, 500, 1000], n: [3, 4], zeig: v => `${komma(v, 1000, 3)} t`, name: v => v === 1000 ? '1 t' : `${v} kg` }]);
const bruch = (v, n) => { const g = Math.floor(v / n), r = v % n, d = (a, b) => b ? d(b, a % b) : a, t = r ? d(r, n) : 1; return `${g ? g + ' ' : ''}${r ? `${r / t}/${n / t} ` : ''}l`; };
messen('becher', [
  { teile: [2, 4], n: [2, 3], zeig: v => bruch(v, 4), name: v => v === 4 ? '1 l' : '1/2 l' }, { teile: [1, 2, 4], n: [2, 3], zeig: v => bruch(v, 4), name: v => ({ 1: '1/4 l', 2: '1/2 l', 4: '1 l' }[v]) }, { teile: [100, 200, 250, 500], n: [2, 3], zeig: v => zwei(v, 1000, 'l', 'ml'), name: v => `${v} ml` },
  { teile: [100, 250, 500, 1000], n: [2, 4], zeig: v => `${komma(v, 1000, 3)} l`, name: v => v === 1000 ? '1 l' : `${v} ml` }, { teile: [1, 2, 4], n: [3, 4], zeig: v => bruch(v, 8), name: v => ({ 1: '1/8 l', 2: '1/4 l', 4: '1/2 l' }[v]) }]);
/** Uhr. Zeiten in Minuten. von und dauer nur auf der letzten Stufe: Wann kommt der Zug an? */
art('uhr', (l, r) => { const step = [60, 30, 15, 5, 5][l], sol = int(r, 1, 12) * 60 + (l === 1 ? 30 : l ? int(r, 1, 60 / step - 1) * step : 0), q = { ziel: sol, step, t: int(r, 1, 11) * 60, sol }; if (l === 4) { q.dauer = int(r, 3, 17) * 5; q.von = (sol - q.dauer + 720) % 720; q.t = q.von - q.von % 5; } if ((q.t - sol) % 720 === 0) q.t = (q.t + 120) % 720; return q; }, (q, t) => ok(((t - (q.dauer ? q.von + q.dauer : q.ziel)) % 720 + 720) % 720));

/* ---------- Krakeninsel ---------- */
/** Beutel [gold, blau]. Gesucht ist einer mit der größten Chance auf Gold. */
art('beutel', (l, r) => {
  for (;;) {
    const b = l === 0 ? mische([[int(r, 2, 4), 0], [0, int(r, 2, 4)], [1, int(r, 2, 3)]], r) : l === 1 ? mische([1, 2, 3, 4, 5], r).slice(0, 3).map(g => [g, 6 - g]) : l === 2 ? (g => mische([1, 2, 3, 4, 5], r).slice(0, 3).map(x => [g, x]))(int(r, 1, 3)) : Array.from({ length: 3 }, () => l === 3 ? [int(r, 1, 4), int(r, 1, 5)] : [int(r, 2, 6), int(r, 2, 6)]), p = b.map(([g, x]) => g / (g + x)), best = Math.max(...p), rest = p.filter(v => v !== best);
    if (rest.length !== 2 || (l === 4 && best - Math.max(...rest) > .2) || (l > 2 && b[p.indexOf(best)][0] === Math.max(...b.map(x => x[0])) && r() < .6)) continue; return { b, sol: p.indexOf(best) };
  }
}, (q, i) => ja(q.b[i] && q.b.every(([g, x]) => q.b[i][0] * (g + x) >= g * (q.b[i][0] + q.b[i][1]))));
/** NIM: abwechselnd 1 bis max Muscheln nehmen, wer die letzte nimmt, gewinnt. Antwort: alle Züge, das Kind beginnt. */
art('nim', (l, r) => { const max = l === 4 ? 3 : 2, runden = [1, int(r, 1, 2), int(r, 2, 3), int(r, 3, 4), int(r, 2, 4)][l], rest = int(r, 1, max), sol = [rest]; for (let i = 0; i < runden; i++) { const o = int(r, 1, max); sol.push(o, max + 1 - o); } return { n: sum(sol), max, klug: [0, .3, .6, 1, 1][l], sol }; }, (q, z) => ja(sum(z) === q.n && z.length % 2 === 1 && z.every(v => v >= 1 && v <= q.max)));
/** Zug des Kraken: mit Plan, wenn er klug ist und kann, sonst irgendwie. */
export const krake = (n, q, r = Math.random) => r() < q.klug && n % (q.max + 1) ? n % (q.max + 1) : int(r, 1, Math.min(q.max, n));
/** Balkendiagramm. je: So viele Fische zählt ein Kästchen. Antwort: Höhe jedes Balkens. */
art('daten', (l, r) => { const k = l ? 4 : 3, je = [1, 1, 1, 2, 10][l], sol = Array.from({ length: k }, () => int(r, 1, [4, 5, 7, 7, 7][l])); return { k, je, zahl: sol.map(v => v * je), zeig: l < 2 ? 'fisch' : l < 4 ? 'strich' : 'zahl', sol }; }, (q, a) => ja(a.length === q.k && a.every((v, i) => v * q.je === q.zahl[i])));

/* ---------- Mehr auf Igel-, Kisten- und Bauinsel ---------- */
/** Glühwürmchen: auf einen Blick. gruppen sind Häufchen, die zusammengehören. */
art('blick', (l, r) => { const g = [[int(r, 1, 3)], [int(r, 2, 5)], [int(r, 3, 6)], [5, int(r, 1, 4)], [10, int(r, 1, 9)]][l], n = sum(g), near = mische([n - 2, n - 1, n + 1, n + 2, n + 3].filter(v => v > 0), r).slice(0, 2); return { g, wahl: [...near, n].sort((a, b) => a - b), sol: n }; }, (q, n) => ok(n - sum(q.g)));
/** Eicheln gerecht verteilen, Stück für Stück. */
art('eichel', (l, r) => { const k = [2, 2, 3, int(r, 2, 3), 4][l], s = [int(r, 1, 2), int(r, 2, 4), int(r, 2, 3), int(r, 3, 4), int(r, 2, 4)][l]; return { n: k * s, k, hand: true, sol: Array(k).fill(s) }; }, verteilt);
/** Stellenwert: Ladung in gemischter Reihenfolge, [Anzahl, Stufenzahl]. Antwort: [Zahl]. */
art('stellen', (l, r) => { const m = [2, 3, 4, 5, 6][l], d = Array.from({ length: m }, (_, i) => i ? int(r, l ? 0 : 1, 9) : int(r, 1, 9)); if (l > 1) d[int(r, 1, m - 1)] = 0; const n = Number(d.join('')), teile = d.map((v, i) => [v, 10 ** (m - 1 - i)]).filter(t => t[0]); return { teile: l ? mische(teile, r) : teile, len: m, sol: [n] }; }, (q, [n]) => ok(n - sum(q.teile.map(([a, b]) => a * b))));
/** Untereinander rechnen. Antwort: Ziffern von rechts nach links. */
export const ausZiffern = a => a.reduce((n, v, i) => n + v * 10 ** i, 0);
art('schrift', (l, r) => {
  const z = (n, lo = 0) => Array.from({ length: n }, (_, i) => int(r, i === 0 ? Math.max(1, lo) : lo, 9)).reduce((a, v) => a * 10 + v, 0), op = l === 2 ? '−' : l < 2 ? '+' : pickOf(r, ['+', '−']), m = [2, 3, 3, 4, 6][l];
  for (;;) { const e = z(m), b = z(m - (l > 2 ? int(r, 0, 1) : 0)), a = op === '+' ? e - b : e + b; if (b < 10 || a < 10 || e < 10 ** (m - 1) || String(a).length > m) continue; if (l === 0 && (a % 10) + (b % 10) > 9) continue; if (l > 0 && (op === '+' ? (a % 10) + (b % 10) < 10 && (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) < 10 : (a % 10) >= (b % 10) && Math.floor(a / 10) % 10 >= Math.floor(b / 10) % 10)) continue; return { a, b, op, len: String(e).length, sol: [...String(e)].reverse().map(Number) }; }
}, (q, a) => ja(a.length === q.len && ausZiffern(a) === (q.op === '+' ? q.a + q.b : q.a - q.b)));
/** Zahlenmauer. Zeile 0 ist oben, jeder Stein ist die Summe der beiden darunter. null sind Lücken, Antwort: die Lücken der Reihe nach. */
export const fuelle = (rows, a) => { let i = 0; return rows.map(row => row.map(v => v === null ? a[i++] : v)); };
art('mauer', (l, r) => {
  const m = l < 3 ? 3 : 4, hi = [4, 9, 12, 9, 60][l], rows = [Array.from({ length: m }, () => int(r, 1, hi))]; while (rows[0].length > 1) rows.unshift(rows[0].slice(1).map((v, i) => v + rows[0][i]));
  // Lücken: unten bekannt, oder auf höheren Stufen so, dass man auch rückwärts rechnen muss. Immer von einer bekannten Nachbarschaft aus lösbar.
  const gap = l < 2 ? (y => y < m - 1) : m === 3 ? ((y, x) => (y === 2 && x !== 1) || y === 0) : ((y, x) => y === 0 || (y === 2 && x === 2) || (y === 3 && x !== 1)); return { rows: rows.map((row, y) => row.map((v, x) => gap(y, x) ? null : v)), sol: rows.flatMap((row, y) => row.filter((_, x) => gap(y, x))) };
}, (q, a) => { const f = fuelle(q.rows, a); return ja(a.length === q.rows.flat().filter(v => v === null).length && f.every((row, y) => y === f.length - 1 || row.every((v, x) => v === f[y + 1][x] + f[y + 1][x + 1]))); });
/** Zaun und Rasen. cells sind die Felder des Grundstücks, frage: 'f' Fläche, 'u' Umfang. Antwort: je Frage eine Zahl. */
export const umfang = cells => cells.reduce((n, [x, y]) => n + Object.values(DIR).filter(([a, b]) => at(cells, x + a, y + b) < 0).length, 0);
art('flaeche', (l, r) => { const w = int(r, ...[[2, 4], [2, 5], [3, 5], [4, 9], [5, 9]][l]), h = int(r, ...[[2, 3], [2, 4], [3, 4], [3, 6], [4, 7]][l]), cut = l === 2 || l === 4 ? [int(r, 1, w - 2), int(r, 1, h - 2)] : null, cells = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!cut || x < w - cut[0] || y >= cut[1]) cells.push([x, y]); const frage = [['f'], ['u'], ['f', 'u'], ['f', 'u'], ['f', 'u']][l]; return { w, h, cut, cells, netz: l < 3, frage, sol: frage.map(f => f === 'f' ? cells.length : 2 * (w + h)) }; },
  (q, a) => ja(a.length === q.frage.length && q.frage.every((f, i) => a[i] === (f === 'f' ? q.cells.length : umfang(q.cells)))));
export const NEU = Object.keys(MACH);
