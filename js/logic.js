// Reine Logik: Stufen, Geschenke und Speicher. Die Aufgaben stehen in aufgaben.js. Kennt weder Bild noch Ton.
import { torque, ways } from './aufgaben.js';
import { ACHSEN, AUGEN, BEETE, RUNDEN, UMFUELLEN, achse, alleBecher, becherKey, rundkurse, teiler, wuerfe } from './aufgaben-inseln.js';
export * from './aufgaben.js';
export * from './aufgaben-inseln.js';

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
export function unlike(s, make) { let t, k; for (let i = 0; i < 30; i++) { t = make(); k = JSON.stringify([t.goal, t.a, t.h, t.n, t.left, t.start, t.k, t.ziel, t.seq, t.cells, t.price, t.form, t.hole, t.list?.map(f => f.k), t.b, t.g, t.d, t.m, t.v, t.p, t.sol, t.da, t.von, t.to, t.soll, t.teile, t.cols, t.terms, t.rein, t.floss]); if (!s.recent.includes(k)) break; } s.recent = [...s.recent, k].slice(-4); return t; }

/* ---------- Inseln und ihre Geschenke ---------- */
/** Jede Insel ist ein eigenes Spiel mit eigenen Geschenken. Das letzte ist golden, `set` ergibt zusammen etwas Großes. */
export const ISLES = {
  igel: { skills: ['bach', 'hase', 'floss', 'stimmt'], gifts: ['mushroom', 'birdhouse', 'sunflower', 'well', 'treehouse'], set: ['mushroom', 'birdhouse', 'sunflower'], gold: { bach: 'rainbow', hebel: 'swing' } },
  wald: { skills: ['sortier', 'blick', 'vogel', 'specht', 'wippe'], gifts: ['flag', 'teddy', 'lamp', 'crystal', 'ufo'], set: ['flag', 'teddy', 'lamp'] },
  strand: { skills: ['plan', 'treppe', 'platz', 'glueck'], gifts: ['ball', 'pearl', 'satellite', 'volcano', 'rocket'], set: ['ball', 'pearl', 'satellite'] },
  eis: { skills: ['weg', 'zahl', 'eis', 'maschine'], gifts: ['sled', 'snowman', 'campfire', 'tent', 'igloo'], set: ['sled', 'snowman', 'campfire'], gold: { sorten: 'gumball' } },
  cargo: { skills: ['cargo', 'stellen', 'schrift'], gifts: ['loco', 'wagon', 'station', 'lantern', 'lighthouse'], set: ['loco', 'wagon', 'station'] },
  cubes: { skills: ['cubes', 'ansicht'], gifts: ['windmill', 'fountain', 'balloon', 'mailbox', 'carousel'], set: ['windmill', 'balloon', 'carousel'] },
  obst: { skills: ['beet', 'teilen', 'markt'], gifts: ['basket', 'pumpkin', 'hive', 'hammock', 'trampoline'], set: ['basket', 'pumpkin', 'hive'], gold: { beete: 'cake' } },
  spiegel: { skills: ['spiegel', 'muster', 'form', 'fehler', 'wandel'], gifts: ['bench', 'kite', 'umbrella', 'telescope', 'sandcastle'], set: ['bench', 'kite', 'umbrella'], gold: { achsen: 'chestOpen' } },
  bahn: { skills: ['uhr', 'gleis', 'fahrplan'], gifts: ['signal', 'glocke', 'koffer', 'bruecke', 'train'], set: ['signal', 'glocke', 'koffer'], gold: { runden: 'standuhr' } },
  wasser: { skills: ['bruch', 'krug', 'waage'], gifts: ['seerose', 'kanne', 'ente', 'wasserrad', 'pond'], set: ['seerose', 'kanne', 'ente'], gold: { umfuellen: 'goldkrug' } },
  krake: { skills: ['nim', 'rad', 'fang'], gifts: ['anker', 'muschel', 'coral', 'barrel', 'sub'], set: ['anker', 'muschel', 'coral'], gold: { augen: 'goldwuerfel' } },
};
export const IDS = Object.keys(ISLES), goldOf = i => Object.values(ISLES[i].gold || {}), allGifts = i => [...ISLES[i].gifts, ...goldOf(i)], GIFTS = IDS.flatMap(allGifts), RARE = IDS.flatMap(i => [ISLES[i].gifts.at(-1), ...goldOf(i)]);
export const SKILLS = IDS.flatMap(i => ISLES[i].skills), solved = (P, id) => ISLES[id].skills.reduce((n, k) => n + P[k].solved, 0);
export const isleOf = k => IDS.find(i => allGifts(i).includes(k));
/** Nach so vielen gelösten Aufgaben einer Insel gibt es ein Geschenk. */
export const EVERY = 3;
/** Nächstes Geschenk der Insel: erst alles Neue, dann wird eines nach dem anderen schöner. Sind alle prächtig, null. */
export function nextGift(P, id) {
  const g = ISLES[id].gifts, k = g.find(k => !P.bag[k]); if (k) return { k, rare: RARE.includes(k), up: false };
  const m = g.find(k => P.bag[k] < 2); return m ? { k: m, rare: false, up: true } : null;
}
/** Wie viele Geschenke auf dieser Insel verdient, aber noch nicht in der Tasche sind. */
export const waiting = (P, id) => nextGift(P, id) ? Math.max(0, Math.floor(solved(P, id) / EVERY) - P.got[id]) : 0;
export function take(P, id) { const g = nextGift(P, id); if (!g) return null; P.got[id]++; P.bag[g.k] = (P.bag[g.k] || 0) + 1; return g; }
/** Ein Set wirkt erst, wenn das Kind alle Teile aufgestellt hat. */
export const setReady = (P, id) => ISLES[id].set.every(k => P.heim[k]);
/** Die Rutsche zu Hause entsteht aus den ersten drei Aufträgen. */
export const slideParts = P => Math.min(3, P.cargo.solved);

/* ---------- Heimatinsel: Sterne, Haus, Boote, Platz ---------- */
/** Jede gelöste Aufgabe ist ein Stern. Sterne werden nicht gespeichert und nie ausgegeben, Haus und Boote wachsen von selbst mit. */
export const TEN = 10, stars = P => SKILLS.reduce((n, k) => n + P[k].solved, 0);
/** Ab so vielen Sternen wächst das Haus. Die letzte Stufe ist das Schloss mit goldenem Dach. */
export const HOUSES = [0, 10, 25, 50, 90, 150];
/**
 * Boote in fester Reihenfolge, der Spielstand merkt sich nur ihre Zahl. Neue kommen deshalb immer ans Ende. at: ab so vielen Sternen.
 * fox: Platz und Größe des Fuchses, cut: darunter verdeckt ihn der Rumpf, win: stattdessen rundes Fenster [x, y, Radius], fly: Flughöhe
 */
export const BOATS = [
  { k: 'boat', at: 0, fox: [-22, 14, .55], cut: 8 },
  { k: 'motor', at: 5, fox: [-24, 6, .55], cut: 15, trail: 'foam', tail: [-100, 14] },
  { k: 'steam', at: 15, fox: [68, 2, .5], cut: 9, trail: 'smoke', tail: [-20, -112] },
  { k: 'pirate', at: 20, fox: [66, -8, .52], cut: 20, trail: 'foam', tail: [-100, 14] },
  { k: 'sail', at: 35, fox: [-44, 2, .5], cut: 14, trail: 'foam', tail: [-104, 14] },
  { k: 'seaplane', at: 45, win: [34, -56, 19], fly: 70, spin: [102, -52, 30, 'x'] },
  { k: 'car', at: 60, fox: [0, -10, .55], cut: 36, trail: 'foam', tail: [-104, 14] },
  { k: 'cruise', at: 70, fox: [100, -30, .5], cut: 40, trail: 'smoke', tail: [-20, -156] },
  { k: 'heli', at: 80, win: [36, -70, 24], fly: 80, spin: [14, -124, 84, 'y'] },
  { k: 'fire', at: 100, fox: [-66, -18, .52], cut: 38, trail: 'foam', tail: [-112, 14], jet: [104, -68] },
  { k: 'zeppelin', at: 120, fox: [6, -12, .5], cut: 36, fly: 90 },
  { k: 'hover', at: 140, fox: [-14, -38, .5], cut: 63, trail: 'foam', tail: [-126, 14] },
  { k: 'jet', at: 165, win: [72, -62, 18], fly: 90 },
  { k: 'shuttle', at: 190, win: [66, -62, 19], fly: 90, trail: 'fire', tail: [-156, -50] },
  { k: 'lander', at: 220, win: [0, -112, 24], fly: 70, trail: 'fire', tail: [0, -22], down: true },
  { k: 'starship', at: 250, win: [78, -56, 25], fly: 90, trail: 'fire', tail: [-166, -52] },
];
const reached = (list, n) => list.filter(a => n >= a).length;
export const boatOf = P => BOATS[P.boat] || BOATS[0];
export const boatsWaiting = P => Math.max(0, reached(BOATS.map(b => b.at), stars(P)) - P.boats), houseWaiting = P => Math.max(0, reached(HOUSES, stars(P)) - 1 - P.house);
/** Das Haus, das auf der Insel steht: ein ausgesuchtes oder das größte. */
export const hutOf = P => P.hut ?? P.house;
export function chooseHut(P, i) { if (!(i >= 0 && i <= P.house)) return false; P.hut = i === P.house ? null : i; return true; }
export function chooseBoat(P, i) { if (!(i >= 0 && i < P.boats)) return false; P.boat = i; return true; }
export function takeBoat(P) { if (!boatsWaiting(P)) return null; P.boat = P.boats++; return boatOf(P); }
/** Die nächste Belohnung und ab wie vielen Sternen es sie gibt, oder null. */
export function nextReward(P) { const n = stars(P); return [...BOATS.map(b => ({ k: b.k, at: b.at })), ...HOUSES.map((at, i) => ({ k: 'house' + i, at }))].filter(r => r.at > n).sort((a, b) => a.at - b.at)[0] || null; }
/** Die Insel ist ein großes, rundliches Feld um 0,0. HAUS ist der Fußpunkt des Hauses, FEST sind Stellen, an denen nichts stehen darf: x, y, Abstand. */
export const LAND = { a: 950, b: 430 }, HAUS = { x: 0, y: -60 }, TUER = { x: 0, y: 40 }, STEG = { x: 900, y: 80 }, SCHUPPEN = { x: 730, y: -60 };
/** Tierfreund jeder Insel. */
export const FREUNDE = { igel: 'igel', wald: 'owl', strand: 'parrot', cargo: 'penguin', cubes: 'bear', eis: 'seal', obst: 'monkey', spiegel: 'turtle', bahn: 'cat', wasser: 'frog', krake: 'krake' };
export const BAEUME = [['palm', 740, 285], ['pine', -760, -190], ['pine', -690, -240], ['tree', -850, -40], ['tree', 480, -270], ['palm', 640, -240], ['tree', -780, 190], ['tree', 400, 350], ['pine', -420, 360]];
/** Rutsche und Dorf: Die letzten vier Häuser der Bauinsel stehen zu Hause. */
/** Alles, was das Kind zu Hause aufstellen kann. Nichts davon stellt sich selbst hin. bau: das Haus von der Bauinsel, tier-…: Freunde, die nach der ersten Aufgabe ihrer Insel mitkommen. */
export const DINGE = [...GIFTS, 'bau', 'rutsche', ...IDS.map(i => 'tier-' + i)], BAUTEN = 8, BREIT = { bau: 130, rutsche: 170 };
/** Wie viele Versionen das Kind von einem Ding hat. Auf der Insel steht immer nur eine. */
export const anzahl = (P, k) => k === 'bau' ? P.homes.length : k === 'rutsche' ? +(slideParts(P) === 3) : k.startsWith('tier-') ? +(solved(P, k.slice(5)) > 0) : P.bag[k] || 0;
/** Version, die gerade steht, sonst die neueste. Zählt ab 0. */
export const version = (P, k) => Math.min(P.heim[k]?.v ?? 99, anzahl(P, k) - 1);
/** Ein neues Haus von der Bauinsel kommt in die Tasche. Die letzten acht bleiben, das aufgestellte bleibt dasselbe. */
export function baue(P, haus, farben) { P.farben = [...P.homes.map((_, i) => P.farben[i] || null), farben]; P.homes = [...P.homes, haus]; while (P.homes.length > BAUTEN) { const i = P.heim.bau?.v === 0 ? 1 : 0; P.homes.splice(i, 1); P.farben.splice(i, 1); if (P.heim.bau?.v > i) P.heim.bau.v--; } }
const FEST = [[TUER.x, TUER.y, 80], [STEG.x, STEG.y, 120], [SCHUPPEN.x, SCHUPPEN.y, 130], ...BAEUME.map(b => [b[1], b[2], 65])];
const ROOM = [[100, 150], [150, 160], [185, 190], [200, 270], [255, 330], [265, 330]];
/** Halbe Breite und Höhe des Hauses, das gerade steht. */
export const houseRoom = P => ROOM[hutOf(P)];
export const inside = (x, y, k = 1) => (Math.abs(x) / LAND.a) ** 2.6 + (Math.abs(y) / LAND.b) ** 2.6 < k;
/** Hinter dem Haus wäre nichts zu sehen. */
export const hidden = (P, x, y) => { const [w, h] = houseRoom(P); return Math.abs(x) < w + 45 && y > HAUS.y - h && y < HAUS.y + 25; };
/** Ob ein Geschenk hier stehen kann, ohne etwas zu verdecken. */
export const frei = (P, k, x, y) => inside(x, y, .8) && !hidden(P, x, y) && !FEST.some(([p, q, d]) => Math.hypot(x - p, (y - q) * 1.3) < d) && !Object.keys(P.heim).some(o => o !== k && Math.hypot(x - P.heim[o].x, (y - P.heim[o].y) * 1.3) < ((BREIT[k] || 100) + (BREIT[o] || 100)) / 2);
/** Nächster freier Platz für ein Geschenk. */
export function settle(P, k, x, y) {
  for (let r = 0; r < 2000; r += 20) for (let i = 0; i < (r ? 24 : 1); i++) { const a = Math.round(x + Math.cos(i * Math.PI / 12) * r), b = Math.round(y + Math.sin(i * Math.PI / 12) * r * .75); if (frei(P, k, a, b)) return { x: a, y: b }; }
  return { x: 0, y: 200 };
}
/** Rückt zur Seite, was im Weg steht, etwa wenn das Haus größer geworden ist. */
export function makeRoom(P) { for (const k in P.heim) if (!frei(P, k, P.heim[k].x, P.heim[k].y)) P.heim[k] = settle(P, k, P.heim[k].x, P.heim[k].y); }
/** Geschenke, die zu Hause noch keinen Platz haben. */
export const packed = P => DINGE.filter(k => anzahl(P, k) && !P.heim[k]);

/* ---------- Spielstand ---------- */
const KEY = 'fuchshafen.v1', OLD = 'fuchshafen.probe.v2';
/** Es gibt genau ein Kind. profile sind Name, Alter und Klasse, hist der Spielverlauf, due die fälligen Wiederholungen. */
export const fresh = (scarf = 0) => ({ profile: null, hist: [], due: {}, played: false, scarf, ...Object.fromEntries(SKILLS.map(k => [k, newSkill()])), got: Object.fromEntries(IDS.map(k => [k, 0])), found: { bach: { n: 2, list: [], done: false }, hebel: { i: 0, done: false }, sorten: { n: 3, list: [], done: false }, beete: { i: 0, list: [], done: false }, achsen: { i: 0, list: [], done: false }, runden: { i: 0, list: [], done: false }, umfuellen: { i: 0, done: false }, augen: { i: 0, list: [], done: false } }, bag: {}, homes: [], farben: [], first: {}, haus: { memory: .5 }, heim: {}, pos: null, house: 0, hut: null, boats: 1, boat: 0 });
export const store = { sound: true, lang: 'de', P: fresh() };
const skill = (s, max) => { const n = newSkill(); if (!s) return n; for (const k of ['l', 'streak', 'solved']) n[k] = Number.isInteger(s[k]) && s[k] >= 0 ? s[k] : 0; n.l = Math.min(n.l, max); n.fell = !!s.fell; n.recent = Array.isArray(s.recent) ? s.recent.slice(-4) : []; return n; };
/** Entdeckungen. Kaputte Werte beginnen von vorne. */
function found(f) { const b = f?.bach, n = [2, 3, 4, 5].includes(b?.n) ? b.n : 2, list = Array.isArray(b?.list) ? [...new Set(b.list)].filter(k => /^[1-5]+$/.test(k) && torque([...k].map(Number)) === n) : []; const s = f?.sorten, m = s?.n === 4 ? 4 : 3, cups = alleBecher(m).map(becherKey); const o = f?.beete, oi = [0, 1, 2].includes(o?.i) ? o.i : 0, reihen = teiler(BEETE[oi]); const x = f?.achsen, xi = [0, 1, 2].includes(x?.i) ? x.i : 0, A = ACHSEN[xi]; const g = f?.runden, gi = [0, 1, 2].includes(g?.i) ? g.i : 0, kurse = rundkurse(RUNDEN[gi]); const w = f?.augen, wi = [0, 1, 2].includes(w?.i) ? w.i : 0; return { umfuellen: { i: UMFUELLEN[f?.umfuellen?.i] ? f.umfuellen.i : 0, done: !!f?.umfuellen?.done }, augen: { i: wi, list: Array.isArray(w?.list) ? [...new Set(w.list)].filter(k => wuerfe(AUGEN[wi]).includes(k)) : [], done: !!w?.done }, runden: { i: gi, list: Array.isArray(g?.list) ? [...new Set(g.list)].filter(k => kurse.includes(k)) : [], done: !!g?.done }, achsen: { i: xi, list: Array.isArray(x?.list) ? [...new Set(x.list)].filter(j => A.w[j] !== undefined && achse(A.p, A.w[j])) : [], done: !!x?.done }, beete: { i: oi, list: Array.isArray(o?.list) ? [...new Set(o.list)].filter(k => reihen.includes(k)).sort((a, b) => a - b) : [], done: !!o?.done }, sorten: { n: m, list: Array.isArray(s?.list) ? [...new Set(s.list)].filter(k => cups.includes(k)) : [], done: !!s?.done }, bach: { n, list: list.length < ways(n) ? list : [], done: !!b?.done }, hebel: { i: Number.isInteger(f?.hebel?.i) && f.hebel.i >= 0 ? f.hebel.i : 0, done: !!f?.hebel?.done } }; }
export function clean(raw, i = 0) {
  const f = fresh([0, 1, 2].includes(raw?.scarf) ? raw.scarf : i); if (!raw || typeof raw !== 'object') return f;
  const bag = {}; for (const k of GIFTS) if (raw.bag?.[k] > 0) bag[k] = Math.min(2, Math.floor(raw.bag[k]));
  const bau = (Array.isArray(raw.homes) ? raw.homes : []).map((h, i) => [h, Array.isArray(raw.farben?.[i]) ? raw.farben[i] : null]).filter(([h]) => Array.isArray(h) && h.length && h.every(r => Array.isArray(r) && r.every(Number.isInteger))).slice(-BAUTEN), homes = bau.map(b => b[0]), farben = bau.map(b => b[1]);
  const num = (o, ...ks) => ks.every(k => Number.isFinite(o?.[k])), hist = (Array.isArray(raw.hist) ? raw.hist : []).filter(h => SKILLS.includes(h?.k) && num(h, 'l', 'm', 's', 't')).slice(-400), due = {}; for (const k of SKILLS) if (num(raw.due?.[k], 'l', 'n', 't')) due[k] = raw.due[k];
  const p = raw.profile && typeof raw.profile.name === 'string' && num(raw.profile, 'age', 'klasse') ? { name: raw.profile.name.slice(0, 20), age: raw.profile.age, klasse: raw.profile.klasse } : null;
  const whole = (v, a, b) => Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : a, boats = whole(raw.boats, 1, BOATS.length), house = whole(raw.house, 0, HOUSES.length - 1), heim = {};
  const home = { heim, boats, house, boat: whole(raw.boat, 0, boats - 1), hut: Number.isInteger(raw.hut) && raw.hut >= 0 && raw.hut < house ? raw.hut : null, pos: num(raw.pos, 'x', 'y') && inside(raw.pos.x, raw.pos.y) ? { x: raw.pos.x, y: raw.pos.y } : null };
  const P = { ...f, ...home, profile: p, hist, due, played: !!raw.played, ...Object.fromEntries(SKILLS.map(k => [k, skill(raw[k], 4)])), found: found(raw.found), got: Object.fromEntries(IDS.map(k => [k, Number.isInteger(raw.got?.[k]) && raw.got[k] >= 0 ? raw.got[k] : 0])), bag, homes, farben, first: raw.first && typeof raw.first === 'object' ? raw.first : {}, haus: { memory: Math.min(.9, Math.max(.05, Number(raw.haus?.memory) || .5)) } };
  for (const k of DINGE) { const q = raw.heim?.[k], n = anzahl(P, k); if (n && num(q, 'x', 'y') && inside(q.x, q.y)) P.heim[k] = { x: q.x, y: q.y, v: whole(q.v ?? n - 1, 0, n - 1) }; } return P;
}
/** Das erste Probestück hatte drei Plätze. Der am weitesten gespielte wird übernommen, die alten Daten bleiben liegen. */
export function fromOld(o) { const all = [0, 1, 2].map(i => clean(o.slots?.[i], i)), n = P => SKILLS.reduce((a, k) => a + P[k].solved, 0); return all.reduce((a, b) => n(b) > n(a) ? b : a); }
export function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { store.sound = d.sound !== false; store.lang = d.lang || 'de'; store.P = clean(d.P); return; } const o = JSON.parse(localStorage.getItem(OLD)); if (o) { store.sound = o.sound !== false; store.P = fromOld(o); } } catch { /* ohne Speicher spielt es sich trotzdem */ } }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* siehe oben */ } }
