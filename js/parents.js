// Elternbereich hinter einer Malaufgabe. Hier, und nur hier, gibt es Text.
import { setSound } from './audio.js';
import { EVERY, IDS, ISLES, allGifts, fresh, save, store } from './logic.js';
const el = document.getElementById('parents'), SC = ['Rot', 'Blau', 'Grün'];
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
function sheet(ask = -1) {
  const s = tag('div'); s.className = 'sheet'; const h = tag('header', '', tag('h1', 'Für Eltern'), btn('Zurück zum Spiel', close, 'main')); s.append(h, tag('p', `Dies ist ein Probestück mit drei Inseln. Ein Geschenk gibt es nach jeder ${EVERY === 3 ? 'dritten' : 'fünften'} gelösten Aufgabe einer Insel.`));
  const snd = btn(store.sound ? 'Ton ausschalten' : 'Ton einschalten', () => { store.sound = !store.sound; setSound(store.sound); save(); sheet(); }); s.append(snd);
  store.slots.forEach((P, i) => { const c = tag('section', '', tag('h2', `Fuchs mit Schal in ${SC[i]}`)); if (!P.played) c.append(tag('p', 'Noch nicht gespielt.')); else { for (const id of IDS) { c.append(tag('h3', `${ISLE[id]}: ${allGifts(id).filter(k => P.bag[k]).length} von ${allGifts(id).length} Geschenken`)); for (const k of ISLES[id].skills) c.append(tag('p', `${NAME[k]}. Stufe ${P[k].l + 1} von 5: ${STEP[k][P[k].l]}. ${P[k].solved} gelöst.`)); if (id === 'igel') c.append(tag('p', `Entdeckerorte für Größere: alle Brücken ${P.found.bach.done ? 'gefunden' : 'noch offen'}, Hebel am Floß ${P.found.hebel.done ? 'entdeckt' : 'noch offen'}.`)); c.append(tag('p', TALK[id])); } const r = tag('div'); r.className = 'row'; if (ask === i) r.append(btn('Ja, Spielstand löschen', () => { store.slots[i] = fresh(i); save(); sheet(); }, 'danger'), btn('Behalten', () => sheet())); else r.append(btn('Von vorne beginnen', () => sheet(i))); c.append(r); } s.append(c); });
  el.replaceChildren(s); el.hidden = false;
}
