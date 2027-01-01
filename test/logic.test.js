import test from 'node:test'; import assert from 'node:assert/strict';
import * as L from '../js/logic.js'; import * as S from '../js/lernen.js';
import { T } from '../js/texte.js'; import { readFileSync, readdirSync } from 'node:fs';
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
test('Kisten: jede Aufgabe passt zu ihrer Stufe', () => { for (let l = 0; l <= L.CARGO_MAX; l++) { const r = rng(7 + l); for (let i = 0; i < 2000; i++) { const t = L.cargo(l, r); assert.ok(t.goal > 0 && t.goal < 100);
  if (t.kind === 'fill') assert.ok(t.start >= 0 && t.start < t.goal);
  if (t.kind === 'join') { assert.equal(t.a + t.b, t.goal); assert.equal(t.a % 10 + t.b % 10 >= 10, l === 3); }
  if (t.kind === 'give') { assert.equal(t.a - t.b, t.goal); assert.ok(t.b % 10 > t.a % 10); } } } });
test('Würfel: kein Würfel ist verdeckt, Drehung stimmt', () => { for (let l = 0; l <= L.CUBE_MAX; l++) { const r = rng(3 + l); for (let i = 0; i < 1000; i++) { const t = L.cubes(l, r);
  t.h.forEach((row, y) => row.forEach((v, x) => { if (y) assert.ok(v <= t.h[y - 1][x]); if (x) assert.ok(v <= row[x - 1]); }));
  let q = t.h; for (let k = 0; k < 4; k++) q = L.turned(q); assert.ok(L.same(q, t.h)); } } });
test('Stufen steigen schnell und fallen nach zwei Fehlern', () => { const s = L.newSkill(); L.learn(s, 0, false, 4); L.learn(s, 0, false, 4); assert.equal(s.l, 2); L.learn(s, 2, false, 4); assert.equal(s.l, 1); L.learn(s, 0, false, 4); assert.equal(s.l, 1); L.learn(s, 0, false, 4); L.learn(s, 0, false, 4); assert.equal(s.l, 2); });
test('Geschenke: jede Insel hat ihre eigenen, dann werden sie schöner', () => { const P = L.fresh(0); for (const id of L.IDS) { const seen = []; for (let i = 1; i <= 40; i++) { P[L.ISLES[id].skills[0]].solved++; while (L.waiting(P, id) > 0) { const g = L.take(P, id); assert.equal(L.isleOf(g.k), id); seen.push(g.k + g.up); } } assert.equal(new Set(seen).size, 10); assert.ok(L.setReady(P, id)); assert.equal(L.nextGift(P, id), null); } });
test('Kaputter Spielstand lädt trotzdem', () => { for (const x of [null, 5, {}, { bag: { loco: 99, quatsch: 1 }, cargo: { l: 77 }, homes: [3], place: { loco: 1 } }]) { const P = L.clean(x, 1); assert.ok(P.cargo.l <= L.CARGO_MAX); assert.ok(!P.bag.quatsch); } });

test('Igelinsel: jede Aufgabe ist lösbar', () => { for (let l = 0; l <= 4; l++) { const r = rng(11 + l); for (let i = 0; i < 1500; i++) {
  const b = L.bach(l, r), rest = b.n - L.torque(b.start); assert.ok(rest > 0 && L.canFill(rest, b.sizes), JSON.stringify(b)); assert.ok(b.sizes.every(v => v >= 1 && v <= 10));
  const h = L.hase(l, r); assert.ok(h.start < h.n && h.n <= 10); const f = L.floss(l, r), d = L.torque(f.left) - L.torque(f.start); assert.ok(d > 0 && L.canFill(d, f.sizes), JSON.stringify(f)); } } });
test('Entdeckerorte: Anzahl der Brücken und Hebel stimmen', () => { const all = n => n ? Array.from({ length: n }, (_, i) => i + 1).flatMap(v => all(n - v).map(r => [v, ...r])) : [[]]; for (const n of [2, 3, 4, 5]) assert.equal(new Set(all(n).map(L.bridgeKey)).size, L.ways(n)); const r = rng(5); for (const q of [...L.HEBEL, ...Array.from({ length: 200 }, () => L.hebelRandom(r))]) { assert.equal(L.torque(q.left), L.torque(q.sol)); assert.equal(q.sol.length, q.k); } });
test('Alter Spielstand ohne Igelinsel bleibt erhalten', () => { const P = L.clean({ played: true, cargo: { l: 2, solved: 7 }, cubes: { l: 1, solved: 3 }, got: { cargo: 2, cubes: 1 }, bag: { loco: 1, wagon: 1, windmill: 1 } }, 0); assert.equal(P.cargo.solved, 7); assert.equal(P.got.cargo, 2); assert.equal(P.bag.loco, 1); assert.equal(P.bach.solved, 0); assert.equal(L.waiting(P, 'igel'), 0); });

/* ---------- Profil und Spielsteuerung ---------- */
const kid = (age, klasse) => { const P = L.fresh(); assert.ok(S.setProfile(P, { name: 'Mia', age, klasse })); return P; };
const T0 = 1.8e12, run = (P, k, misses, now = T0) => { const p = S.pick(P, k, now); S.finish(P, k, { ...p, misses, shown: false, sec: 20 }, now); return p; };
test('Profil: Name, Alter und im Grundschulalter die Klasse sind Pflicht', () => { for (const bad of [null, {}, { name: ' ', age: 5 }, { name: 'Mia' }, { name: 'Mia', age: 3 }, { name: 'Mia', age: 7 }, { name: 'Mia', age: 7, klasse: 9 }]) assert.equal(S.setProfile(L.fresh(), bad), false); kid(5); kid(6, 0); kid(8, 3); kid(11); });
test('Startstufen steigen mit Alter und Klasse', () => { const row = [kid(4), kid(5), kid(6, 0), kid(6, 1), kid(7, 2), kid(8, 3), kid(9, 4), kid(12)]; for (const k of L.SKILLS) row.reduce((a, b) => { assert.ok(b[k].l >= a[k].l, k); return b; }); assert.equal(row[0].bach.l, 0); assert.equal(row[6].cargo.l, 4); });
test('Ein neues Alter ändert nichts an dem, was schon gespielt ist', () => { const P = kid(4); run(P, 'bach', 0); const l = P.bach.l; S.setProfile(P, { name: 'Mia', age: 9, klasse: 4 }); assert.equal(P.bach.l, l); assert.equal(P.hase.l, 4); });
test('Geschaffte Stufen kommen nach 2, 5 und 10 Tagen wieder', () => { const P = kid(4); run(P, 'bach', 0); assert.equal(P.bach.l, 1); assert.equal(S.pick(P, 'bach', T0 + S.DAY).review, false); let t = T0; for (const d of S.REVIEW) { t += d * S.DAY; assert.deepEqual(run(P, 'bach', 0, t), { l: 0, review: true }); } assert.equal(S.pick(P, 'bach', t + 99 * S.DAY).review, false); assert.equal(P.bach.l, 1); });
test('Misslingt die Wiederholung, geht es dort weiter', () => { const P = kid(4); run(P, 'bach', 0); run(P, 'bach', 1, T0 + 3 * S.DAY); assert.equal(P.bach.l, 0); });
test('Abbrechen zählt erst nach zwei Fehlversuchen', () => { const P = kid(7, 2), r = { l: 3, misses: 1, shown: false, sec: 5 }; S.giveUp(P, 'bach', r, T0); assert.equal(P.bach.l, 3); S.giveUp(P, 'bach', { ...r, misses: 2 }, T0); assert.equal(P.bach.l, 2); assert.equal(P.hist.length, 1); });
test('Der Vorschlag passt zum Kind und wechselt ab', () => { assert.equal(S.suggestIsle(kid(4), T0), 'igel'); assert.equal(S.suggestIsle(kid(8, 3), T0), 'cargo'); const P = kid(4), seen = new Set(); for (let i = 0; i < 9; i++) { const k = S.suggest(P, T0); seen.add(k); run(P, k, 1); } assert.deepEqual([...seen].sort(), ['bach', 'floss', 'hase']); });
test('Profil und Spielverlauf überstehen das Speichern', () => { const P = kid(7, 2); run(P, 'cargo', 0); const Q = L.clean(JSON.parse(JSON.stringify(P))); assert.deepEqual(Q.profile, P.profile); assert.deepEqual(Q.hist, P.hist); assert.deepEqual(Q.due, P.due); });
test('Aus dem ersten Probestück wird der am weitesten gespielte Platz übernommen', () => { const P = L.fromOld({ slots: [{ cargo: { solved: 2 } }, { cargo: { solved: 9, l: 3 }, bag: { loco: 1 } }, null] }); assert.equal(P.cargo.solved, 9); assert.equal(P.bag.loco, 1); assert.equal(P.scarf, 1); assert.equal(P.profile, null); });

/* ---------- Aufgaben rückwärts bauen und unabhängig prüfen ---------- */
const MAKE = { cargo: L.cargo, cubes: L.cubes, bach: L.bach, hase: L.hase, floss: L.floss, hebel: (l, r) => L.hebelRandom(r) };
const each = (n, f) => { for (const k in MAKE) for (let l = 0; l < 5; l++) { const r = rng(101 + l); for (let i = 0; i < n; i++) f(k, l, MAKE[k](l, r)); } };
test('Jede Aufgabe bringt ihre Lösung mit, und der Prüfer nimmt sie an', () => each(3000, (k, l, q) => { assert.ok(L.pruefe(k, q, q.sol).ok, JSON.stringify([k, l, q])); const s = { bach: 1, floss: 1 }[k]; if (s) { assert.deepEqual(q.sol.slice(0, q.start.length), q.start); assert.ok(q.sol.slice(q.start.length).every(v => q.sizes.includes(v))); assert.ok(q.sol.length > q.start.length); } if (k === 'floss') assert.ok(q.sol.length <= 10 && L.sum(q.sol) <= 12); }));
test('Der Prüfer braucht die gebaute Lösung nicht', () => each(300, (k, l, q) => { const { sol, ...bare } = q; assert.ok(L.pruefe(k, bare, sol).ok); }));
test('Der Prüfer nimmt genau die richtigen Antworten an, auch andere als die gebaute', () => { let other = 0;
  each(150, (k, l, q) => { const seen = JSON.stringify(q.sol), check = (a, want) => { assert.equal(L.pruefe(k, q, a).ok, want, JSON.stringify([k, q, a])); if (want && JSON.stringify(a) !== seen) other++; };
    if (k === 'cargo') { const want = { fill: q.goal, join: q.a + q.b, give: q.b }[q.kind]; for (let z = 0; z < 10; z++) for (let e = 0; e < 20; e++) check({ z, e }, z * 10 + e === want); }
    if (k === 'hase') for (let n = 0; n <= 10; n++) check(n, n === q.n);
    if (k === 'bach' || k === 'floss') { const goal = k === 'bach' ? q.n : L.sum(q.left), rest = goal - L.sum(q.start); for (let d = -1; d <= 1; d++) if (rest + d > 0) for (const a of L.fills(rest + d, q.sizes).slice(0, 40)) check([...q.start, ...a], d === 0); }
    if (k === 'cubes') q.h.forEach((row, y) => row.forEach((_, x) => { for (const d of [-1, 1]) { const h = q.h.map(r => [...r]); h[y][x] += d; check(h, false); } }));
    if (k === 'hebel') { for (let d = 1; d <= 4; d++) check([d], false); for (let a = 1; a <= 4; a++) for (let b = 1; b <= 4; b++) check([a, b], a !== b && a + b === L.sum(q.left)); } });
  assert.ok(other > 100); });
test('Die Hand kennt jeden Weg am Hebel', () => { assert.deepEqual(L.hebelWege({ left: [1, 4], k: 2 }), [[1, 4], [2, 3]]); for (const q of L.HEBEL) assert.ok(L.hebelWege(q).length); });
test('Die Aufgaben bleiben abwechslungsreich', () => { for (const k in MAKE) for (let l = 0; l < 5; l++) { const r = rng(9 + l), s = new Set(); for (let i = 0; i < 400; i++) { const { sol, ...q } = MAKE[k](l, r); s.add(JSON.stringify(q)); } assert.ok(s.size >= (l ? 4 : 3), `${k} ${l} ${s.size}`); } });

test('Jede Sprache hat dieselben Texte wie Deutsch', () => { const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}:${typeof v}`]).sort(); for (const l in T) assert.deepEqual(keys(T[l]), keys(T.de), l); });
test('Der Offline-Speicher kennt alle Spieldateien', () => { const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8'); for (const f of readdirSync(new URL('../js', import.meta.url))) assert.ok(sw.includes(`'js/${f}'`), f); });
test('Ohne Profil geht kein Spiel', () => { const P = L.clean({ played: true, cargo: { solved: 3 } }); assert.equal(P.profile, null); });
