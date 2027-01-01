import test from 'node:test'; import assert from 'node:assert/strict';
import * as L from '../js/logic.js';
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
