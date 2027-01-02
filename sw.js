// Spielen ohne Netz. Mit Netz kommt immer die neueste Fassung, ohne Netz die zuletzt gespeicherte.
// Neue Dateien hier eintragen, der Test vergleicht die Liste mit dem Ordner js.
const CACHE = 'fuchshafen-17';
const FILES = ['./', 'manifest.json', 'icons/icon-192.png', 'js/ansicht.js', 'js/art.js', 'js/audio.js', 'js/aufgaben-fuchs.js', 'js/aufgaben-inseln.js', 'js/aufgaben.js', 'js/bahn.js', 'js/cargo.js', 'js/core.js', 'js/cubes.js', 'js/eis.js', 'js/falter.js', 'js/fang.js', 'js/far.js', 'js/fleet.js', 'js/fuchs.js', 'js/garten.js', 'js/geraet.js', 'js/gift.js', 'js/heimat.js', 'js/i18n.js', 'js/igel.js', 'js/isle.js', 'js/krake.js', 'js/lernen.js', 'js/logic.js', 'js/lux.js', 'js/main.js', 'js/map.js', 'js/obst.js', 'js/parents.js', 'js/profil.js', 'js/spiegel.js', 'js/spielhaus.js', 'js/stand.js', 'js/steine.js', 'js/sterne.js', 'js/strand.js', 'js/task.js', 'js/texte.js', 'js/things.js', 'js/wald.js', 'js/wandel.js', 'js/wasser.js', 'js/wasserwerk.js', 'js/wildart.js', 'js/zahlen.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fuchshafen-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(async () => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')) || Response.error())));
});
