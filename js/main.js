// Start, Bildschleife und die Wege zwischen Seekarte und Inseln.
import { loadArt, loadFox } from './art.js';
import { pause, setSound, unlock } from './audio.js';
import { Fahrplan, Gleis, Runden, Uhr } from './bahn.js';
import { Ansicht } from './ansicht.js';
import { Cargo } from './cargo.js';
import { Cubes } from './cubes.js';
import { G, drawParts, drawWipe, go, look } from './core.js';
import { Becher, Eis, Weg, Zahl } from './eis.js';
import { Spiegel } from './falter.js';
import { Fang } from './fang.js';
import { Augen, Nim, Rad } from './krake.js';
import { Beet, Reihen, Teilen } from './obst.js';
import { Rutsche, Spielhaus } from './spielhaus.js';
import { Glueck, Plan, Platz, Treppe } from './strand.js';
import { Blick, Maschine, Sortier, Specht, Vogel, Wippe } from './wald.js';
import { Wandel } from './wandel.js';
import { Krug, Umfuell, Waage } from './wasser.js';
import { Bruch } from './wasserwerk.js';
import { Schrift, Stellen } from './zahlen.js';
import { Achsen, Form } from './spiegel.js';
import { Markt } from './stand.js';
import { Fehler, Muster } from './steine.js';
import { Bach, Bruecken, Floss, Hase, Hebel, Stimmt } from './igel.js';
import { schenke } from './gift.js';
import { Heimat } from './heimat.js';
import { Isle } from './isle.js';
import { GIFTS, IDS, ISLES, load, save, store } from './logic.js';
import { setProfile } from './lernen.js';
import { SeaMap, Shelf, Title } from './map.js';
import { checkTurn, offline, sideways } from './geraet.js';
import { openParents } from './parents.js';
import { openProfile } from './profil.js';
import { setLang } from './texte.js';
import { Harbor, Houses, Sky } from './sterne.js';
import { loadGift } from './things.js';
/** Neue Insel: hier eintragen, dazu ISLES in logic.js, LOOK in isle.js und ART in map.js. */
const WORK = { bruch: Bruch, krug: Krug, waage: Waage, umfuellen: Umfuell, nim: Nim, rad: Rad, fang: Fang, augen: Augen, stellen: Stellen, schrift: Schrift, ansicht: Ansicht, wandel: Wandel, uhr: Uhr, gleis: Gleis, fahrplan: Fahrplan, runden: Runden, cargo: Cargo, cubes: Cubes, bach: Bach, hase: Hase, stimmt: Stimmt, floss: Floss, bruecken: Bruecken, hebel: Hebel, weg: Weg, zahl: Zahl, eis: Eis, becher: Becher, beet: Beet, teilen: Teilen, markt: Markt, reihen: Reihen, spiegel: Spiegel, muster: Muster, fehler: Fehler, form: Form, achsen: Achsen, sortier: Sortier, blick: Blick, vogel: Vogel, specht: Specht, wippe: Wippe, plan: Plan, treppe: Treppe, platz: Platz, glueck: Glueck, maschine: Maschine, haus: Spielhaus, rutsch: Rutsche };
/** Geschenk eines Entdeckerorts, das gefunden, aber noch nicht in der Tasche ist. */
const FIND = { bruecken: 'bach', hebel: 'hebel', becher: 'sorten', reihen: 'beete', achsen: 'achsen', runden: 'runden', umfuellen: 'umfuellen', augen: 'augen' }, open = k => { const f = FIND[k], g = f && IDS.map(i => ISLES[i].gold?.[f]).find(Boolean); return f && G.P.found[f].done && !G.P.bag[g] ? g : null; };
const nav = {
  start: at => store.P.profile ? nav.enter(at) : openProfile(() => nav.enter(at)), enter: at => { if (!store.P.profile) return nav.start(at); G.P = store.P; G.P.played = true; save(); go(() => nav.home(), at.x, at.y); },
  /** Die Heimatinsel verbindet alles: Von hier fährt das Boot los, hier stehen Haus, Sterne und Geschenke. */
  home: carry => new Heimat({ title: () => go(() => nav.title()), map: (...at) => go(() => nav.map('heim'), ...at), sky: (...at) => go(() => new Sky(() => nav.home()), ...at), harbor: (...at) => go(() => new Harbor(() => nav.home()), ...at), houses: (...at) => go(() => new Houses(() => nav.home()), ...at), shelf: () => go(() => new Shelf(() => nav.home(), nav)) }, carry),
  title: () => new Title(nav), parents: openParents, map: from => new SeaMap({ ...nav, shelf: () => go(() => new Shelf(() => nav.map(from), nav)) }, from),
  isle: id => new Isle(id, { map: () => go(() => nav.map(id)), work: k => new WORK[k](r => r || open(k) ? schenke(id, open(k), () => go(() => nav.isle(id))) : go(() => nav.isle(id))) }),
};
const cv = document.getElementById('game'), c = cv.getContext('2d'); let dpr = 1, finger = null, last = 0, rot = false;
const edge = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('padding-' + k)) || 0;
/**
 * Das Spiel ist für das Querformat gebaut. Hochkant bittet geraet.js, das Handy zu drehen. Klappt das nicht, etwa wegen der Drehsperre,
 * zeichnet „Quer spielen“ das Bild selbst quer. Die Seiten für Eltern bleiben aufrecht.
 */
function resize() {
  const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, [t, r, b, l] = ['top', 'right', 'bottom', 'left'].map(edge); dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr;
  rot = sideways(w, h); const all = rot ? h : w; G.H = rot ? w : h; [G.ox, G.top, G.ir, G.bottom] = rot ? [t, r, b, l] : [l, t, r, b]; G.full = all - G.ox - G.ir; G.left = G.right = 0; G.phone = G.H <= 480 && G.full > G.H * 1.25; checkTurn(resize);
}
/** Streifen neben der Kamera: Flächen, die bis zum Bildrand reichen, gehen dort weiter. Figuren dürfen ohnehin hineinragen. */
const fill = c.fillRect.bind(c); c.fillRect = (x, y, w, h) => { const m = c.getTransform(), o = rot ? m.f : m.e, k = Math.hypot(m.a, m.b) / dpr; if (Math.abs(o - G.ox * dpr) > 1 || (!G.ox && !G.ir)) return fill(x, y, w, h); const l = x <= 0 ? G.ox / k : 0, r = (x + w) * k >= G.W && !G.scene?.side ? G.ir / k : 0; fill(x - l, y, w + l + r, h); };
const base = () => rot ? c.setTransform(0, dpr, -dpr, 0, cv.width, G.ox * dpr) : c.setTransform(dpr, 0, 0, dpr, G.ox * dpr, 0);
const frame = dt => { G.T += dt; base(); if (!G.wipe?.make) G.scene.tick(dt); G.scene.draw(c); drawParts(c, dt); G.scene.drawButtons(c); G.scene.hand?.(c); if (G.gabe) { G.gabe.tick(dt); G.gabe.draw(c); drawParts(c, 0); } drawWipe(c, dt); };
/** Nur für den Durchspieltest: ?test=4 lässt das Spiel viermal so schnell laufen. */
const test = new URLSearchParams(location.search).get('test'), SPEED = Number(test) || 1;
const loop = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); for (let i = 0; i < SPEED; i++) frame(dt); last = t; requestAnimationFrame(loop); };
const at = e => rot ? [e.clientY - G.ox, cv.clientWidth - e.clientX] : [e.clientX - G.ox, e.clientY], screen = (x, y) => rot ? [cv.clientWidth - y, x + G.ox] : [x + G.ox, y];
cv.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); if (finger !== null || G.wipe) return; finger = e.pointerId; try { cv.setPointerCapture(finger); } catch { /* egal */ } G.scene.onDown(...at(e)); });
cv.addEventListener('pointermove', e => { if (e.pointerId === finger) G.scene.onMove(...at(e)); });
cv.addEventListener('pointerup', e => { unlock(); if (e.pointerId === finger) { finger = null; G.scene.onUp(...at(e)); } });
cv.addEventListener('pointercancel', e => { if (e.pointerId === finger) { finger = null; G.scene.onUp(-999, -999); } });
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 350)); document.addEventListener('gesturestart', e => e.preventDefault()); cv.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('visibilitychange', () => pause(document.hidden));
load(); if (store.P.profile) setProfile(store.P, store.P.profile); /* Neue Aufgaben beginnen auf der Stufe des Kindes */ setLang(store.lang); G.P = store.P; setSound(store.sound); resize();
await loadArt(); await Promise.all([loadFox(look(store.P)), ...GIFTS.map(k => loadGift(k, 1))]);
G.scene = nav.title(); document.getElementById('wait').remove(); requestAnimationFrame(loop);
if (!store.P.profile) openProfile(() => nav.enter({ x: G.W / 2, y: G.H / 2 }));
offline();
if (test !== null) window.T = { G, screen, nav, go, store, WORK };
