// Elternseite. Sie öffnet sich durch langes Drücken auf den Knopf im Titel.
import { setSound } from './audio.js';
import { G } from './core.js';
import { mastered, needsClass, pick, setProfile, suggest, week, topLevel } from './lernen.js';
import { installBox } from './geraet.js';
import { openProfile } from './profil.js';
import { LANGS, getLang, langs, setLang, t } from './texte.js';
import { EVERY, IDS, ISLES, allGifts, fresh, save, store, stars } from './logic.js';
const el = document.getElementById('parents');
const btn = (t, f, c = '') => { const b = document.createElement('button'); b.textContent = t; b.className = c; b.onclick = f; return b; };
const tag = (n, t, ...kids) => { const e = document.createElement(n); if (t) e.textContent = t; e.append(...kids); return e; };
const close = () => { el.hidden = true; el.replaceChildren(); };
export const openParents = () => { sheet(); el.scrollTop = 0; };
function sheet(ask = false) {
  const s = tag('div'); s.className = 'sheet'; const h = tag('header', '', tag('h1', t('parents')), btn(t('toGame'), close, 'main')); s.append(h, tag('p', t('intro', EVERY)));
  const snd = btn(t(store.sound ? 'soundOff' : 'soundOn'), () => { store.sound = !store.sound; setSound(store.sound); save(); sheet(); }); s.append(snd); if (langs().length > 1) { const r = tag('div', '', ...langs().map(l => { const b = btn(LANGS[l], () => { store.lang = l; setLang(l); save(); sheet(); }); b.setAttribute('aria-pressed', l === getLang()); return b; })); r.className = 'row'; s.append(tag('h2', t('language')), r); }
  const NAME = t('skills'), P = store.P, p = P.profile, now = Date.now(), w = week(P, now), row = (...b) => { const r = tag('div', '', ...b); r.className = 'row'; return r; };
  s.append(tag('h2', p ? p.name : t('none'))); if (p) s.append(tag('p', t('about', p.age, needsClass(p.age) ? p.klasse : null))); s.append(row(btn(t(p ? 'change' : 'create'), () => openProfile(() => sheet(), () => sheet()))));
  s.append(tag('h2', t('week')), tag('p', t('weekSum', w.n, w.days, w.clean)));
  const k = suggest(P, now); if (p) s.append(tag('p', t('next', NAME[k], pick(P, k, now).review)));
  s.append(tag('h2', t('state')));
  s.append(tag('p', t('stars', stars(P), P.house + 1, P.boats)));
  for (const id of IDS) { s.append(tag('h3', t('gifts', t('isle')[id], allGifts(id).filter(k => P.bag[k]).length, allGifts(id).length))); const pickL = k => Math.min(P[k].l, topLevel(P, k)); for (const k of ISLES[id].skills) s.append(tag('p', t('skill', NAME[k], pickL(k) + 1, t('step')[k][pickL(k)], mastered(P, k), P[k].solved))); if (id === 'igel') s.append(tag('p', t('finds', P.found.bach.done, P.found.hebel.done))); if (id === 'eis') s.append(tag('p', t('findsEis', P.found.sorten.done))); if (id === 'obst') s.append(tag('p', t('findsObst', P.found.beete.done))); if (id === 'spiegel') s.append(tag('p', t('findsSpiegel', P.found.achsen.done))); for (const [i, k, f] of [['wasser', 'findsWasser', 'umfuellen'], ['krake', 'findsKrake', 'augen']]) if (id === i) s.append(tag('p', t(k, P.found[f].done))); if (id === 'bahn') s.append(tag('p', t('findsBahn', P.found.runden.done))); s.append(tag('p', t('talk')[id])); }
  if (P.hist.length) { const l = tag('ul'); for (const h of P.hist.slice(-10).reverse()) l.append(tag('li', t('entry', new Date(h.t).toLocaleString(t('locale'), { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }), NAME[h.k], h.l + 1, h))); s.append(tag('h2', t('last')), l); }
  s.append(...installBox());
  s.append(tag('h2', t('reset'))); if (ask) s.append(tag('p', t('resetAsk')), row(btn(t('resetYes'), () => { const old = store.P; store.P = fresh(old.scarf); if (old.profile) setProfile(store.P, old.profile); G.P = store.P; save(); sheet(); }, 'danger'), btn(t('keep'), () => sheet()))); else s.append(row(btn(t('resetBtn'), () => sheet(true))));
  el.replaceChildren(s); el.hidden = false;
}
