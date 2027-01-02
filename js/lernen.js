// Spielsteuerung. Am Anfang bestimmen Alter und Klasse die Stufe, danach Lernstand und Spielverlauf.
// Reine Logik: Die Uhrzeit kommt als Parameter, damit sich alles testen lässt.
import { IDS, ISLES, SKILLS, learn } from './logic.js';
export const AGES = [4, 5, 6, 7, 8, 9, 10, 11, 12], MAX = 4, DAY = 864e5, HIST = 400;
/** Nach so vielen Tagen kommt eine geschaffte Stufe wieder dran. */
export const REVIEW = [2, 5, 10];
/** Im Grundschulalter muss die Klasse angegeben werden. 0 heißt: noch nicht in der Schule. */
export const needsClass = age => age >= 6 && age <= 10;
export const complete = p => !!(p && p.name && AGES.includes(p.age) && (!needsClass(p.age) || [0, 1, 2, 3, 4].includes(p.klasse)));
/** Angaben prüfen und aufräumen. Außerhalb des Grundschulalters ergibt sich die Klasse aus dem Alter. */
export function profile(raw) { if (!raw) return null; const p = { name: String(raw.name ?? '').trim().slice(0, 20), age: Number(raw.age), klasse: raw.klasse === null || raw.klasse === undefined || raw.klasse === '' ? null : Number(raw.klasse) }; if (!needsClass(p.age)) p.klasse = p.age > 10 ? 4 : 0; return complete(p) ? p : null; }

/* ---------- Startstufen ---------- */
// Spalten: 4 Jahre, 5 Jahre, ab 6 ohne Schule, Klasse 1, 2, 3, 4. Die Stufen zählen ab 0.
const START = { bruch: [0, 0, 0, 0, 0, 1, 3], krug: [0, 0, 0, 0, 1, 2, 3], waage: [0, 0, 0, 0, 1, 2, 4], nim: [0, 0, 0, 1, 1, 2, 3], rad: [0, 0, 0, 0, 1, 2, 3], fang: [0, 0, 0, 0, 1, 2, 3], stellen: [0, 0, 0, 0, 0, 1, 3], schrift: [0, 0, 0, 0, 0, 0, 3], ansicht: [0, 0, 0, 1, 1, 2, 3], wandel: [0, 1, 1, 2, 3, 3, 4], uhr: [0, 0, 0, 0, 1, 3, 4], gleis: [0, 0, 0, 0, 1, 3, 4], fahrplan: [0, 0, 0, 0, 1, 2, 3], fehler: [0, 1, 2, 2, 3, 3, 4], stimmt: [0, 1, 2, 3, 3, 4, 4], sortier: [0, 1, 2, 3, 4, 4, 4], blick: [0, 1, 2, 3, 3, 4, 4], vogel: [0, 1, 2, 2, 3, 4, 4], specht: [0, 1, 2, 3, 4, 4, 4], wippe: [0, 1, 2, 3, 3, 4, 4], plan: [0, 1, 2, 2, 3, 4, 4], treppe: [0, 1, 2, 3, 4, 4, 4], platz: [0, 1, 2, 2, 3, 4, 4], glueck: [0, 0, 1, 2, 3, 3, 4], maschine: [0, 0, 1, 2, 3, 4, 4], bach: [0, 1, 2, 2, 3, 4, 4], hase: [0, 1, 2, 3, 4, 4, 4], floss: [0, 0, 1, 2, 3, 4, 4], cargo: [0, 0, 0, 0, 1, 3, 4], cubes: [0, 0, 0, 1, 1, 2, 3], weg: [0, 1, 2, 2, 3, 4, 4], zahl: [0, 0, 1, 2, 3, 4, 4], eis: [0, 1, 2, 3, 3, 4, 4], beet: [0, 0, 0, 0, 1, 3, 4], teilen: [0, 0, 0, 1, 1, 3, 4], markt: [0, 0, 0, 0, 1, 3, 4], spiegel: [0, 1, 1, 2, 3, 4, 4], muster: [0, 1, 2, 2, 3, 3, 4], form: [0, 1, 1, 2, 2, 3, 4] };
export const column = p => p.klasse ? p.klasse + 2 : Math.min(2, p.age - 4);
export const startLevel = (p, k) => START[k][column(p)];
// Höchste Stufe je Alter und Klasse, wo eine Stufe einen neuen Gedanken verlangt und nicht nur größere Zahlen.
// Anteile vergleichen (Stufe 5 beim Glück) beginnt in Klasse 3. Vorschulkinder zählen höchstens, wo mehr Gold liegt.
// Uhr und Längen folgen dem Lehrplan: volle Stunden in Klasse 1, halbe und Viertel in Klasse 2, Komma ab Klasse 3.
// Zahlenfolgen mit eigenen Regeln beginnen in der Schule, Rechnungen auf dem Schild in Klasse 1.
const DECKEL = { bruch: [0, 0, 0, 0, 1, 3, 4], krug: [0, 0, 0, 0, 1, 2, 4], waage: [0, 0, 0, 0, 1, 3, 4], rad: [0, 1, 1, 2, 2, 4, 4], fang: [0, 0, 0, 1, 2, 4, 4], stellen: [0, 0, 0, 0, 1, 2, 4], schrift: [0, 0, 0, 0, 0, 2, 4], uhr: [0, 0, 1, 2, 4, 4, 4], gleis: [0, 0, 1, 1, 2, 4, 4], fahrplan: [0, 0, 0, 1, 2, 4, 4], glueck: [1, 2, 2, 3, 3, 4, 4], muster: [2, 2, 2, 3, 4, 4, 4], fehler: [2, 2, 2, 3, 4, 4, 4], stimmt: [3, 3, 3, 4, 4, 4, 4] };
export const topLevel = (P, k) => DECKEL[k] && P.profile ? DECKEL[k][column(P.profile)] : MAX;
/** Setzt die Startstufe nur dort, wo das Kind noch nichts gespielt hat. Was es schon kann, zählt mehr als das Alter. */
export function setProfile(P, raw) { const p = profile(raw); if (!p) return false; P.profile = p; for (const k of SKILLS) if (!P[k].solved && !P.hist.some(h => h.k === k)) P[k].l = startLevel(p, k); return true; }

/* ---------- Spielverlauf ---------- */
const note = (P, h) => { P.hist = [...P.hist, h].slice(-HIST); };
/** Welche Stufe kommt jetzt? Ist eine Wiederholung fällig, geht sie vor. */
export function pick(P, k, now) { const d = P.due[k], l = Math.min(P[k].l, topLevel(P, k)); return d && now >= d.t && d.l < l ? { l: d.l, review: true } : { l, review: false }; }
/** Eine gelöste Aufgabe. r: l Stufe, review, misses Fehlversuche, shown Lösung gezeigt, sec Dauer. */
export function finish(P, k, r, now) {
  const s = P[k], top = topLevel(P, k), clean = !r.misses && !r.shown; s.l = Math.min(s.l, top); const before = s.l; note(P, { k, l: r.l, m: r.misses, h: r.shown ? 1 : 0, s: Math.round(r.sec), t: now, ...(r.review ? { r: 1 } : {}) });
  if (r.review) { s.solved++; const d = P.due[k]; if (!clean) { s.l = r.l; s.streak = 0; s.fell = true; delete P.due[k]; } else if (d) { const n = d.n + 1; if (n < REVIEW.length) P.due[k] = { l: d.l, n, t: now + REVIEW[n] * DAY }; else delete P.due[k]; } return; }
  learn(s, r.misses, r.shown, top); if (s.l > before) P.due[k] = { l: before, n: 0, t: now + REVIEW[0] * DAY };
}
/** Abgebrochen. Erst nach zwei Fehlversuchen wird es leichter, ein Abbruch aus Lust auf etwas anderes zählt nicht. */
export function giveUp(P, k, r, now) { if (r.misses < 2) return; const s = P[k]; note(P, { k, l: r.l, m: r.misses, h: r.shown ? 1 : 0, s: Math.round(r.sec), t: now, x: 1 }); s.l = Math.max(0, Math.min(s.l, r.l) - 1); s.streak = 0; s.fell = true; }

/* ---------- Was passt als Nächstes? ---------- */
const of = (P, k, n) => P.hist.filter(h => h.k === k).slice(-n), clean = h => !h.m && !h.h && !h.x;
/** Eine Aufgabe sitzt, wenn sie auf der höchsten Stufe für dieses Kind dreimal hintereinander ohne Hilfe gelang. */
export const mastered = (P, k) => { const h = of(P, k, 3), top = topLevel(P, k); return P[k].l >= top && h.length === 3 && h.every(h => h.l >= top && clean(h)); };
function fits(P, k) { const p = P.profile, c = p ? column(p) : 0; if (k === 'cargo') return c >= 3 || P.bach.l >= 3; if (k === 'cubes') return c >= 1; if (['uhr', 'gleis', 'fahrplan'].includes(k)) return c >= (k === 'fahrplan' ? 4 : 3); if (['bruch', 'schrift'].includes(k)) return c >= 5; if (['krug', 'waage', 'stellen', 'fang'].includes(k)) return c >= 4; if (['nim', 'rad', 'ansicht'].includes(k)) return c >= 3; if (k === 'beet' || k === 'markt') return c >= 4; if (k === 'teilen') return c >= 2; if (['spiegel', 'muster', 'form', 'fehler', 'wandel'].includes(k)) return true; return c <= (['weg', 'zahl', 'eis', 'maschine', 'glueck'].includes(k) ? 4 : 3); }
/** Die Hand zeigt auf diese Aufgabe. Das Kind darf trotzdem überall hin. */
export function suggest(P, now, skills = SKILLS) { const last = P.hist.slice(-24), score = k => (pick(P, k, now).review ? 60 : 0) + (fits(P, k) ? 40 : 0) - (mastered(P, k) ? 30 : 0) - Math.min(35, last.filter(h => h.k === k).length * 5); return skills.reduce((a, b) => score(b) > score(a) ? b : a); }
export const suggestIsle = (P, now) => { const k = suggest(P, now); return IDS.find(i => ISLES[i].skills.includes(k)); };
/** Zusammenfassung für die Eltern. */
export function week(P, now) { const h = P.hist.filter(h => h.t > now - 7 * DAY && !h.x); return { n: h.length, clean: h.filter(clean).length, days: new Set(h.map(h => new Date(h.t).toDateString())).size }; }
