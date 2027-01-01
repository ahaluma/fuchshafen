// Reine Logik: Aufgaben, Stufen und Geschenke. Kennt weder Bild noch Ton, der Zufall kommt als Parameter.
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const split = n => [Math.floor(n / 10), n % 10];

/* ---------- Kistenlager ---------- */
export const CARGO_MAX = 4, CUBE_MAX = 4; // Stufen beginnen im Code bei 0
/**
 * kind 'fill': laden, bis `goal` Kisten auf dem Schiff sind. `start` stehen schon da, `pallets` sagt, ob es ganze Paletten gibt.
 * kind 'join': a liegt auf dem Schiff, b kommt dazu. Zuerst das Schild einstellen, dann hebt der Kran.
 * kind 'give': von a Kisten b herausgeben, dafür muss eine Palette geöffnet werden.
 */
export function cargo(l, r = Math.random) {
  if (l === 0) { const goal = int(r, 11, 16); return { kind: 'fill', goal, start: goal - int(r, 3, 6), pallets: false }; }
  if (l === 1) return { kind: 'fill', goal: int(r, 2, 6) * 10 + int(r, 1, 7), start: 0, pallets: true };
  if (l === 2) { const t = int(r, 1, 4), e = int(r, 1, 6), T = int(r, 1, 3), E = int(r, 1, 9 - e); return { kind: 'join', a: t * 10 + e, b: T * 10 + E, goal: (t + T) * 10 + e + E }; }
  if (l === 3) { const t = int(r, 1, 4), e = int(r, 4, 9), T = int(r, 0, 3), E = int(r, 11 - e, 9); return { kind: 'join', a: t * 10 + e, b: T * 10 + E, goal: (t + T) * 10 + e + E }; }
  const t = int(r, 2, 5), e = int(r, 1, 5), T = int(r, 0, Math.min(t - 1, 2)), E = int(r, e + 1, 9); return { kind: 'give', a: t * 10 + e, b: T * 10 + E, goal: t * 10 + e - T * 10 - E };
}
/** Zehn lose Kisten werden eine Palette. */
export const bundle = d => { while (d.e >= 10) { d.e -= 10; d.z++; } return d; };

/* ---------- Würfelhaus ---------- */
const SIZE = [[2, 2, 1], [2, 2, 2], [3, 2, 3], [3, 3, 3], [3, 3, 3]];
/** Ein Haus als Höhen je Feld, Zeile 0 liegt hinten. Nach vorne wird es nie höher, damit im Bild kein Würfel verdeckt ist. */
export function cubes(l, r = Math.random) {
  const [w, d, top] = SIZE[l];
  for (;;) {
    const h = Array.from({ length: d }, () => Array(w).fill(0));
    for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) { const lim = Math.min(top, y ? h[y - 1][x] : top, x ? h[y][x - 1] : top); h[y][x] = int(r, !x && !y ? top : 0, lim); }
    const n = h.flat().reduce((a, b) => a + b, 0), lo = [2, 3, 6, 9, 9][l], hi = [4, 7, 12, 18, 18][l];
    // Ab Stufe 4 steht statt des Bildes ein Plan von oben mit Zahlen, auf Stufe 5 dreht er sich
    if (n >= lo && n <= hi) return { w, d, h, n, top, plan: l >= 3 ? 'zahlen' : 'bild', turn: l === 4 ? 1 : 0 };
  }
}
/** Plan von oben um eine Vierteldrehung nach rechts gedreht. */
export const turned = h => h[0].map((_, x) => h.map(row => row[x]).reverse());
export const same = (a, b) => a.every((row, y) => row.every((v, x) => v === b[y][x]));

/* ---------- Igelinsel ---------- */
export const IGEL_MAX = 4;
/** Lässt sich die Länge n aus diesen Stücken legen? Stücke dürfen mehrmals vorkommen. */
export const canFill = (n, sizes) => n === 0 || (n > 0 && sizes.some(v => canFill(n - v, sizes)));
/** Bach: n ist die Lücke, sizes sind die Bretter zur Auswahl, start liegt schon. */
export function bach(l, r = Math.random) {
  if (l === 0) { const n = int(r, 2, 4); return { n, sizes: [...new Set([n, n - 1 || 3, n + 1 + int(r, 0, 1)])].sort((a, b) => a - b), start: [] }; }
  if (l === 1) { const n = int(r, 3, 5), a = int(r, 1, n - 1); return { n, sizes: [1, 2, 3, 4], start: [a] }; }
  if (l === 2) return { n: 5, sizes: [[1, 4], [2, 3], [1, 2, 3], [2, 3, 4], [1, 2, 4]][int(r, 0, 4)], start: [] };
  if (l === 3) { const n = int(r, 6, 9); return { n, sizes: [2, 3, 4, 5], start: [] }; }
  const a = int(r, 2, 8), rest = 10 - a; return { n: 10, sizes: [...new Set([rest, Math.max(1, rest - 1), rest + 1, int(r, 1, 9)])].sort((x, y) => x - y), start: [a] };
}
/** Kaninchen: show 'da' alle zu sehen, 'kurz' nur einen Moment, 'zahl' nur die Ziffer am Schild. */
export function hase(l, r = Math.random) {
  if (l === 0) return { n: int(r, 1, 3), start: 0, show: 'da' }; if (l === 1) return { n: int(r, 3, 6), start: 0, show: 'da' }; if (l === 2) return { n: int(r, 2, 5), start: 0, show: 'kurz' };
  if (l === 3) return { n: int(r, 4, 9), start: 0, show: 'zahl' }; const n = int(r, 6, 10); return { n, start: int(r, 2, n - 1), show: 'zahl' };
}
/** Floß: links liegt left. live zeigt das Kippen sofort, sonst erst nach dem Haken. */
export function floss(l, r = Math.random) {
  const ones = n => Array(n).fill(1);
  if (l === 0) return { left: ones(int(r, 1, 3)), start: [], sizes: [1], live: true }; if (l === 1) return { left: ones(int(r, 3, 6)), start: [], sizes: [1], live: false };
  if (l === 2) { const n = int(r, 4, 7); return { left: ones(n), start: ones(int(r, 1, n - 1)), sizes: [1], live: false }; }
  if (l === 3) return { left: [int(r, 4, 7)], start: [], sizes: [1, 2, 3], blocks: true, live: false };
  const a = int(r, 2, 5), b = int(r, 2, 5); return { left: [a, b], start: [int(r, 1, a + b - 1)], sizes: [1, 2, 3, 4, 5], blocks: true, live: false };
}
/** Entdeckerort Bach: So viele verschiedene Brücken gibt es für die Länge n, die Reihenfolge zählt. */
export const ways = n => 2 ** (n - 1), bridgeKey = a => a.join('');
/** Entdeckerort Floß: Plätze der Frösche links, k Frösche für rechts, jeder auf einem eigenen Platz. */
export const torque = a => a.reduce((x, y) => x + y, 0);
export const HEBEL = [{ left: [1, 1], k: 1, sol: [2] }, { left: [2, 2], k: 1, sol: [4] }, { left: [1, 1, 1], k: 1, sol: [3] }, { left: [4], k: 2, sol: [1, 3] }, { left: [2, 3], k: 2, sol: [1, 4] }];
export function hebelRandom(r = Math.random) { const all = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]; for (;;) { const sol = all[int(r, 0, 5)], n = int(r, 1, 3), left = Array.from({ length: n }, () => int(r, 1, 4)).sort(); if (torque(left) === torque(sol) && left.join() !== sol.join()) return { left, k: 2, sol }; } }

/* ---------- Stufen ---------- */
export const newSkill = () => ({ l: 0, streak: 0, solved: 0, fell: false, recent: [] });
/** Zuerst bringt jede saubere Aufgabe sofort die nächste Stufe. Nach dem ersten Stolpern braucht es drei. Zwei Fehlversuche in einer Aufgabe machen es leichter. */
export function learn(s, misses, shown, max) {
  s.solved++;
  if (misses >= 2) { s.fell = true; s.streak = 0; s.l = Math.max(0, s.l - 1); } else if (misses || shown) { s.fell = true; s.streak = Math.max(0, s.streak - 1); }
  else if (++s.streak >= (s.fell ? 3 : 1)) { s.streak = 0; s.l = Math.min(max, s.l + 1); }
  return s;
}
/** Die letzten vier Aufgaben kommen nicht gleich wieder. */
export function unlike(s, make) { let t, k; for (let i = 0; i < 30; i++) { t = make(); k = JSON.stringify([t.goal, t.a, t.h, t.n, t.left, t.start]); if (!s.recent.includes(k)) break; } s.recent = [...s.recent, k].slice(-4); return t; }

/* ---------- Inseln und ihre Geschenke ---------- */
/** Jede Insel ist ein eigenes Spiel mit eigenen Geschenken. Das letzte ist golden, `set` ergibt zusammen etwas Großes. */
export const ISLES = {
  igel: { skills: ['bach', 'hase', 'floss'], gifts: ['mushroom', 'birdhouse', 'sunflower', 'well', 'treehouse'], set: ['mushroom', 'birdhouse', 'sunflower'], gold: { bach: 'rainbow', hebel: 'swing' } },
  cargo: { skills: ['cargo'], gifts: ['loco', 'wagon', 'station', 'lantern', 'lighthouse'], set: ['loco', 'wagon', 'station'] },
  cubes: { skills: ['cubes'], gifts: ['windmill', 'fountain', 'balloon', 'mailbox', 'carousel'], set: ['windmill', 'balloon', 'carousel'] },
};
export const IDS = Object.keys(ISLES), goldOf = i => Object.values(ISLES[i].gold || {}), allGifts = i => [...ISLES[i].gifts, ...goldOf(i)], GIFTS = IDS.flatMap(allGifts), RARE = IDS.flatMap(i => [ISLES[i].gifts.at(-1), ...goldOf(i)]);
export const SKILLS = IDS.flatMap(i => ISLES[i].skills), solved = (P, id) => ISLES[id].skills.reduce((n, k) => n + P[k].solved, 0);
export const isleOf = k => IDS.find(i => allGifts(i).includes(k));
/** Im Probestück kommt das Schiff alle drei Aufgaben, damit Kinder das Sammeln schnell erleben. Im fertigen Spiel sind es fünf. */
export const EVERY = 3;
/** Nächstes Geschenk der Insel: erst alles Neue, dann wird eines nach dem anderen schöner. Sind alle prächtig, null. */
export function nextGift(P, id) {
  const g = ISLES[id].gifts, k = g.find(k => !P.bag[k]); if (k) return { k, rare: RARE.includes(k), up: false };
  const m = g.find(k => P.bag[k] < 2); return m ? { k: m, rare: false, up: true } : null;
}
/** Wie viele Geschenke auf dieser Insel verdient, aber noch nicht ausgepackt sind. */
export const waiting = (P, id) => nextGift(P, id) ? Math.max(0, Math.floor(solved(P, id) / EVERY) - P.got[id]) : 0;
export function take(P, id) { const g = nextGift(P, id); if (!g) return null; P.got[id]++; P.bag[g.k] = (P.bag[g.k] || 0) + 1; return g; }
export const setReady = (P, id) => ISLES[id].set.every(k => P.bag[k]);
/** Die Rutsche der Kisteninsel entsteht aus den ersten drei Aufträgen. */
export const slideParts = P => Math.min(3, P.cargo.solved);

/* ---------- Spielstand ---------- */
const KEY = 'fuchshafen.v1', OLD = 'fuchshafen.probe.v2';
/** Es gibt genau ein Kind. profile sind Name, Alter und Klasse, hist der Spielverlauf, due die fälligen Wiederholungen. */
export const fresh = (scarf = 0) => ({ profile: null, hist: [], due: {}, played: false, scarf, ...Object.fromEntries(SKILLS.map(k => [k, newSkill()])), got: Object.fromEntries(IDS.map(k => [k, 0])), found: { bach: { n: 2, list: [], done: false }, hebel: { i: 0, done: false } }, bag: {}, place: {}, homes: [], first: {} });
export const store = { sound: true, P: fresh() };
const skill = (s, max) => { const n = newSkill(); if (!s) return n; for (const k of ['l', 'streak', 'solved']) n[k] = Number.isInteger(s[k]) && s[k] >= 0 ? s[k] : 0; n.l = Math.min(n.l, max); n.fell = !!s.fell; n.recent = Array.isArray(s.recent) ? s.recent.slice(-4) : []; return n; };
/** Entdeckungen. Kaputte Werte beginnen von vorne. */
function found(f) { const b = f?.bach, n = [2, 3, 4, 5].includes(b?.n) ? b.n : 2, list = Array.isArray(b?.list) ? [...new Set(b.list)].filter(k => /^[1-5]+$/.test(k) && torque([...k].map(Number)) === n) : []; return { bach: { n, list: list.length < ways(n) ? list : [], done: !!b?.done }, hebel: { i: Number.isInteger(f?.hebel?.i) && f.hebel.i >= 0 ? f.hebel.i : 0, done: !!f?.hebel?.done } }; }
export function clean(raw, i = 0) {
  const f = fresh([0, 1, 2].includes(raw?.scarf) ? raw.scarf : i); if (!raw || typeof raw !== 'object') return f;
  const bag = {}; for (const k of GIFTS) if (raw.bag?.[k] > 0) bag[k] = Math.min(2, Math.floor(raw.bag[k]));
  const place = {}; for (const k of GIFTS) { const p = raw.place?.[k]; if (bag[k] && Number.isFinite(p?.x) && Number.isFinite(p?.y)) place[k] = { x: p.x, y: p.y }; }
  const homes = (Array.isArray(raw.homes) ? raw.homes : []).filter(h => Array.isArray(h) && h.length && h.every(r => Array.isArray(r) && r.every(Number.isInteger))).slice(-4);
  const num = (o, ...ks) => ks.every(k => Number.isFinite(o?.[k])), hist = (Array.isArray(raw.hist) ? raw.hist : []).filter(h => SKILLS.includes(h?.k) && num(h, 'l', 'm', 's', 't')).slice(-400), due = {}; for (const k of SKILLS) if (num(raw.due?.[k], 'l', 'n', 't')) due[k] = raw.due[k];
  const p = raw.profile && typeof raw.profile.name === 'string' && num(raw.profile, 'age', 'klasse') ? { name: raw.profile.name.slice(0, 20), age: raw.profile.age, klasse: raw.profile.klasse } : null;
  return { ...f, profile: p, hist, due, played: !!raw.played, ...Object.fromEntries(SKILLS.map(k => [k, skill(raw[k], 4)])), found: found(raw.found), got: Object.fromEntries(IDS.map(k => [k, Number.isInteger(raw.got?.[k]) && raw.got[k] >= 0 ? raw.got[k] : 0])), bag, place, homes, first: raw.first && typeof raw.first === 'object' ? raw.first : {} };
}
/** Das erste Probestück hatte drei Plätze. Der am weitesten gespielte wird übernommen, die alten Daten bleiben liegen. */
export function fromOld(o) { const all = [0, 1, 2].map(i => clean(o.slots?.[i], i)), n = P => SKILLS.reduce((a, k) => a + P[k].solved, 0); return all.reduce((a, b) => n(b) > n(a) ? b : a); }
export function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { store.sound = d.sound !== false; store.P = clean(d.P); return; } const o = JSON.parse(localStorage.getItem(OLD)); if (o) { store.sound = o.sound !== false; store.P = fromOld(o); } } catch { /* ohne Speicher spielt es sich trotzdem */ } }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* siehe oben */ } }
