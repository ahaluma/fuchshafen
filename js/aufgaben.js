// Aufgaben entstehen rückwärts: zuerst die Lösung (sol), daraus die Aufgabe. So hat jede mindestens eine Lösung.
// Der Prüfer (PRUEFER) kennt sol nicht. Er misst nur, ob die Antwort die Aufgabe erfüllt, egal wie sie entstanden ist.
// Kennt weder Bild noch Ton, der Zufall kommt als Parameter.
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const split = n => [Math.floor(n / 10), n % 10];
export const sum = a => a.reduce((x, y) => x + y, 0);
export const pickOf = (r, a) => a[int(r, 0, a.length - 1)];
const ones = n => Array(n).fill(1), asc = a => [...new Set(a)].sort((x, y) => x - y);
/** Lässt sich die Länge n aus diesen Stücken legen? Stücke dürfen mehrmals vorkommen. */
export const canFill = (n, sizes) => n === 0 || (n > 0 && sizes.some(v => canFill(n - v, sizes)));
/** Alle geordneten Zerlegungen von n in Stücke aus sizes. */
export const fills = (n, sizes) => n ? sizes.filter(v => v <= n).flatMap(v => fills(n - v, sizes).map(a => [v, ...a])) : [[]];
export const torque = sum;
export const same = (a, b) => a.length === b.length && a.every((row, y) => row.length === b[y].length && row.every((v, x) => v === b[y][x]));
/** Plan von oben um eine Vierteldrehung nach rechts gedreht. */
export const turned = h => h[0].map((_, x) => h.map(row => row[x]).reverse());

/* ---------- Der Lösungsprüfer ---------- */
const ok = diff => ({ ok: diff === 0, diff });
/** Je Aufgabenart: (Aufgabe, Antwort) -> { ok, diff }. diff > 0 heißt zu viel, diff < 0 zu wenig. */
export const PRUEFER = {
  // Antwort: { z, e } Paletten und lose Kisten. Geladen wird bis goal, das Schild zeigt a + b, am Kai stehen b Kisten.
  cargo: (q, { z, e }) => ok(z * 10 + e - (q.kind === 'fill' ? q.goal : q.kind === 'join' ? q.a + q.b : q.b)),
  // Antwort: Höhen je Feld. Das Haus ist durch Bild oder Plan eindeutig bestimmt.
  /** Zeigt die Vorlage verschiedene Farben, müssen auch sie stimmen: a.t sind die Farben je Turm von unten nach oben. */
  cubes: (q, a) => ({ ok: same(a.h, q.h) && (q.farben < 2 || a.h.every((r, y) => r.every((n, x) => Array.from({ length: n }, (_, z) => z).every(z => a.t[y][x][z] === z % 3)))), diff: sum(a.h.flat()) - sum(q.h.flat()) }),
  // Antwort: alle Bretter über dem Bach in beliebiger Aufteilung
  bach: (q, laid) => ok(sum(laid) - q.n),
  bruecken: (q, laid) => ok(sum(laid) - q.n),
  hase: (q, n) => ok(n - q.n),
  // Antwort: alles auf der rechten Seite, Hauptsache gleich schwer
  floss: (q, right) => ok(sum(right) - sum(q.left)),
  // Antwort: die Plätze der Frösche rechts. Alle k Frösche müssen mitfahren, jeder auf einem eigenen Platz.
  hebel: (q, seats) => { const diff = torque(seats) - torque(q.left); return { ok: !diff && seats.length === q.k && new Set(seats).size === q.k && seats.every(d => d >= 1 && d <= 4), diff }; },
};
export const pruefe = (kind, q, antwort) => PRUEFER[kind](q, antwort);
/** Letzte Sicherung: Eine Aufgabe geht erst an das Kind, wenn der Prüfer ihre eigene Lösung annimmt. */
export function gebaut(kind, build) { for (let i = 0; i < 20; i++) { const q = build(); if (pruefe(kind, q, q.sol).ok) return q; } throw new Error(`Aufgabe ohne Lösung: ${kind}`); }

/* ---------- Kistenlager ---------- */
export const CARGO_MAX = 4, CUBE_MAX = 4; // Stufen beginnen im Code bei 0
const ze = n => { const [z, e] = split(n); return { z, e }; };
/**
 * kind 'fill': laden, bis `goal` Kisten auf dem Schiff sind. `start` stehen schon da, `pallets` sagt, ob es ganze Paletten gibt.
 * kind 'join': a liegt auf dem Schiff, b kommt dazu. Zuerst das Schild einstellen, dann hebt der Kran.
 * kind 'give': von a Kisten b herausgeben, dafür muss eine Palette geöffnet werden.
 */
export const cargo = (l, r = Math.random) => gebaut('cargo', () => {
  if (l < 2) { // Lösung: die fertige Ladung. Auf Stufe 1 fehlen davon noch ein paar Kisten.
    const sol = l ? { z: int(r, 2, 6), e: int(r, 1, 7) } : ze(int(r, 11, 16)), goal = sol.z * 10 + sol.e; return { kind: 'fill', goal, start: l ? 0 : goal - int(r, 3, 6), pallets: !!l, sol };
  }
  if (l < 4) { // Lösung: die Summe. Sie wird in zwei Ladungen zerlegt, auf Stufe 4 mit Übertrag.
    const c = l === 3 ? 1 : 0, sol = { z: int(r, 2, 7), e: c ? int(r, 1, 8) : int(r, 2, 9) }, e = c ? int(r, Math.max(4, sol.e + 1), 9) : int(r, 1, Math.min(6, sol.e - 1)), t = int(r, Math.max(1, sol.z - 3 - c), Math.min(4, sol.z - 1)), goal = sol.z * 10 + sol.e, a = t * 10 + e;
    return { kind: 'join', a, b: goal - a, goal, sol };
  }
  // Lösung: was am Kai steht. Dazu kommt der Rest auf dem Schiff, die Einer zusammen über zehn.
  const sol = { z: int(r, 0, 2), e: int(r, 2, 9) }, b = sol.z * 10 + sol.e, goal = int(r, sol.z ? 0 : 1, 4 - sol.z) * 10 + int(r, 11 - sol.e, Math.min(9, 15 - sol.e)); return { kind: 'give', a: b + goal, b, goal, sol };
});
/** Zehn lose Kisten werden eine Palette. */
export const bundle = d => { while (d.e >= 10) { d.e -= 10; d.z++; } return d; };

/* ---------- Würfelhaus ---------- */
const SIZE = [[2, 2, 1], [2, 2, 2], [3, 2, 3], [3, 3, 3], [3, 3, 3]];
/** Zuerst steht das Haus, dann wird es als Bild oder Plan gezeigt. Zeile 0 liegt hinten. Nach vorne wird es nie höher, damit kein Würfel verdeckt ist. */
export const cubes = (l, r = Math.random) => gebaut('cubes', () => {
  const [w, d, top] = SIZE[l];
  for (;;) {
    const h = Array.from({ length: d }, () => Array(w).fill(0));
    for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) { const lim = Math.min(top, y ? h[y - 1][x] : top, x ? h[y][x - 1] : top); h[y][x] = int(r, !x && !y ? top : 0, lim); }
    const n = sum(h.flat()), lo = [2, 3, 6, 9, 9][l], hi = [4, 7, 12, 18, 18][l];
    // Ab Stufe 4 steht statt des Bildes ein Plan von oben mit Zahlen, auf Stufe 5 dreht er sich
    // farben: So viele Farben zeigt das Bild, jedes Stockwerk hat seine eigene. Ein Zahlenplan zeigt keine.
    if (n >= lo && n <= hi) return { w, d, h, n, top, plan: l >= 3 ? 'zahlen' : 'bild', farben: l >= 3 ? 0 : Math.min(3, Math.max(...h.flat())), turn: l === 4 ? 1 : 0, sol: { h: h.map(row => [...row]), t: h.map(row => row.map(n => Array.from({ length: n }, (_, z) => z % 3))) } };
  }
});

/* ---------- Igelinsel ---------- */
export const IGEL_MAX = 4;
/** Bach. Lösung: die fertige Brücke. Die Lücke ist so lang wie sie, start liegt davon schon, die Auswahl bekommt falsche Bretter dazu. */
export const bach = (l, r = Math.random) => gebaut('bach', () => {
  const task = (sol, start, sizes) => ({ n: sum(sol), sizes: asc([...sizes, ...sol.slice(start)]), start: sol.slice(0, start), sol });
  if (l === 0) { const n = int(r, 2, 4); return task([n], 0, [n - 1 || 3, n + 1 + int(r, 0, 1)]); }
  if (l === 1) { const b = int(r, 1, 4); return task([int(r, Math.max(1, 3 - b), 5 - b), b], 1, [1, 2, 3, 4]); }
  if (l === 2) return task(pickOf(r, fills(5, [1, 2, 3, 4]).filter(a => a.length < 4)), 0, [int(r, 1, 4)]);
  if (l === 3) return task(pickOf(r, fills(int(r, 6, 9), [2, 3, 4, 5]).filter(a => a.length < 4)), 0, [2, 3, 4, 5]);
  const b = int(r, 2, 8); return task([10 - b, b], 1, [b - 1, b + 1, int(r, 1, 9)]);
});
/** Kaninchen. Lösung: so viele Möhren wie Kaninchen. show 'da' alle zu sehen, 'kurz' nur einen Moment, 'zahl' nur die Ziffer am Schild. */
export const hase = (l, r = Math.random) => gebaut('hase', () => {
  const sol = int(r, ...[[1, 3], [3, 6], [2, 5], [4, 9], [6, 10]][l]); return { n: sol, start: l === 4 ? int(r, 2, sol - 1) : 0, show: ['da', 'da', 'kurz', 'zahl', 'zahl'][l], sol };
});
/** Floß. Lösung: die rechte Seite. Die linke wird genauso schwer gemacht. live zeigt das Kippen sofort, sonst erst nach dem Haken. */
export const floss = (l, r = Math.random) => gebaut('floss', () => {
  if (l < 3) { const n = int(r, ...[[1, 3], [3, 6], [4, 7]][l]); return { left: ones(n), start: l === 2 ? ones(int(r, 1, n - 1)) : [], sizes: [1], live: l === 0, sol: ones(n) }; }
  if (l === 3) { const sol = pickOf(r, fills(int(r, 4, 7), [1, 2, 3]).filter(a => a.length < 5)); return { left: [sum(sol)], start: [], sizes: [1, 2, 3], blocks: true, live: false, sol }; }
  const sol = pickOf(r, fills(int(r, 4, 10), [1, 2, 3, 4, 5]).filter(a => a.length > 1 && a.length < 4)), n = sum(sol), a = int(r, Math.max(2, n - 5), Math.min(5, n - 2)); return { left: [a, n - a], start: [sol[0]], sizes: [1, 2, 3, 4, 5], blocks: true, live: false, sol };
});
/** Entdeckerort Bach: So viele verschiedene Brücken gibt es für die Länge n, die Reihenfolge zählt. */
export const ways = n => 2 ** (n - 1), bridgeKey = a => a.join('');
/** Entdeckerort Floß: Plätze der Frösche links, k Frösche für rechts, jeder auf einem eigenen Platz. */
export const HEBEL = [{ left: [1, 1], k: 1, sol: [2] }, { left: [2, 2], k: 1, sol: [4] }, { left: [1, 1, 1], k: 1, sol: [3] }, { left: [4], k: 2, sol: [1, 3] }, { left: [2, 3], k: 2, sol: [1, 4] }];
const PAARE = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
/** Lösung: zwei Plätze rechts. Links kommen ein bis drei Frösche mit derselben Wirkung hin. */
export const hebelRandom = (r = Math.random) => gebaut('hebel', () => { const sol = pickOf(r, PAARE); return { left: pickOf(r, fills(torque(sol), [1, 2, 3, 4]).filter(a => a.length < 4 && [...a].sort().join() !== sol.join())).sort(), k: 2, sol }; });
/** Alle richtigen Plätze, damit die Hand vom jetzigen Stand aus weiterhilft und keinen eigenen Weg verwirft. */
export const hebelWege = q => (q.k === 1 ? [[1], [2], [3], [4]] : PAARE).filter(s => pruefe('hebel', q, s).ok);
