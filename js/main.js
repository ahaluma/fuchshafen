// Start, Bildschleife und die Wege zwischen Seekarte und Inseln.
import { loadArt, loadFox } from './art.js';
import { pause, setSound, unlock } from './audio.js';
import { Cargo } from './cargo.js';
import { Cubes } from './cubes.js';
import { G, drawParts, drawWipe, go, look } from './core.js';
import { Bach, Bruecken, Floss, Hase, Hebel } from './igel.js';
import { Unpack } from './gift.js';
import { Isle } from './isle.js';
import { GIFTS, ISLES, load, save, store } from './logic.js';
import { SeaMap, Shelf, Title } from './map.js';
import { openParents } from './parents.js';
import { openProfile } from './profil.js';
import { loadGift } from './things.js';
/** Neue Insel: hier eintragen, dazu ISLES in logic.js, LOOK in isle.js und ART in map.js. */
const WORK = { cargo: Cargo, cubes: Cubes, bach: Bach, hase: Hase, floss: Floss, bruecken: Bruecken, hebel: Hebel };
/** Geschenk eines Entdeckerorts, das gefunden, aber noch nicht ausgepackt ist. */
const FIND = { bruecken: 'bach', hebel: 'hebel' }, open = k => { const f = FIND[k], g = f && ISLES.igel.gold[f]; return f && G.P.found[f].done && !G.P.bag[g] ? g : null; };
const nav = {
  start: at => store.P.profile ? nav.enter(at) : openProfile(() => nav.enter(at)), enter: at => { G.P = store.P; G.P.played = true; save(); go(() => nav.map(), at.x, at.y); },
  title: () => new Title(nav), parents: openParents, map: from => new SeaMap({ ...nav, shelf: () => go(() => new Shelf(() => nav.map(from), nav)) }, from),
  isle: (id, carry) => new Isle(id, { map: () => go(() => nav.map(id)), shelf: () => go(() => new Shelf(() => nav.isle(id), nav)), work: k => open(k) ? new Unpack(id, nav, open(k)) : new WORK[k](() => { save(); go(() => open(k) ? new Unpack(id, nav, open(k)) : nav.isle(id)); }), unpack: () => new Unpack(id, nav) }, carry),
};
const cv = document.getElementById('game'), c = cv.getContext('2d'); let dpr = 1, finger = null, last = 0;
const edge = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('padding-' + k)) || 0;
function resize() { dpr = Math.min(2, devicePixelRatio || 1); G.W = innerWidth; G.H = innerHeight; cv.width = G.W * dpr; cv.height = G.H * dpr; for (const k of ['top', 'right', 'bottom', 'left']) G[k] = edge(k); }
const frame = dt => { G.T += dt; c.setTransform(dpr, 0, 0, dpr, 0, 0); if (!G.wipe?.make) G.scene.tick(dt); G.scene.draw(c); drawParts(c, dt); G.scene.drawButtons(c); G.scene.hand?.(c); drawWipe(c, dt); };
/** Nur für den Durchspieltest: ?test=4 lässt das Spiel viermal so schnell laufen. */
const test = new URLSearchParams(location.search).get('test'), SPEED = Number(test) || 1;
const loop = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); for (let i = 0; i < SPEED; i++) frame(dt); last = t; requestAnimationFrame(loop); };
const at = e => [e.clientX, e.clientY];
cv.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); if (finger !== null || G.wipe) return; finger = e.pointerId; try { cv.setPointerCapture(finger); } catch { /* egal */ } G.scene.onDown(...at(e)); });
cv.addEventListener('pointermove', e => { if (e.pointerId === finger) G.scene.onMove(...at(e)); });
cv.addEventListener('pointerup', e => { unlock(); if (e.pointerId === finger) { finger = null; G.scene.onUp(...at(e)); } });
cv.addEventListener('pointercancel', e => { if (e.pointerId === finger) { finger = null; G.scene.onUp(-999, -999); } });
addEventListener('resize', resize); document.addEventListener('visibilitychange', () => pause(document.hidden));
load(); G.P = store.P; setSound(store.sound); resize();
await loadArt(); await Promise.all([loadFox(look(store.P)), ...GIFTS.map(k => loadGift(k, 1))]);
G.scene = nav.title(); document.getElementById('wait').remove(); requestAnimationFrame(loop);
if (!store.P.profile) openProfile(() => nav.enter({ x: G.W / 2, y: G.H / 2 }));
if (test !== null) window.T = { G, nav, go, store, WORK };
