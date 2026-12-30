// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Names people give to agents. They stay in this browser and belong to a seat that lasts (project, kind of agent, number),
// not to one run, so that somebody called Pamuk today is Pamuk again tomorrow.
const YER = 'caravan-names', EN_UZUN = 24, EN_COK = 400;
export const temiz = (s) => [...String(s ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, EN_UZUN).join('').trim();
export function defter(depo) {
  let L = {}; try { const v = JSON.parse(depo?.getItem(YER) ?? '{}'); if (v && typeof v === 'object' && !Array.isArray(v)) L = v; } catch {}
  return {
    al: (k) => (Object.hasOwn(L, k) && temiz(L[k])) || null,
    // an empty name gives the old one back
    ver(k, ad) { const t = temiz(ad); const y = Object.entries(L).filter(([q]) => q !== k); if (t) y.push([k, t]); L = Object.fromEntries(y.slice(-EN_COK)); try { depo?.setItem(YER, JSON.stringify(L)); } catch {} return t || null; },
  };
}
// The lowest number nobody of the same kind holds at the moment
export const ilkBos = (dolu) => { const s = new Set(dolu); let n = 1; while (s.has(n)) n++; return n; };
export const isimler = defter((() => { try { return globalThis.localStorage; } catch { return null; } })());
