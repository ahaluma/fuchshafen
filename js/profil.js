// Das eine Kinderprofil: Name, Alter und im Grundschulalter die Klasse. Alles drei ist Pflicht.
import { AGES, needsClass, setProfile } from './lernen.js';
import { save, store } from './logic.js';
import { t } from './texte.js';
const el = document.getElementById('parents');
const tag = (n, x, ...kids) => { const e = document.createElement(n); if (x) e.textContent = x; e.append(...kids); return e; };
/** done läuft nach dem Speichern, back (wenn vorhanden) bei „Zurück“. */
export function openProfile(done, back) {
  const old = store.P.profile, v = { name: old?.name || '', age: old?.age ?? null, klasse: old && needsClass(old.age) ? old.klasse : null }, f = tag('form'), name = tag('input'), msg = tag('p'); f.className = 'sheet'; f.noValidate = true; msg.className = 'msg'; msg.setAttribute('role', 'alert');
  name.id = 'name'; name.value = v.name; name.maxLength = 20; name.autocomplete = 'off'; name.className = 'wide'; name.oninput = () => { v.name = name.value; msg.textContent = ''; };
  const group = (title, list, key) => { const b = tag('div'); b.className = 'row'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', title); for (const [val, x] of list) { const q = tag('button', x); q.type = 'button'; q.setAttribute('aria-pressed', v[key] === val); q.onclick = () => { v[key] = val; if (key === 'age' && !needsClass(val)) v.klasse = null; msg.textContent = ''; for (const o of b.children) o.setAttribute('aria-pressed', o === q); kl.hidden = !needsClass(v.age); }; b.append(q); } return tag('div', '', tag('h2', title), b); };
  const label = tag('label', t('name')); label.htmlFor = 'name'; const kl = group(t('klasse'), t('klassen').map((x, i) => [i, x]), 'klasse'), age = group(t('age'), AGES.map(a => [a, String(a)]), 'age'); kl.hidden = !needsClass(v.age);
  const ok = tag('button', t(old ? 'save' : 'go')); ok.className = 'main'; const foot = tag('div'); foot.className = 'row'; if (back) { const z = tag('button', t('back')); z.type = 'button'; z.onclick = back; foot.append(z); } foot.append(ok);
  f.append(tag('div', '', tag('h1', t(old ? 'change' : 'who')), tag('h2', '', label), name, age), tag('div', '', kl, msg, foot, tag('p', t('why'))));
  f.onsubmit = e => { e.preventDefault(); const miss = !v.name.trim() ? 'missName' : v.age === null ? 'missAge' : needsClass(v.age) && v.klasse === null ? 'missKlasse' : ''; if (miss) { msg.textContent = t(miss); if (!v.name.trim()) name.focus(); return; } setProfile(store.P, v); store.P.played = true; save(); el.hidden = true; el.replaceChildren(); done(); };
  el.replaceChildren(f); el.hidden = false; el.scrollTop = 0;
}
