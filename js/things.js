// Zeichnungen, die es in Fuchsinseln noch nicht gibt: Bahn, Kran, Schiffe, Würfelhaus. Dazu Geschenke und ihre Schatten.
import { item, loadItem, spr } from './art.js';
import { INK, PAPER, box, dot, oval, path, poly, text } from './core.js';
const wheel = (c, x, r = 11) => { dot(c, x, -r, r, '#ffd23f', 4); };
const GOLD = '#ffc933';
const DRAW = {
  loco(c, q) { box(c, -50, -46, 66, 30, 9, q ? GOLD : '#e8435a'); box(c, 6, -80, 44, 64, 8, '#3f8efc'); box(c, 16, -70, 24, 22, 5, '#fff4dc'); box(c, 0, -90, 56, 12, 6, q ? '#e8435a' : '#ffd23f'); box(c, -42, -66, 16, 22, 3, INK, 0); [-36, -8, 30].forEach(x => wheel(c, x)); },
  wagon(c, q) { box(c, -46, -52, 92, 36, 7, q ? GOLD : '#35b36b'); for (const x of [-38, -12, 14]) box(c, x, -74, 24, 24, 4, '#ff9ad0', 2.5); [-28, 28].forEach(x => wheel(c, x)); path(c, 5, INK, [-46, -22], [-58, -22]); },
  station(c, q) { oval(c, 0, 2, 82, 12, 'rgba(11,53,80,.18)'); box(c, -66, -62, 132, 62, 4, '#fff1d6'); poly(c, q ? GOLD : '#ff6b5e', 3, [-80, -60], [-54, -96], [54, -96], [80, -60]); box(c, -16, -40, 32, 40, 12, '#a5673f'); for (const x of [-52, 28]) box(c, x, -44, 24, 22, 5, '#bfe6fa'); dot(c, 0, -78, 13, PAPER, 3); path(c, 3, INK, [0, -78], [0, -86]); path(c, 3, INK, [0, -78], [6, -75]); },
  signal(c, q) { oval(c, 0, 2, 34, 8, 'rgba(11,53,80,.18)'); box(c, -6, -112, 12, 112, 3, '#8fa3b5'); box(c, -24, -128, 48, 84, 14, q ? GOLD : '#35506b', 4); dot(c, 0, -106, 14, '#e8435a', 3); dot(c, 0, -69, 14, '#7ed957', 3); box(c, -20, -10, 40, 12, 4, '#a5673f'); },
  glocke(c, q) { oval(c, 0, 2, 54, 9, 'rgba(11,53,80,.18)'); for (const x of [-44, 34]) box(c, x, -104, 11, 104, 3, '#a5673f'); poly(c, q ? '#e8435a' : '#3f8efc', 4, [-62, -98], [0, -134], [62, -98]); dot(c, 0, -34, 9, INK); c.beginPath(); c.moveTo(-34, -40); c.quadraticCurveTo(-22, -50, -21, -70); c.arc(0, -72, 21, Math.PI, 0); c.quadraticCurveTo(22, -50, 34, -40); c.closePath(); c.fillStyle = GOLD; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); },
  koffer(c, q) { oval(c, 0, 2, 58, 9, 'rgba(11,53,80,.18)'); box(c, -16, -74, 32, 20, 8, null, 5); box(c, -52, -60, 104, 60, 12, q ? GOLD : '#c9703f', 4); for (const x of [-34, 22]) box(c, x, -60, 12, 60, 0, '#8a4a2a', 2.5); dot(c, 0, -28, 11, '#7ed957', 2.5); box(c, -36, -96, 72, 30, 9, '#5aa9ff', 4); dot(c, 0, -81, 5, '#ffd23f', 2); },
  bruecke(c, q) { box(c, -84, -60, 168, 60, 6, q ? '#f0a35e' : '#b9c4d0', 4); for (const x of [-42, 42]) { c.beginPath(); c.moveTo(x - 29, 2); c.lineTo(x - 29, -14); c.arc(x, -14, 29, Math.PI, 0); c.lineTo(x + 29, 2); c.closePath(); c.fillStyle = '#4bbdd0'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); } box(c, -92, -74, 184, 15, 5, q ? GOLD : '#e8435a', 4); for (const x of [-80, -28, 24, 76]) box(c, x - 3, -94, 7, 20, 2, '#a5673f', 2.5); path(c, 5, INK, [-82, -94], [82, -94]); },
  standuhr(c) { oval(c, 0, 2, 44, 8, 'rgba(11,53,80,.18)'); box(c, -40, -16, 80, 16, 5, '#e0a100', 4); box(c, -28, -92, 56, 78, 5, GOLD, 4); box(c, -15, -80, 30, 56, 6, '#7a4f33', 3); path(c, 4, GOLD, [0, -80], [0, -44]); dot(c, 0, -42, 9, '#ffe27a', 3); dot(c, 0, -112, 36, GOLD, 4); dot(c, 0, -112, 26, PAPER, 3); path(c, 5, '#e8435a', [0, -112], [0, -125]); path(c, 4, '#3f8efc', [0, -112], [15, -104]); dot(c, 0, -112, 3.5, INK); dot(c, 0, -152, 7, '#e8435a', 3); },
};
export const own = k => k in DRAW;
/** Geschenk mit dem Fußpunkt bei x,y. q ist 0 für schlicht, 1 für prächtig. */
export function gift(c, k, q, x, y, s, o = {}) { if (!own(k)) return item(c, k, q, x, y, s * (q ? .8 : 1), o); c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); DRAW[k](c, q); c.restore(); }
export const loadGift = (k, q) => own(k) ? null : loadItem(k, q);
const shade = new Map();
/** Umriss eines Geschenks, das noch fehlt. */
export function shadow(c, k, x, y, s) {
  if (!shade.has(k)) { const v = document.createElement('canvas'); v.width = 400; v.height = 400; const d = v.getContext('2d'); gift(d, k, 0, 200, 360, 2); d.globalCompositeOperation = 'source-in'; d.fillStyle = 'rgba(36,64,90,.28)'; d.fillRect(0, 0, 400, 400); shade.set(k, v); }
  c.drawImage(shade.get(k), x - 100 * s, y - 180 * s, 200 * s, 200 * s);
}
/** Schiff. Mitte des Decks bei x,y, halbe Breite w. */
export function ship(c, x, y, w, { col = '#e8435a', tag, cabin = true } = {}) {
  if (cabin) { box(c, x + w - 72, y - 78, 60, 80, 9, PAPER); box(c, x + w - 62, y - 66, 17, 17, 4, '#bfe6fa', 2.5); box(c, x + w - 39, y - 66, 17, 17, 4, '#bfe6fa', 2.5); box(c, x + w - 54, y - 116, 24, 40, 4, '#ffd23f'); }
  poly(c, col, 4, [x - w, y], [x + w + 16, y], [x + w - 24, y + 74], [x - w + 34, y + 74]); path(c, 7, PAPER, [x - w + 18, y + 16], [x + w - 4, y + 16]);
  if (tag != null) { const t = String(tag), f = 32, W = Math.max(70, t.length * 20 + 24); box(c, x - W / 2, y + 26, W, 40, 12, PAPER); text(c, t, x, y + 46, f); }
}
/** Hafenkran: Fuß bei x,y, Höhe h, Ausleger nach rechts bis r, Haken bei hx,hy. */
export function crane(c, x, y, h, r, hx, hy) {
  const t = y - h; path(c, 15, INK, [x, y], [x, t]); path(c, 8, '#ffd23f', [x, y], [x, t]); path(c, 4, INK, [x, t - 42], [x - 54, t]); path(c, 4, INK, [x, t - 42], [x + (r - x) * .7, t]); path(c, 9, INK, [x, t], [x, t - 42]);
  path(c, 15, INK, [x - 60, t], [r, t]); path(c, 8, '#ffd23f', [x - 60, t], [r, t]); box(c, x - 60, t + 4, 40, 32, 6, '#6a6ab0'); box(c, x - 28, y - 24, 56, 26, 6, '#ffd23f');
  path(c, 3.5, INK, [hx, t + 4], [hx, hy]); dot(c, hx, hy, 5, INK);
}
/** Der Igel, Fuß bei x,y, etwa so groß wie die anderen Tierfreunde. */
function hog(c, mood, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); oval(c, 0, 0, 58, 10, 'rgba(11,53,80,.18)'); const p = []; for (let i = 0; i <= 22; i++) { const a = Math.PI * (.92 + i / 22 * 1.16), r = i % 2 ? 62 : 74; p.push([Math.cos(a) * r, -46 + Math.sin(a) * r * .88]); } poly(c, '#8a5a3c', 4, [-56, -8], ...p, [56, -8]);
  c.beginPath(); c.ellipse(0, -38, 43, 38, 0, 0, 7); c.fillStyle = '#ffe3c2'; c.fill(); for (const a of [-1, 1]) { dot(c, a * 40, -72, 10, '#ffe3c2', 3); dot(c, a * 17, -48, 6.5, INK); dot(c, a * 17 + 2, -50.5, 2.2, '#fff'); dot(c, a * 29, -32, 6, '#ffb3a6'); oval(c, a * 20, -3, 13, 7, '#c98f5e'); }
  dot(c, 0, -37, 7, INK); c.beginPath(); if (mood === 'sad') c.arc(0, -13, 8, Math.PI * 1.15, Math.PI * 1.85); else if (mood === 'joy') { c.arc(0, -26, 11, 0, Math.PI); c.closePath(); c.fillStyle = '#e8435a'; c.fill(); } else c.arc(0, -29, 10, .3, Math.PI - .3); c.lineWidth = 3.5; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.restore();
}
export const petArt = (c, k, mood, x, y, s) => k === 'igel' ? hog(c, mood, x, y, s) : spr(c, k + '-' + mood, x, y, s);
/** Lage eines Feldes im Schrägbild: Mitte der Oberseite in Höhe z. */
export const iso = (x, y, z, w, d, a) => [(x - y - (w - d) / 2) * a, (x + y - (w + d) / 2 + 1) * a / 2 - z * a * .9];
/** Farben der Blöcke: oben, links, rechts. Ohne Auswahl hat jedes Stockwerk seine eigene der ersten drei. */
export const FARBEN = [['#ff6b5e', '#c94a40', '#e65a4e'], ['#ffd23f', '#d9a91c', '#efbd2b'], ['#7ed957', '#4fae33', '#66c444'], ['#5aa9ff', '#2f74c9', '#438fe6'], ['#c08bff', '#8350c9', '#a06ce6'], ['#ff9ad0', '#cf5f9c', '#ea7db8']];
/** Würfelhaus im Schrägbild, Mitte des Bodens bei 0,0. */
export function cubesArt(c, h, a, { floor = true, roof = false, mark, tree, tint, line = 2.5, grow = 1 } = {}) {
  const d = h.length, w = h[0].length, top = (x, y, z) => { const [X, Y] = iso(x, y, z, w, d, a); return [[X, Y - a / 2], [X + a, Y], [X, Y + a / 2], [X - a, Y]]; };
  if (floor) for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) poly(c, '#e9cf9c', line, ...top(x, y, 0));
  if (tree) { const [X, Y] = iso(tree[0], tree[1], 0, w, d, a); spr(c, 'pine', X, Y + (tree[1] || tree[0] ? 0 : -a * .2), a / 62); }
  for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
    for (let z = 1; z <= h[y][x]; z++) {
      const t = top(x, y, z), b = top(x, y, z - 1), [O, D, M] = FARBEN[tint?.[y]?.[x]?.[z - 1] ?? (z - 1) % 3] || FARBEN[0];
      poly(c, D, line, t[3], t[2], b[2], b[3]); poly(c, M, line, t[2], t[1], b[1], b[2]); poly(c, O, line, ...t);
      if (roof) { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = m(t[3], b[2]), r = m(t[2], b[1]), e = a * .2; poly(c, '#bfe6fa', line * .8, [l[0] - e, l[1] - e * 1.5], [l[0] + e, l[1] - e * .5], [l[0] + e, l[1] + e * 1.5], [l[0] - e, l[1] + e * .5]); poly(c, '#bfe6fa', line * .8, [r[0] - e, r[1] - e * .5], [r[0] + e, r[1] - e * 1.5], [r[0] + e, r[1] + e * .5], [r[0] - e, r[1] + e * 1.5]); }
    }
    if (roof && h[y][x]) { const t = top(x, y, h[y][x]), p = [t[0][0], t[0][1] + a * .5 - a * .8 * grow]; poly(c, '#6a5acd', line, t[3], t[2], p); poly(c, '#8a7bea', line, t[2], t[1], p); }
    const k = mark?.(x, y); if (k) { const [X, Y] = iso(x, y, h[y][x], w, d, a); dot(c, X, Y, a * .3, k === 'ok' ? '#7ed957' : PAPER, line); if (k === 'ok') path(c, a * .1, PAPER, [X - a * .13, Y], [X - a * .02, Y + a * .11], [X + a * .15, Y - a * .11]); else path(c, a * .1, '#e8435a', ...(k === 'auf' ? [[X - a * .13, Y + a * .05], [X, Y - a * .12], [X + a * .13, Y + a * .05]] : [[X - a * .13, Y - a * .05], [X, Y + a * .12], [X + a * .13, Y - a * .05]])); }
  }
}
/** Hammer, Mitte bei 0,0, etwa 60 groß. */
export function hammer(c) { c.save(); c.rotate(.6); box(c, -5, -14, 11, 46, 5, '#c98f5e', 3); box(c, -25, -30, 44, 21, 6, '#8fa3b5', 3); box(c, 17, -27, 9, 15, 3, '#6b7f92', 3); c.restore(); }
/** Plan von oben mit Zahlen, in derselben Schräglage wie die Baustelle. */
export function planArt(c, h, a, tree) { const d = h.length, w = h[0].length; cubesArt(c, h.map(r => r.map(() => 0)), a); for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) { const [X, Y] = iso(x, y, 0, w, d, a); text(c, h[y][x], X, Y, a * .82); } if (tree) { const [X, Y] = iso(tree[0], tree[1], 0, w, d, a); spr(c, 'pine', X, Y, a / 62); } }
/** Feld unter dem Finger, auch wenn man eine Seite des Turms trifft. Vordere Türme zuerst. */
export function pickCube(h, a, px, py) {
  const d = h.length, w = h[0].length, cells = []; for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) cells.push([x, y]);
  return cells.sort((p, q) => q[0] + q[1] - p[0] - p[1]).find(([x, y]) => { const [X, Y] = iso(x, y, h[y][x], w, d, a), foot = iso(x, y, 0, w, d, a)[1], u = Math.abs(px - X) / a; return u <= 1 && py >= Y - (1 - u) * a / 2 && py <= foot + (1 - u) * a / 2; }) || null;
}
