// part of the client (app.js is the entry): see the comment at the top of app.js
import { setupI18n, LANGS, getLang } from './i18n.js';

// works at the site root and under a sub path (e.g. /botc/)
export const BASE = location.pathname.replace(/[^/]*$/, '');
export const socket = io({ path: `${BASE}socket.io`, transports: ['websocket', 'polling'], tryAllTransports: true });
// test mode: ?dev=<slot> gives this frame its own storage, so several "devices" fit in one browser
export const DEV = (new URLSearchParams(location.search).get('dev') || '').replace(/[^a-z0-9]/gi, '').slice(0, 8);
export const DEVGRID = new URLSearchParams(location.search).get('devgrid') === '1';
const pre = DEV ? `dev:${DEV}:` : '';
export const store = {
  get: (k) => { try { return localStorage.getItem(pre + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(pre + k, v); } catch {} },
  del: (k) => { try { localStorage.removeItem(pre + k); } catch {} },
};
setupI18n(store);
export const langPicker = () => `<div class="seg lang-seg">${Object.entries(LANGS).map(([k, l]) => `<button class="${getLang() === k ? 'on' : ''}" data-lang="${k}">${k === 'nl' ? '🇳🇱' : '🇬🇧'} ${l}</button>`).join('')}</div>`;
// switching language redraws everything from scratch
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-lang]');
  if (!b || b.dataset.lang === getLang()) return;
  store.set('botc-lang', b.dataset.lang);
  location.reload();
});
export const call = (ev, p = {}) => new Promise((res) => socket.timeout(15000).emit(ev, p, (err, r) => res(err ? null : r)));
export const $ = (s, el = document) => el.querySelector(s);
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
export const osk = '';
// ---------- Helpers ----------
export function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('on'), ms);
}
export const TEAMS = [
  ['townsfolk', 'Townsfolk'],
  ['outsider', 'Outsiders'],
  ['minion', 'Minions'],
  ['demon', 'Demons'],
  ['traveller', 'Travellers'],
  ['fabled', 'Fabled'],
  ['loric', 'Loric'],
];
export const isEvilTeam = (t) => t === 'minion' || t === 'demon';
export const iconOf = (r, align) => (r ? r.icon?.[align || (isEvilTeam(r.team) ? 'evil' : 'good')] : null);
// the name runs along the bottom of the token like the printed ones; long names get smaller
// letters and, if needed, are squeezed to the arc (84 of 100 units wide)
let arcs = 0;
const ARC = 'M 15.6 68.3 A 39 39 0 0 0 84.4 68.3';
function tokenName(name) {
  const id = `tka${++arcs}`;
  const fs = Math.min(13, 84 / (name.length * 0.74));
  const fit = name.length * fs * 0.74 > 84 ? ' textLength="84" lengthAdjust="spacingAndGlyphs"' : '';
  return `<svg class="tk-name" viewBox="0 0 100 100" aria-hidden="true"><path id="${id}" d="${ARC}" fill="none"/><text font-size="${fs.toFixed(1)}"><textPath href="#${id}" startOffset="50%" text-anchor="middle"${fit}>${esc(name.toUpperCase())}</textPath></text></svg>`;
}
export function token(r, { align, size = '', label = true, cls = '' } = {}) {
  if (!r) return `<span class="tk empty ${size} ${cls}"><span class="tk-q">?</span></span>`;
  return `<span class="tk ${size} ${cls} ${label ? 'named' : ''}"><img src="${esc(iconOf(r, align))}" alt="" loading="lazy" draggable="false">${label ? tokenName(r.name) : ''}<span class="sr">${esc(r.name)}</span></span>`;
}
export const fmt = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
