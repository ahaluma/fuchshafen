// Das eine Kinderprofil: Name, Alter und im Grundschulalter die Klasse. Alles drei ist Pflicht.
import { AGES, needsClass, setProfile } from './lernen.js';
import { save, store } from './logic.js';
const el = document.getElementById('parents');
const tag = (n, t, ...kids) => { const e = document.createElement(n); if (t) e.textContent = t; e.append(...kids); return e; };
/** done läuft nach dem Speichern, back (wenn vorhanden) bei „Zurück“. */
export function openProfile(done, back) {
  const old = store.P.profile, v = { name: old?.name || '', age: old?.age ?? null, klasse: old && needsClass(old.age) ? old.klasse : null }, f = tag('form'), name = tag('input'), msg = tag('p'); f.className = 'sheet'; f.noValidate = true; msg.className = 'msg'; msg.setAttribute('role', 'alert');
  name.id = 'name'; name.value = v.name; name.maxLength = 20; name.autocomplete = 'off'; name.className = 'wide'; name.oninput = () => { v.name = name.value; msg.textContent = ''; };
  const group = (title, list, key) => { const b = tag('div'); b.className = 'row'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', title); for (const [val, t] of list) { const q = tag('button', t); q.type = 'button'; q.setAttribute('aria-pressed', v[key] === val); q.onclick = () => { v[key] = val; if (key === 'age' && !needsClass(val)) v.klasse = null; msg.textContent = ''; for (const o of b.children) o.setAttribute('aria-pressed', o === q); kl.hidden = !needsClass(v.age); }; b.append(q); } return tag('div', '', tag('h2', title), b); };
  const label = tag('label', 'Name'); label.htmlFor = 'name'; const kl = group('Klasse', [[0, 'Noch nicht in der Schule'], [1, '1. Klasse'], [2, '2. Klasse'], [3, '3. Klasse'], [4, '4. Klasse']], 'klasse'), age = group('Alter', AGES.map(a => [a, String(a)]), 'age'); kl.hidden = !needsClass(v.age);
  const ok = tag('button', old ? 'Speichern' : 'Los geht’s'); ok.className = 'main'; const foot = tag('div'); foot.className = 'row'; if (back) { const z = tag('button', 'Zurück'); z.type = 'button'; z.onclick = back; foot.append(z); } foot.append(ok);
  f.append(tag('h1', old ? 'Profil ändern' : 'Wer spielt?'), tag('h2', '', label), name, age, kl, msg, foot, tag('p', 'Alter und Klasse bestimmen, wie schwer es anfängt. Danach richtet sich das Spiel nach dem, was das Kind kann. Alle Angaben bleiben auf diesem Gerät.'));
  f.onsubmit = e => { e.preventDefault(); const miss = !v.name.trim() ? 'den Namen eintragen' : v.age === null ? 'das Alter wählen' : needsClass(v.age) && v.klasse === null ? 'die Klasse wählen' : ''; if (miss) { msg.textContent = `Bitte noch ${miss}.`; if (!v.name.trim()) name.focus(); return; } setProfile(store.P, v); store.P.played = true; save(); el.hidden = true; el.replaceChildren(); done(); };
  el.replaceChildren(f); el.hidden = false; el.scrollTop = 0;
}
