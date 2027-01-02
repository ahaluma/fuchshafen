// Erzeuger aus Fuchsinseln: Garten, Tiere, Schmetterling, Marktstand, Muster, Formen im Weg. Reine Logik ohne Bild und Ton.
// level zählt hier die feineren Stufen von Fuchsinseln. Welche davon zu welcher Stufe in Fuchshafen gehören, steht in aufgaben-inseln.js.
import { int, pickOf as pick } from './aufgaben.js';
export const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Garten und Tiere ---------- */
/** Garten: `n` Samen, das Beet darf höchstens `rows` × `cols` groß sein. `fit` sagt, wie viele Felder in guter Größe auf den Bildschirm passen. */
export function garden(level, r = Math.random, fit = { rows: 12, cols: 12 }) {
  const make = (rows, cols, live, a, b) => ({ rows, cols, live, n: a * b, fixed: 0 }), most = (n, k) => Math.min(n, Math.max(6, fit[k])), R = most(12, 'rows'), C = most(12, 'cols');
  // Zählbeete: Blume für Blume in Reihen zu fünf, die letzte Reihe darf kürzer sein.
  const count = (rows, n) => ({ rows, cols: 5, live: true, n, fixed: 0, count: true });
  switch (level) {
    case 0: return count(1, int(r, 1, 3));
    case 1: return count(1, int(r, 2, 5));
    case 2: return count(2, int(r, 4, 10));
    case 3: return count(4, int(r, 11, 20));
    case 4: return { ...make(2, 5, true, 2, int(r, 1, 5)), fixed: 2 };
    case 5: return make(3, 5, true, ...pick(r, [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4]]));
    case 6: return make(4, 5, true, ...pick(r, [[2, 4], [2, 5], [3, 3], [3, 4], [3, 5], [4, 4]]));
    case 7: return make(5, 6, false, ...pick(r, [[2, 4], [3, 3], [2, 5], [3, 4], [3, 5], [4, 4], [4, 5], [5, 5]]));
    case 8: { const a = int(r, 2, 6), b = int(r, a === 2 ? 5 : 3, Math.min(8, C)); return make(6, Math.min(8, C), false, a, b); }
    case 9: return make(Math.min(10, R), Math.min(10, C), false, int(r, 3, Math.min(9, R)), int(r, 4, Math.min(10, C)));
    case 10: { const a = int(r, 3, Math.min(9, R)); return { ...make(a, Math.min(10, C), false, a, int(r, 3, Math.min(10, C))), fixed: a }; }
    default: return make(R, C, false, int(r, 4, R), int(r, 6, C));
  }
}
/** So viele Felder hat ein Beet bis Reihe `a` und Spalte `b`. Im Zählbeet ist das die Stelle der letzten Blume, sonst die Ecke eines Rechtecks. */
export const gardenArea = (g, a, b) => !(a * b) ? 0 : g.count ? (a - 1) * g.cols + b : a * b;
export const gardenOk = (g, a, b) => gardenArea(g, a, b) === g.n && a <= g.rows && b <= g.cols && (!g.fixed || a === g.fixed);
/** Wie viele Samen nach `time` Sekunden schon im Beet liegen, und wie viele dann noch im Sack sind. */
export const sown = (area, time) => Math.max(0, Math.min(area, Math.ceil(time * area * 2)));
export const seedsLeft = (n, out) => Math.max(0, n - out);

/** Tiere: `n` Kirschen gerecht an `k` Tiere. Ab Stufe 3 verteilt das Kind Runde für Runde eine Handvoll an jedes Tier, `choices` sind die Größen. */
export function animals(level, r = Math.random) {
  if (level <= 2) {
    const [k, q] = level === 0 ? [2, int(r, 1, 2)] : level === 1 ? pick(r, [[2, 3], [2, 4], [3, 1], [3, 2]]) : pick(r, [[3, 2], [3, 3], [3, 4], [4, 2], [4, 3]]);
    return { k, n: k * q, q, rest: 0, portion: false, choices: [] };
  }
  const k = level === 3 ? int(r, 2, 5) : int(r, 3, 9);
  const q = level === 3 ? int(r, 2, 5) : level < 6 ? int(r, 3, 10) : int(r, 11, 25);
  const rest = level >= 5 ? int(r, 1, k - 1) : 0;
  return { k, n: k * q + rest, q, rest, portion: true, choices: HANDS.filter(v => v <= q) };
}
/** So viele Kirschen passen in eine Handvoll. */
export const HANDS = [1, 2, 5, 10];
/** So wenige Runden reichen, damit jedes Tier `q` Kirschen bekommt. */
export const rounds = q => [...HANDS].reverse().reduce((n, v) => { const k = Math.floor(q / v); q -= k * v; return n + k; }, 0);

/* ---------- Schmetterling ---------- */
/** Kachel im Schmetterling: c = Farbe, k = 0 voll oder 1 bis 4 für die gefüllte Ecke oben links, oben rechts, unten rechts, unten links. */
export const sameTile = (a, b) => a.c === b.c && a.k === b.k;
export const flipX = t => ({ c: t.c, k: [0, 2, 1, 4, 3][t.k] }), flipY = t => ({ c: t.c, k: [0, 4, 3, 2, 1][t.k] });
/** Schmetterling: `cells` ist das fertige Bild, `blanks` sind die leeren Felder. axis x = links und rechts, y = oben und unten, xy = beides. */
export function wings(level, r = Math.random) {
  // Zeilen und Spalten des vorgegebenen Teils, Farben, Zahl der Ecken-Kacheln, Achse, leere Felder (0 = der ganze zweite Flügel), falsche Kacheln
  const [q, p, colors, wedges, axis, holes, extra] = [[1, 2, 2, 0, 'x', 0, 0], [2, 2, 3, 0, 'x', 0, 0], [1, 2, 3, 1, 'x', 0, 1], [2, 2, 3, 2, 'x', 0, 1], [3, 2, 3, 0, 'x', 0, 1], [3, 2, 3, 3, 'x', 0, 1], [3, 3, 3, 4, 'x', 6, 1], [2, 3, 3, 3, 'y', 0, 1], [2, 2, 3, 1, 'xy', 5, 1], [2, 3, 4, 3, 'xy', 7, 1]][level];
  for (;;) {
    const part = Array.from({ length: q * p }, () => ({ c: int(r, 0, colors - 1), k: 0 })); for (const i of shuffle(r, part.map((_, i) => i)).slice(0, wedges)) part[i].k = int(r, 1, 4);
    const lines = axis === 'y' ? Array.from({ length: p }, (_, c) => part.filter((_, i) => i % p === c)) : Array.from({ length: q }, (_, k) => part.slice(k * p, k * p + p));
    if (lines.some(l => l.every(t => sameTile(t, l[0])))) continue; // sonst sähe Abschreiben genauso aus wie Spiegeln
    const dx = axis !== 'y', dy = axis !== 'x', rows = dy ? 2 * q : q, cols = dx ? 2 * p : p, cells = [], other = [];
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const y = i >= q, x = j >= p; let t = part[(y ? rows - 1 - i : i) * p + (x ? cols - 1 - j : j)]; if (x) t = flipX(t); if (y) t = flipY(t); cells.push(t); if (x || y) other.push(i * cols + j); }
    const blanks = (holes ? shuffle(r, other).slice(0, holes) : other).sort((a, b) => a - b), need = blanks.map(i => cells[i]), wrong = need.filter(t => t.k).flatMap(t => [flipX(t), flipY(t)]).concat(need.map(t => ({ c: (t.c + 1) % colors, k: t.k }))).filter(t => !need.some(n => sameTile(n, t)));
    if (wrong.length < extra) continue; return { rows, cols, axis, cells, blanks, choices: shuffle(r, [...need, ...wrong.slice(0, extra)]) };
  }
}

/* ---------- Marktstand ---------- */
/** Marktstand: `goods` sind die Waren mit Preis `p` und Anzahl `n`. Das Kind legt Münzen aus `coins`, bis `goal` erreicht ist. Mit `paid` hat ein Tier schon bezahlt, und `goal` ist das Rückgeld.
 * Ab Stufe 6 (`cent`) zählt alles in kleinen Münzen, 100 davon sind ein Taler. So bleibt jede Rechnung ganzzahlig. */
export function market(level, r = Math.random) {
  const one = p => [{ p, n: 1 }], tens = (a, b) => 10 * int(r, a, b); let goods, coins, paid = 0;
  switch (level) {
    case 0: goods = one(int(r, 2, 10)); coins = [1, 2, 5]; break;
    case 1: goods = one(int(r, 8, 20)); coins = [1, 2, 5, 10]; break;
    case 2: { const n = int(r, 7, 20), a = int(r, 2, n - 2); goods = [...one(a), ...one(n - a)]; coins = [1, 2, 5, 10]; break; }
    case 3: goods = one(int(r, 21, 99)); coins = [1, 2, 5, 10, 20, 50]; break;
    case 4: paid = pick(r, [10, 20, 20]); goods = one(paid === 10 ? int(r, 3, 9) : int(r, 8, 19)); coins = [1, 2, 5, 10]; break;
    case 5: paid = pick(r, [50, 100]); goods = one(paid - int(r, 3, 48)); coins = [1, 2, 5, 10, 20]; break;
    // Kleine Münzen: ab hier in Hundertsteln eines Talers
    case 6: goods = one(r() < .2 ? 100 : 5 * int(r, 5, 19)); coins = [5, 10, 20, 50]; break;
    case 7: goods = one(tens(11, 99)); coins = [10, 20, 50, 100, 200, 500]; break;
    case 8: { const a = tens(6, 45), b = tens(6, 45); goods = [...one(a), ...one(b)]; paid = a + b < 450 ? 500 : 1000; coins = [10, 20, 50, 100, 200, 500]; break; }
    default: { const n = int(r, 2, 4); goods = [{ p: 5 * int(r, 11, n === 4 ? 49 : 60), n }]; coins = [5, 10, 20, 50, 100, 200, 500]; }
  }
  const price = goods.reduce((a, g) => a + g.p * g.n, 0); return { goods, price, paid, goal: paid ? paid - price : price, coins, cent: level >= 6 };
}
/** Mit so wenigen Münzen lässt sich `v` legen. */
export const fewest = (coins, v) => [...coins].reverse().reduce((n, c) => { const k = Math.floor(v / c); v -= k * c; return n + k; }, 0);
/** Die größte Münze, die noch passt. Weil die kleinste immer aufgeht, führt kein angenommener Schritt in eine Sackgasse. */
export const nextCoin = (coins, rest) => coins.findLast(c => c <= rest) ?? null;

/* ---------- Muster ---------- */
/** Bilder auf den Steinen. Ein Bild ist die Zahl 10 * Form + Farbe, damit ein Stein wie bei den Hüpfsteinen genau einen Wert hat. */
export const PICTURES = ['circle', 'square', 'triangle', 'star', 'heart'];
const periodic = (seq, q) => seq.every((v, i) => i < q || v === seq[i - q]);
/** Folgt die Reihe einer Regel, die sich nach höchstens `p` Steinen wiederholt? Form und Farbe dürfen sich unabhängig wiederholen. */
export const follows = (seq, p) => [v => Math.floor(v / 10), v => v % 10].every(f => Array.from({ length: p }, (_, q) => q + 1).some(q => periodic(seq.map(f), q)));
/** Alle Arten, die Lücken mit Werten aus `choices` zu füllen, bei denen die Reihe einer Regel folgt. */
export function patternWays({ seq, missing, choices, p }) {
  const values = [...new Set(choices)], ways = [], go = (s, k) => { if (k === missing.length) { if (follows(s, p)) ways.push(s); return; } for (const v of values) go(s.map((o, i) => i === missing[k] ? v : o), k + 1); };
  go(seq, 0); return ways;
}
/**
 * Alle Antworten, die ein Kind gut begründen kann: Die sichtbaren Steine wiederholen sich nach q Steinen, und jede Lücke hat einen sichtbaren Stein als Vorbild.
 * Auch längere Muster zählen, solange sich mindestens zwei Steine wiederholen.
 */
export function readings({ seq, missing, choices }) {
  const n = seq.length, fill = f => {
    const all = [];
    for (let q = 1; q <= n - 2; q++) {
      const seen = Array.from({ length: q }, () => new Set()); seq.forEach((v, i) => { if (!missing.includes(i)) seen[i % q].add(f(v)); });
      if (seen.every(s => s.size < 2) && missing.every(i => seen[i % q].size)) all.push(missing.map(i => [...seen[i % q]][0]));
    }
    return all;
  };
  const ways = new Set(); for (const a of fill(v => Math.floor(v / 10))) for (const b of fill(v => v % 10)) { const w = a.map((v, k) => 10 * v + b[k]); if (w.every(v => choices.includes(v))) ways.add(w.join()); }
  return [...ways].map(w => w.split(',').map(Number));
}
/** Muster auf den Hüpfsteinen: `seq` wiederholt sich nach `p` Steinen, an den Stellen `missing` fehlt ein Bild. Es gibt immer genau eine Lösung. */
export function pattern(level, r = Math.random) {
  // Grundmuster (null: Form und Farbe laufen getrennt), Länge, Lücken, fehlt der letzte Stein?, falsche Steine
  const [units, n, gaps, last, extra] = [[['AB'], 6, 1, true, 1], [['AB'], 6, 1, false, 2], [['ABC'], 6, 1, true, 2], [['AAB', 'ABB'], 6, 1, false, 2], [['ABC', 'AABB'], 7, 1, false, 2], [['AAB', 'ABB', 'ABC', 'AABB'], 7, 2, false, 2], [['ABAC', 'ABBC', 'AABC'], 7, 2, false, 2], [null, 7, 2, false, 2]][level];
  for (;;) {
    const f = shuffle(r, [0, 1, 2, 3, 4]), c = shuffle(r, [0, 1, 2, 3, 4]), unit = units && pick(r, units), p = unit ? unit.length : 3;
    const seq = Array.from({ length: n }, (_, i) => unit ? 11 * f['ABC'.indexOf(unit[i % p])] : 10 * f[i % 2] + c[i % 3]), missing = last ? [n - 1] : shuffle(r, Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, gaps).sort();
    const need = missing.map(i => seq[i]), near = shuffle(r, [...new Set(seq)]), more = unit ? shuffle(r, [0, 1, 2, 3, 4].map(v => 11 * v)) : [], wrong = [...new Set([...near, ...more])].filter(v => !need.includes(v)).slice(0, extra);
    const t = { seq, missing, choices: shuffle(r, [...need, ...wrong]), p }; if (wrong.length === extra && patternWays(t).length === 1 && readings(t).length === 1) return t;
  }
}

/* ---------- Formen ---------- */
/** Ähnliche Formen, die ein Kind genau ansehen muss. */
const ALIKE = [['square', 'rect', 'rhomb', 'trapez'], ['circle', 'oval', 'half', 'drop'], ['triangle', 'corner', 'kite']];
/*
 * Zusammengesetzte Formen liegen auf einem Gitter. Jedes Feld hat vier Dreiecke: 1 oben, 2 rechts, 4 unten, 8 links.
 * 15 ist ein ganzes Quadrat, 3, 6, 12 und 9 sind halbe. Ein Teil ist eine Liste von [x, y, Dreiecke].
 */
const PIECES = {
  square: [[[0, 0, 15]]], pair: [[[0, 0, 15], [1, 0, 15]], [[0, 0, 15], [0, 1, 15]]], half: [3, 6, 12, 9].map(b => [[0, 0, b]]),
  roof: [[[0, 0, 6], [1, 0, 12]], [[0, 0, 3], [1, 0, 9]], [[0, 0, 6], [0, 1, 3]], [[0, 0, 12], [0, 1, 9]]],
  slant: [[[0, 0, 6], [1, 0, 9]], [[0, 0, 3], [1, 0, 12]]], ramp: [[[0, 0, 15], [1, 0, 12]], [[0, 0, 6], [1, 0, 15]], [[0, 0, 15], [1, 0, 9]], [[0, 0, 3], [1, 0, 15]]],
  hook: [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].map(l => l.map(i => [i % 2, i >> 1, 15])),
};
const id = p => p.map(c => c.join()).join(';');
/** Breite und Höhe eines Teils in Feldern. */
export const extent = p => ({ w: Math.max(...p.map(c => c[0])) + 1, h: Math.max(...p.map(c => c[1])) + 1 });
/** Legt ein Teil an die Stelle dx, dy und nimmt seine Fläche aus dem Loch. null, wenn es dort nicht passt. */
export function cut(hole, piece, dx, dy) {
  const rest = hole.map(c => [...c]);
  for (const [x, y, b] of piece) { const c = rest.find(c => c[0] === x + dx && c[1] === y + dy); if (!c || (c[2] & b) !== b) return null; c[2] -= b; }
  return rest.filter(c => c[2]);
}
/** Alle Arten, das Loch mit Teilen aus `pieces` genau zu füllen, als Listen von { i, dx, dy }. */
export function fills(hole, pieces, used = []) {
  if (!hole.length) return [used];
  // Das erste offene Dreieck muss irgendein Teil bedecken.
  const [X, Y, B] = hole[0], bit = B & -B, ways = [];
  pieces.forEach((p, i) => { if (used.some(u => u.i === i)) return; for (const [x, y, b] of p) if (b & bit) { const rest = cut(hole, p, X - x, Y - y); if (rest) ways.push(...fills(rest, pieces, [...used, { i, dx: X - x, dy: Y - y }])); } });
  return ways;
}
/** Umriss eines Teils oder Lochs als Liste von Ecken. null, wenn es zerfällt, sich nur an einer Ecke berührt oder innen hohl ist. */
export function outline(cells) {
  const edges = new Map();
  for (const [x, y, b] of cells) {
    const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], m = [x + .5, y + .5];
    for (let k = 0; k < 4; k++) if (b >> k & 1) for (const [a, z] of [[q[k], q[(k + 1) % 4]], [q[(k + 1) % 4], m], [m, q[k]]]) { const back = `${z}>${a}`; if (edges.has(back)) edges.delete(back); else edges.set(`${a}>${z}`, [a, z]); }
  }
  const next = new Map(); for (const [a, z] of edges.values()) { if (next.has(String(a))) return null; next.set(String(a), z); }
  const start = [...edges.values()][0][0], path = [start]; for (let p = next.get(String(start)); String(p) !== String(start); p = next.get(String(p))) path.push(p);
  if (path.length !== edges.size) return null;
  return path.filter((p, i) => { const a = path.at(i - 1), z = path[(i + 1) % path.length]; return (p[0] - a[0]) * (z[1] - p[1]) !== (p[1] - a[1]) * (z[0] - p[0]); });
}
/**
 * Formen: ein Loch im Weg und Steine zur Auswahl.
 * Bis Stufe 4 ist es eine einzelne Form `form`, die Steine heißen { form, turn }. Danach ist `hole` ein Umriss aus Feldern, und mehrere Steine füllen ihn zusammen.
 */
export function shapes(level, r = Math.random) {
  if (level < 4) {
    const all = level === 0 ? ['circle', 'square', 'triangle', 'star'] : level === 1 ? ['circle', 'square', 'triangle', 'star', 'heart', 'hexagon', 'rect', 'half'] : pick(r, ALIKE), [form, ...rest] = shuffle(r, all), others = level === 3 ? shuffle(r, ['star', 'heart', 'hexagon']).slice(0, 1) : [];
    return { form, choices: shuffle(r, [form, ...rest.slice(0, level ? 2 : 1), ...others]).map(form => ({ form, turn: level === 3 ? 30 * int(r, 1, 11) : 0 })) };
  }
  const [kinds, parts, extra, W, H, corners] = [[['square', 'pair', 'half', 'roof'], 2, 1, 3, 3, 6], [['square', 'pair', 'half', 'roof', 'slant', 'ramp'], 2, 2, 3, 3, 7], [['square', 'pair', 'half', 'roof', 'hook'], 3, 1, 3, 3, 8], [['pair', 'half', 'roof', 'slant', 'ramp', 'hook'], 3, 2, 4, 3, 9]][level - 4], pool = kinds.flatMap(k => PIECES[k]);
  for (;;) {
    const need = shuffle(r, pool).slice(0, parts), cells = new Map(); let ok = true;
    for (const p of need) { const dx = int(r, 0, W - 1), dy = int(r, 0, H - 1); for (const [x, y, b] of p) { const k = `${x + dx},${y + dy}`, was = cells.get(k) || 0; if (was & b || x + dx >= W || y + dy >= H) ok = false; cells.set(k, was | b); } }
    if (!ok) continue; const raw = [...cells].map(([k, b]) => [...k.split(',').map(Number), b]), x0 = Math.min(...raw.map(c => c[0])), y0 = Math.min(...raw.map(c => c[1])), hole = raw.map(([x, y, b]) => [x - x0, y - y0, b]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const line = outline(hole); if (!line || line.length > corners) continue;
    const wrong = shuffle(r, pool.filter(p => !need.includes(p))).slice(0, extra), choices = shuffle(r, [...need, ...wrong]), key = l => l.map(id).sort().join('|'), goal = key(need);
    if (fills(hole, choices).every(w => key(w.map(u => choices[u.i])) === goal)) return { hole, choices };
  }
}

/* ---------- Wasserwerk und Fischfang ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
/** Wasserwerk: need von d Teilen ins Rohr (fill), das vollste Fass (tanks), bis zum Ganzen (rest) oder ein Bruchteil von n (part). */
export function water(level, r = Math.random) {
  const fill = (terms, d, need, op = null) => ({ mode: 'fill', terms, op, d, need });
  switch (level) {
    case 0: { const [a, b, d] = pick(r, [[1, 2, 2], [1, 2, 4], [2, 2, 2]]); return fill([[a, b]], d, a * d / b); }
    case 1: { const a = pick(r, [1, 2, 3, 3, 4]); return fill([[a, 4]], 4, a); }
    case 2: { const a = int(r, 1, 8); return fill([[a, 8]], 8, a); }
    case 3: { const d = pick(r, [3, 5, 5, 6, 6]), a = int(r, 1, d - 1); return fill([[a, d]], d, a); }
    // Gleich viel in einem anders geteilten Rohr, feiner oder gröber
    case 4: { const [a, b, d] = pick(r, [[1, 2, 4], [1, 2, 6], [1, 2, 8], [1, 2, 10], [1, 3, 6], [2, 3, 6], [1, 3, 9], [2, 3, 9], [1, 4, 8], [3, 4, 8], [2, 5, 10], [3, 5, 10], [4, 5, 10], [2, 4, 2], [4, 6, 3], [2, 6, 3], [6, 8, 4], [2, 8, 4], [4, 10, 5], [6, 10, 5]]); return fill([[a, b]], d, a * d / b); }
    // Gleiche Nenner, gleiche Zähler oder beides verschieden
    case 5: for (;;) {
      const kind = int(r, 0, 2), d = pick(r, [4, 5, 6, 8]), a = int(r, 1, 3), t = Array.from({ length: 3 }, () => kind === 0 ? [int(r, 1, d - 1), d] : kind === 1 ? [a, pick(r, [2, 3, 4, 5, 6, 8, 10])] : (b => [int(r, 1, b - 1), b])(pick(r, [2, 3, 4, 5, 6, 8])));
      const tanks = t.sort((x, y) => x[0] / x[1] - y[0] / y[1]), v = tanks.map(([x, y]) => x / y); if (v[2] >= 1 || v[1] - v[0] < .08 || v[2] - v[1] < .08) continue; return { mode: 'tanks', tanks, choices: shuffle(r, tanks) };
    }
    case 6: { const d = pick(r, [4, 5, 6, 8, 10, 12]), have = int(r, 1, d - 1), need = d - have, wrong = [...new Set([have, need - 1, need + 1, need + 2, need - 2])].filter(v => v > 0 && v < d && v !== need); return { mode: 'rest', d, have, need, choices: shuffle(r, [need, ...shuffle(r, wrong).slice(0, 3)].map(v => [v, d])) }; }
    case 7: { const d = pick(r, [5, 6, 8, 10]); if (r() < .5) { const n = int(r, 3, d), a = int(r, 1, n - 1); return fill([[a, d], [n - a, d]], d, n, '+'); } const a = int(r, 3, d), c = int(r, 1, a - 1); return fill([[a, d], [c, d]], d, a - c, '-'); }
    // Halbe, Viertel und Achtel gemischt. Das Rohr ist schon so fein geteilt wie der kleinere Bruch.
    case 8: for (;;) { const d = pick(r, [4, 8, 8]), b = pick(r, d === 4 ? [2] : [2, 4]), x = [int(r, 1, b - 1), b], y = [int(r, 1, d - 1), d], [p, q] = r() < .5 ? [x, y] : [y, x], op = pick(r, ['+', '-']), v = p[0] * d / p[1] + (op === '+' ? 1 : -1) * q[0] * d / q[1]; if (y[0] % 2 === 0 || v < 1 || v > d) continue; return fill([p, q], d, v, op); }
    default: {
      const b = pick(r, [2, 3, 4, 5, 6, 8, 10]), a = b === 2 ? 1 : pick(r, Array.from({ length: b - 1 }, (_, i) => i + 1).filter(v => gcd(v, b) === 1)), q = int(r, 2, Math.min(10, Math.floor((b === 10 ? 100 : 60) / b))), n = b * q, need = a * q;
      const near = shuffle(r, [...new Set([q, n - need, need + q, need - q, need + 1, need - 1, need + 2])].filter(v => v > 0 && v <= n && v !== need)); return { mode: 'part', terms: [[a, b]], n, need, choices: shuffle(r, [need, ...near.slice(0, 3)]) };
    }
  }
}
/** Fischfang: drei Säulen, Säulen mit open baut das Kind. unit: so viele Fische zählt ein Kästchen. */
export function chart(level, r = Math.random) {
  const three = (a, b, ok) => { for (;;) { const v = [int(r, a, b), int(r, a, b), int(r, a, b)]; if (ok(v[0] + v[1] + v[2], v)) return v; } }, all = (v, unit = 1) => v.map(n => ({ v: n * unit, open: true })), uneven = (s, v) => new Set(v).size > 1;
  switch (level) {
    case 0: return { show: 'net', unit: 1, rows: 5, cols: all(three(1, 5, uneven)) };
    case 1: return { show: 'net', unit: 1, rows: 10, cols: all(three(2, 10, (s, v) => s >= 13 && s <= 20 && Math.max(...v) > 5 && uneven(s, v))) };
    case 2: { const a = int(r, 4, 10), b = int(r, 1, a - 1); return { show: 'minus', unit: 1, rows: 10, cols: [{ v: a }, { v: b }, { v: a - b, open: true }] }; }
    case 3: return { show: 'net', unit: 2, rows: 6, cols: all(three(1, 6, (s, v) => s >= 6 && s <= 10 && uneven(s, v)), 2) };
    case 4: { const unit = pick(r, [5, 10]); return { show: 'nums', unit, rows: 10, cols: all(three(1, 10, (s, v) => new Set(v).size > 2), unit) }; }
    case 5: { const unit = pick(r, [2, 5, 10]), v = three(1, 9, uneven), o = int(r, 0, 2); return { show: 'sum', unit, rows: 10, total: (v[0] + v[1] + v[2]) * unit, cols: v.map((n, i) => i === o ? { v: n * unit, open: true } : { v: n * unit }) }; }
    case 6: { const v = three(1, 10, (s, v) => s % 3 === 0 && Math.max(...v) - Math.min(...v) > 2), m = (v[0] + v[1] + v[2]) / 3; return { show: 'level', unit: 1, rows: 10, cols: v.map(from => ({ v: m, from, open: true })) }; }
    default: { const o = int(r, 0, 2), v = three(1, 10, (s, v) => s % 3 === 0 && v[o] !== s / 3 && uneven(s, v)); return { show: 'mean', unit: 1, rows: 10, mean: (v[0] + v[1] + v[2]) / 3, cols: v.map((n, i) => i === o ? { v: n, open: true } : { v: n }) }; }
  }
}
