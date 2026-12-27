// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The page is written in Turkish; english.js holds the English wording. Unknown text passes through unchanged.
import { EN, KALIP } from './english.js';
const q = new URLSearchParams(location.search).get('lang'), sakli = (() => { try { return localStorage.getItem('caravan-lang'); } catch { return null; } })();
export const DIL = ['tr', 'en'].includes(q) ? q : sakli ?? (document.documentElement.dataset.dil || ((navigator.language || 'en').startsWith('tr') ? 'tr' : 'en'));
const bulunan = new Map(); export const eksik = new Set();
const oz = new Set(); export const ham = (t) => (oz.add(t), t); // names people chose stay as they are
export function L(t) { if (DIL === 'tr' || typeof t !== 'string' || !t || oz.has(t)) return t; if (Object.hasOwn(EN, t)) return EN[t]; let r = bulunan.get(t); if (r === undefined) { r = t; for (const [k, f] of KALIP) { const m = t.match(k); if (m) { r = f(m, L); break; } } if (r === t && /[a-zçğıöşü]{3}/.test(t)) eksik.add(t); if (bulunan.size > 4000) bulunan.clear(); bulunan.set(t, r); } return r; }
export function dilDegis(d) { try { localStorage.setItem('caravan-lang', d); } catch {} const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u); if (u.href === location.href) location.reload(); }
