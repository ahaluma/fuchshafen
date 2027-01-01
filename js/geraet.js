// Alles rund um das Handy: Querhalten, Drehsperre, Installieren, Spielen ohne Netz.
import { t } from './texte.js';
const ua = navigator.userAgent;
export const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/** Läuft das Spiel auf einer eigenen Seite und nicht eingebettet? Nur dann lässt es sich installieren. */
export const own = (() => { try { return window.top === window; } catch { return false; } })();
export const asApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
let offer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; }); addEventListener('appinstalled', () => { offer = null; });
const tag = (n, x, ...kids) => { const e = document.createElement(n); if (x) e.textContent = x; e.append(...kids); return e; };
const list = a => tag('ol', '', ...a.map(x => tag('li', x)));
/** Abschnitt für die Elternseite, eingebettet leer. */
export function installBox() {
  if (!own) return []; const h = tag('h2', t('app')); if (asApp()) return [h, tag('p', t('appDone'))]; if (ios) return [h, list(t('appIos')), tag('p', t('appIosNote'))];
  if (offer) { const b = tag('button', t('appBtn')); b.onclick = async () => { const o = offer; offer = null; await o.prompt(); }; return [h, b]; } return [h, tag('p', t('appAndroid'))];
}
/* ---------- Querhalten ---------- */
const el = document.getElementById('turn'); let quer = false;
const phone = () => matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 600;
/** Hochkant und „Quer spielen“ gewählt: Dann zeichnet das Spiel das Bild selbst quer. */
export const sideways = (w, h) => quer && h > w && phone();
/** Zeigt die Aufforderung, solange ein Handy hochkant gehalten wird. Dreht das Kind es, verschwindet sie von selbst. */
export function checkTurn(redraw) {
  const on = innerHeight > innerWidth && phone() && !quer; if (on === !el.hidden) return; el.hidden = !on; if (!on) return el.replaceChildren();
  const pic = tag('div'), help = tag('details', '', tag('summary', t('turnHelp')), list(t(ios ? 'turnIos' : 'turnAndroid'))), b = tag('button', t('turnGo')); pic.className = 'phone'; pic.append(tag('i')); b.className = 'main'; help.open = true;
  b.onclick = async () => {
    // Android kann das Querformat selbst festhalten, dafür braucht es Vollbild. Sonst wird das Bild quer gezeichnet.
    if (!ios && own) try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); await new Promise(r => setTimeout(r, 600)); if (innerWidth > innerHeight) return; } catch { /* nicht erlaubt: weiter unten */ }
    quer = true; checkTurn(redraw); redraw();
  };
  el.replaceChildren(pic, tag('h1', t('turn')), b, help);
}
export function offline() { if (own && 'serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {}); }
