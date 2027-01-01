// Reine Logik: Stufen, Geschenke und Speicher. Die Aufgaben stehen in aufgaben.js. Kennt weder Bild noch Ton.
import { torque, ways } from './aufgaben.js';
export * from './aufgaben.js';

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
export const store = { sound: true, lang: 'de', P: fresh() };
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
export function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { store.sound = d.sound !== false; store.lang = d.lang || 'de'; store.P = clean(d.P); return; } const o = JSON.parse(localStorage.getItem(OLD)); if (o) { store.sound = o.sound !== false; store.P = fromOld(o); } } catch { /* ohne Speicher spielt es sich trotzdem */ } }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* siehe oben */ } }
