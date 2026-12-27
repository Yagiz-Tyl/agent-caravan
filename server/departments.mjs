// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Which workshop an agent sits in, guessed from the name its author gave it. First match wins.
const RULES = [
  [/meme/, 'meme'],
  [/voice|audio|music|sound|\bses\b|seslend/, 'seslendirme'],
  [/video|camera|film|çekim|shoot/, 'cekim'],
  [/montage|kurgu|\beditor\b/, 'kurgu'],
  [/story|script ?writ|senaryo|copywrit/, 'senaryo'],
  [/social|account|community|market|hesap/, 'hesap'],
  [/test|\bqa\b|bug|review|audit|verif|secur|lint|denet/, 'test'],
  [/front ?end/, 'arayuz'],
  [/back ?end/, 'sunucu'],
  [/design|\bux\b|figma|tasar|style/, 'tasarim'],
  [/explore|research|search|investig|araştır|scout/, 'arastirma'],
  [/analy|metric|\bstat(s|istics?)?\b|\bengine\b|\beval|analiz|bench/, 'analiz'],
  [/front|react|\bcss\b|\bui\b|\bweb\b|mobile|android|\bios\b|arayüz/, 'arayuz'],
  [/\bback|\bapi\b|server|data|\bdb\b|sql|infra|devops|sunucu/, 'sunucu'],
  [/release|deploy|publish|docs?\b|document|yayın/, 'yayin'],
  [/plan|architect|manager|coordinat|\blead\b|yönet/, 'yonetim'],
];
export const bolum = (type = '') => RULES.find(([r]) => r.test(type.toLowerCase().replace(/[-_]/g, ' ')))?.[1] ?? 'arayuz';
