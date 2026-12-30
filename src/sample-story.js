// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// How work and decisions move. Four levels: the lead, the general manager, the council (deputy + checker), the owner.
import { RENK } from './sample-team.js';
export const adi = (p) => p.isim ?? p.ad, kimlik = (p) => p.koltuk ? 'Sen' : p.canli || p.oda === 'karar' ? adi(p) : p.mudur ? `Genel müdür ${adi(p)}` : p.sef ? `Şef ${adi(p)}` : adi(p);
export class Hikaye {
  constructor(sehirler, divan, ui) {
    this.divan = divan; this.ui = ui; this.burada = false; this.bekleyen = []; this.defter = []; this.kure = []; this.saat = []; this.yeni = []; this.ozet = { karar: 0 }; this.no = 0; this.soru = null;
    this.isler = []; sehirler.filter((c) => c.proje.is).forEach((c, n) => this.ekle(c, n ? 0 : 2));
    const r = sehirler.find((c) => c.proje.id === 'reels'); this.yaz(1, r.odalar.meme, 'Kapakta hangi kedi olsun?', 'Kızgın olan. Küçük boyda daha iyi okunuyor.'); this.sor(4, r.odalar.hesap, 'Dünkü meme bugün 18.00’de paylaşılsın mı?', ['Paylaş', 'Şimdilik beklet']);
  }
  ekle(c, i = 0) { const j = { c, is: c.proje.is, i, t: 0, tur: 0, yol: 1, dur: false, get ad() { return this.is.adlar[this.tur % this.is.adlar.length]; } }; this.isler.push(j); return j; }
  oda(j, k = j.i, cift) { const a = j.is.adim[k]; return j.c.odalar[cift ? a.cift ?? a.oda : a.oda]; }
  sonra(t, f) { this.yeni.push({ t, f }); }
  yaz(sv, oda, soru, cevap) { this.defter.unshift({ no: ++this.no, soru, cevap, kim: sv === 1 ? `Şef ${adi(oda.sef)}, ${oda.ad}` : sv === 2 ? `Genel müdür ${oda.proje.mudur}` : sv === 3 ? 'Vekil ve Denetçi' : 'Sen', renk: sv === 1 ? oda.renk : sv === 2 ? RENK.yonetim : sv === 3 ? '#e0a53a' : '#2b211c' }); this.defter.length = Math.min(this.defter.length, 30); if (!this.burada && sv < 4) this.ozet.karar++; this.ui.defter(); }
  // A question that needs the owner. The rest of the project keeps working while it waits.
  sor(sv, oda, soru, sec, neden) { if (this.bekleyen.some((q) => q.soru === soru)) return; const q = { no: ++this.no, sv, oda, soru, sec, neden }; q.yanit = (k) => { this.bekleyen = this.bekleyen.filter((x) => x !== q); this.yaz(4, oda, soru, k); if (sv === 4 && k !== sec[1]) this.kutla(oda); this.ui.bekleyen(); }; this.bekleyen.push(q); this.ui.bekleyen(); }
  bekler(c) { return this.bekleyen.some((q) => q.oda.proje === c.proje); }
  kutla(oda) { oda.kisi.forEach((p) => { p.sevinc = true; }); this.sonra(3.4, () => oda.kisi.forEach((p) => { p.sevinc = false; })); }
  ucur(a, b, yanit, son, sn = 1.8) { this.kure.push({ a, b, f: 0, sn, son, yanit, ad: `${yanit ? 'Yanıt' : 'Soru'}: ${kimlik(b)}` }); }
  yuru(yol, yanit, son, adim) { const git = (n) => { adim?.(n); if (n >= yol.length - 1) return son(); this.ucur(yol[n], yol[n + 1], yanit, () => git(n + 1)); }; git(0); }
  basamak(j, soru, sv, sonuc) { this.soru = { soru, sv, sonuc, c: j.c, t: 0 }; this.ui.basamak(); }
  dusun(p, sn, son) { p.act0 ??= p.act; p.act = 'karar'; this.sonra(sn, () => { p.act = p.act0; son(); }); }
  sirada(j) { j.parca = 'onay'; j.beklet = 3.6; this.ui.degisti(); }
  karar(j, sv) {
    const [soru, cevap, sec] = j.is.soru[j.tur % j.is.soru.length][sv], oda = this.oda(j), sef = oda.sef, soran = oda.kisi.find((p) => !p.sef && p.pose === 'sit') ?? sef, mudur = j.c.odalar.yonetim.sef, [v, d] = this.divan.kisi, sen = this.divan.sen;
    j.dur = true; soran.sor = true; const bitti = () => { j.dur = false; soran.sor = false; }, zincir = [soran, sef, mudur, v, sen], don = (n) => this.yuru(zincir.slice(0, n + 1).reverse(), true, bitti), adim = (n) => this.basamak(j, soru, Math.max(1, n)), sana = (neden) => { this.basamak(j, soru, 4); this.sor(sv, oda, soru, sec, neden); bitti(); this.sirada(j); };
    this.basamak(j, soru, 1); this.sonra(1.4, () => {
      if (sv === 1) return this.yuru([soran, sef], false, () => this.dusun(sef, 1.8, () => { this.yaz(1, oda, soru, cevap); this.basamak(j, soru, 1, cevap); don(1); }), adim);
      if (sv === 2) return this.yuru([soran, sef, mudur], false, () => this.dusun(mudur, 2.2, () => { this.yaz(2, oda, soru, cevap); this.basamak(j, soru, 2, cevap); don(2); }), adim);
      if (sv === 4) return this.yuru(zincir, false, () => sana('Bu iş dışarı çıkıyor. Yalnız sen onaylayabilirsin.'), adim);
      if (this.burada) return this.yuru(zincir, false, () => sana('Buradayken büyük kararlar sana geliyor.'), adim);
      this.divan.yan = 9; this.yuru([soran, sef, mudur, v], false, () => this.dusun(v, 2.2, () => this.ucur(v, d, false, () => this.dusun(d, 2, () => { this.divan.yan = 4; if (!cevap) return this.ucur(d, sen, false, () => sana('Vekil ile Denetçi anlaşamadı, sana bıraktı.'), 1); this.yaz(3, oda, soru, cevap); this.basamak(j, soru, 3, cevap); don(3); }), 1)), adim);
    });
  }
  update(dt) {
    const hazir = []; this.saat = this.saat.filter((z) => (z.t -= dt) > 0 || (hazir.push(z), false)); for (const z of hazir) z.f(); this.saat.push(...this.yeni); this.yeni = [];
    for (const k of this.kure) { k.f += dt / k.sn; if (k.f >= 1 && !k.bitti) { k.bitti = true; k.son?.(); } } this.kure = this.kure.filter((k) => !k.bitti);
    if (this.soru && (this.soru.t += dt) > 14) { this.soru = null; this.ui.basamak(); }
    for (const j of this.isler) {
      if (j.yol < 1) { j.yol = Math.min(1, j.yol + dt / 2.6); if (j.yol === 1) this.ui.degisti(); continue; } if (j.beklet > 0) { j.beklet -= dt; if (j.beklet <= 0) { j.parca = null; j.tur++; j.t = 0; j.sordu = false; j.once = null; j.i = 0; this.ui.degisti(); } continue; } if (j.dur) continue;
      const a = j.is.adim[j.i]; j.t += dt; if (a.karar && !j.sordu && j.t > a.sn * .5) { j.sordu = true; this.karar(j, a.karar); continue; }
      if (j.t >= a.sn) { j.t = 0; j.sordu = false; j.once = j.i; j.i = (j.i + 1) % j.is.adim.length; j.yol = 0; this.ui.degisti(); }
    }
  }
}
