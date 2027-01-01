// Elternbereich hinter einer Malaufgabe. Hier, und nur hier, gibt es Text.
import { setSound } from './audio.js';
import { G } from './core.js';
import { mastered, needsClass, pick, setProfile, suggest, week } from './lernen.js';
import { openProfile } from './profil.js';
import { EVERY, IDS, ISLES, allGifts, fresh, save, store } from './logic.js';
const el = document.getElementById('parents');
const STEP = {
  bach: ['Ein Brett, genau so lang wie der Bach', 'Ergänzen bis 5', 'Freunde der Fünf', 'Zahlen von 6 bis 9 zerlegen', 'Freunde der Zehn'],
  hase: ['Jedem Kaninchen eine Möhre, bis 3', 'Bis 6 zählen', 'Die Anzahl im Kopf behalten', 'Ziffern von 4 bis 9', 'Ergänzen bis 10'],
  floss: ['Gleich viele, bis 3', 'Gleich viele, bis 6', 'Auffüllen, bis beide Seiten gleich sind', 'Ein Gewicht zerlegen', 'Zwei Gewichte ausgleichen'],
  cargo: ['Zehn Kisten bündeln, bis 20', 'Paletten und Kisten laden, bis 70', 'Zwei Ladungen ohne Übertrag', 'Zwei Ladungen mit Übertrag', 'Herausgeben und eine Palette öffnen'],
  cubes: ['Kleines Haus nach Bild', 'Zwei Stockwerke nach Bild', 'Größeres Haus nach Bild', 'Nach Zahlenplan von oben', 'Nach gedrehtem Zahlenplan'],
};
const ISLE = { igel: 'Igelinsel', cargo: 'Kisteninsel', cubes: 'Bauinsel' };
const NAME = { bach: 'Bach: Längen und Zerlegen', hase: 'Kaninchen: Zählen', floss: 'Floß: gleich viele', cargo: 'Zehner und Einer', cubes: 'Räumliches Denken' };
const TALK = { igel: 'Zuhause: Den Tisch decken lassen. Frage: „Reicht es für alle, oder fehlt noch etwas?“', cargo: 'Zuhause: 34 und 28 Klötzchen in Zehnern zusammenlegen. Frage: „Warum gibt es jetzt einen Zehner mehr?“', cubes: 'Zuhause: Einen kleinen Turm aus Klötzen bauen und von oben zeichnen. Frage: „Was siehst du von der anderen Seite?“' };
const btn = (t, f, c = '') => { const b = document.createElement('button'); b.textContent = t; b.className = c; b.onclick = f; return b; };
const tag = (n, t, ...kids) => { const e = document.createElement(n); if (t) e.textContent = t; e.append(...kids); return e; };
const close = () => { el.hidden = true; el.replaceChildren(); };
export function openParents() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), i = tag('input'), f = tag('form'); i.inputMode = 'numeric'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Ergebnis');
  f.append(tag('h1', 'Für Eltern'), tag('p', `Wie viel ist ${a} × ${b}?`), i, tag('div', '', btn('Zurück', e => { e.preventDefault(); close(); }), btn('Weiter', () => {}, 'main'))); f.lastChild.className = 'row'; f.className = 'sheet gate'; f.onsubmit = e => { e.preventDefault(); if (+i.value === a * b) sheet(); else { i.value = ''; i.focus(); } }; f.querySelector('button').type = 'button'; el.replaceChildren(f); el.hidden = false; i.focus();
}
function sheet(ask = false) {
  const s = tag('div'); s.className = 'sheet'; const h = tag('header', '', tag('h1', 'Für Eltern'), btn('Zurück zum Spiel', close, 'main')); s.append(h, tag('p', `Dies ist ein Probestück mit drei Inseln. Ein Geschenk gibt es nach jeder ${EVERY === 3 ? 'dritten' : 'fünften'} gelösten Aufgabe einer Insel.`));
  const snd = btn(store.sound ? 'Ton ausschalten' : 'Ton einschalten', () => { store.sound = !store.sound; setSound(store.sound); save(); sheet(); }); s.append(snd);
  const P = store.P, p = P.profile, now = Date.now(), w = week(P, now), row = (...b) => { const r = tag('div', '', ...b); r.className = 'row'; return r; };
  s.append(tag('h2', p ? p.name : 'Noch kein Profil')); if (p) s.append(tag('p', `${p.age} Jahre${needsClass(p.age) ? `, ${p.klasse ? `${p.klasse}. Klasse` : 'noch nicht in der Schule'}` : ''}`)); s.append(row(btn(p ? 'Profil ändern' : 'Profil anlegen', () => openProfile(() => sheet(), () => sheet()))));
  s.append(tag('h2', 'Letzte sieben Tage'), tag('p', w.n ? `${w.n} ${w.n === 1 ? 'Aufgabe' : 'Aufgaben'} an ${w.days} ${w.days === 1 ? 'Tag' : 'Tagen'} gelöst, davon ${w.clean} ohne Fehler und ohne Hilfe.` : 'Noch keine Aufgabe gelöst.'));
  const k = suggest(P, now); if (p) s.append(tag('p', `Als Nächstes schlägt das Spiel vor: ${NAME[k]}${pick(P, k, now).review ? ' (Wiederholung)' : ''}.`));
  s.append(tag('h2', 'Lernstand'));
  for (const id of IDS) { s.append(tag('h3', `${ISLE[id]}: ${allGifts(id).filter(k => P.bag[k]).length} von ${allGifts(id).length} Geschenken`)); for (const k of ISLES[id].skills) s.append(tag('p', `${NAME[k]}. Stufe ${P[k].l + 1} von 5: ${STEP[k][P[k].l]}. ${mastered(P, k) ? 'Sitzt. ' : ''}${P[k].solved} gelöst.`)); if (id === 'igel') s.append(tag('p', `Entdeckerorte für Größere: alle Brücken ${P.found.bach.done ? 'gefunden' : 'noch offen'}, Hebel am Floß ${P.found.hebel.done ? 'entdeckt' : 'noch offen'}.`)); s.append(tag('p', TALK[id])); }
  if (P.hist.length) { const l = tag('ul'); for (const h of P.hist.slice(-10).reverse()) l.append(tag('li', `${new Date(h.t).toLocaleString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}: ${NAME[h.k]}, Stufe ${h.l + 1}, ${h.x ? 'abgebrochen' : h.m ? `gelöst nach ${h.m} ${h.m === 1 ? 'Fehler' : 'Fehlern'}` : h.h ? 'mit Hilfe gelöst' : 'gleich gelöst'}${h.r ? ', Wiederholung' : ''}`)); s.append(tag('h2', 'Zuletzt gespielt'), l); }
  s.append(tag('h2', 'Von vorne beginnen')); if (ask) s.append(tag('p', 'Alle Geschenke, der Lernstand und der Spielverlauf werden gelöscht. Das Profil bleibt.'), row(btn('Ja, Spielstand löschen', () => { const old = store.P; store.P = fresh(old.scarf); if (old.profile) setProfile(store.P, old.profile); G.P = store.P; save(); sheet(); }, 'danger'), btn('Behalten', () => sheet()))); else s.append(row(btn('Spielstand löschen', () => sheet(true))));
  el.replaceChildren(s); el.hidden = false;
}
