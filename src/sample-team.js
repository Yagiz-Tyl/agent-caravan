// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The sample organisation. A live version fills the same shape from real Claude Code events.
import { S } from './screens.js';
import { isi } from './live-agents.js';
export const RENK = { yonetim: '#8c5fa8', arayuz: '#3f86d8', sunucu: '#2f9d84', tasarim: '#dc6492', arastirma: '#5a78c4', test: '#dba33a', yayin: '#dd7244', senaryo: '#5c9460', cekim: '#cf5347', seslendirme: '#7d69c4', kurgu: '#3a80a6', meme: '#e58f34', hesap: '#e5655c', analiz: '#2c9088' };
// Position on the hexagon rings: [column, row]; x = 7.27 * (column + row / 2), z = 6.3 * row
export const projeler = [
  { id: 'uygulama', ad: 'Uygulama', alt: 'Bitki sulama uygulaması', dev: 'tosbaga', at: [-31, 9], don: .62, kabuk: ['#2f7f76', '#23625d'], mudur: 'Bora', odalar: [
    { id: 'yonetim', ad: 'Yönetim', at: [0, 0], tur: ['ayi', 'kunduz', 'kedi', 'tavsan'], ekip: ['Bora', 'Pelin', 'Umut', 'Seda'] },
    { id: 'arayuz', ad: 'Arayüz', at: [-1, 0], tur: ['kunduz'], ekip: ['Aras', 'Defne', 'Kerem', 'Ada', 'Mert', 'Zehra'] },
    { id: 'arayuz2', oda: 'arayuz', ad: 'Arayüz 2', at: [-2, 0], tur: ['kunduz'], ekip: ['İpek', 'Tolga', 'Naz', 'Cem'] },
    { id: 'sunucu', ad: 'Sunucu', at: [1, 0], tur: ['rakun'], ekip: ['Deniz', 'Efe', 'Yasemin', 'Onur', 'Gül'] },
    { id: 'arastirma', ad: 'Araştırma', at: [0, -1], tur: ['tilki'], ekip: ['Lina', 'Emir', 'Nehir', 'Baran', 'Ela'] },
    { id: 'tasarim', ad: 'Tasarım', at: [1, -1], tur: ['kedi'], ekip: ['Maya', 'Rüzgâr', 'Selin', 'Koray', 'Azra'] },
    { id: 'test', ad: 'Test', at: [-1, 1], tur: ['tavsan'], ekip: ['Tuna', 'Ozan', 'Melis'] },
    { id: 'yayin', ad: 'Yayın', at: [0, 1], tur: ['penguen'], ekip: ['Hazal', 'Yiğit', 'Derya'] },
  ], is: { adlar: ['Hatırlatma ekranı', 'Detay ekranı', 'Haftalık özet'], soru: [
    { 1: ['Düğme yeşil mi olsun, mavi mi?', 'Yeşil. Öteki ekranlarla aynı kalsın.'], 2: ['Kayıtlar kaç gün tutulsun?', '30 gün. Sonradan değiştirilebilir.'], 3: ['Hatırlatma ilk açılışta açık mı gelsin?', 'Açık gelsin. Kapatması tek dokunuş.', ['Açık gelsin', 'Kapalı gelsin']], 4: ['Hatırlatma ekranı mağazaya gönderilsin mi?', '', ['Gönder', 'Şimdilik beklet']] },
    { 1: ['Bitki resmi üstte mi dursun?', 'Üstte. İlk bakılan yer orası.'], 2: ['Eski telefonları da destekleyelim mi?', 'Evet. Kullanıcıların onda biri onlarda.'], 3: ['Detay ekranı ana sayfanın yerini alsın mı?', '', ['Yerini alsın', 'Ayrı kalsın']], 4: ['Detay ekranı mağazaya gönderilsin mi?', '', ['Gönder', 'Şimdilik beklet']] },
    { 1: ['Özet pazartesi mi gelsin?', 'Evet. Hafta başında işe yarıyor.'], 2: ['Özet için ayrı bir servis kuralım mı?', 'Hayır. Bildirim servisi yetiyor.'], 3: ['Eski özet ekranı kaldırılsın mı?', 'Kaldırılsın. Yenisi aynı bilgiyi veriyor, eskisi yedekte.', ['Kaldırılsın', 'Kalsın']], 4: ['Haftalık özet bütün kullanıcılara e-postayla gitsin mi?', '', ['Gitsin', 'Şimdilik beklet']] } ], adim: [
    { oda: 'arastirma', kart: S.tarayici, sn: 7, ne: 'araştırılıyor' }, { oda: 'tasarim', kart: S.tasarim, sn: 7, ne: 'çiziliyor', karar: 1 }, { oda: 'arayuz', cift: 'arayuz2', kart: S.kod, kart2: S.telefon2, sn: 9, ne: 'iki koldan kodlanıyor' }, { oda: 'sunucu', kart: S.kod2, sn: 6, ne: 'sunucuya bağlanıyor', karar: 2 },
    { oda: 'test', kart: S.hata, sn: 5, ne: 'testte kaldı' }, { oda: 'arayuz', kart: S.kod, sn: 5, ne: 'düzeltiliyor' }, { oda: 'test', kart: S.test, sn: 5, ne: 'testten geçti', karar: 3 }, { oda: 'yayin', kart: S.yayin, sn: 5, ne: 'yayına hazır', karar: 4 } ] } },
  { id: 'reels', ad: 'Reels fabrikası', alt: 'Dikey kısa videolar', dev: 'balina', at: [31, -9], don: .62, kabuk: ['#4a86b5', '#2f618c'], mudur: 'Sezen', odalar: [
    { id: 'yonetim', ad: 'Yönetim', at: [0, 0], tur: ['ayi', 'tilki', 'kedi', 'maymun'], ekip: ['Sezen', 'Ufuk', 'Nil', 'Poyraz'] },
    { id: 'senaryo', ad: 'Senaryo', at: [0, -1], tur: ['panda'], ekip: ['Mina', 'Doruk', 'Eylül', 'Kaan', 'İdil'] },
    { id: 'cekim', ad: 'Çekim', at: [1, -1], tur: ['rakun'], ekip: ['Atlas', 'Bade', 'Çınar', 'Duru', 'Eren'] },
    { id: 'seslendirme', ad: 'Seslendirme', at: [1, 0], tur: ['papagan'], ekip: ['Zeynep', 'Mavi', 'Alp', 'Ceren', 'Rıza'] },
    { id: 'kurgu', ad: 'Kurgu', at: [-1, 0], tur: ['kedi'], ekip: ['Işık', 'Berk', 'Simge', 'Taylan', 'Oya', 'Rana'] },
    { id: 'kurgu2', oda: 'kurgu', ad: 'Kurgu 2', at: [-2, 0], tur: ['kedi'], ekip: ['Levent', 'Aslı', 'Tuğra', 'Bilge'] },
    { id: 'meme', ad: 'Meme atölyesi', at: [-1, 1], tur: ['maymun'], ekip: ['Pamir', 'Yağmur', 'Ege', 'Tomris', 'Kuzey'] },
    { id: 'hesap', ad: 'Hesap yönetimi', at: [0, 1], tur: ['geyik'], ekip: ['Buse', 'Halil', 'Irmak', 'Ferit', 'Nur'] },
    { id: 'analiz', ad: 'Analiz', at: [1, 1], tur: ['baykus'], ekip: ['Metin', 'Şule', 'Orkun'] },
  ], is: { adlar: ['Bardak videosu', 'Kutu videosu', 'Gece koşusu'], soru: [
    { 1: ['Açılış soruyla mı başlasın?', 'Evet. İlk üç saniyede merak uyandırıyor.'], 2: ['Video 30 saniyeyi geçebilir mi?', 'Hayır. 28 saniyede bitsin.'], 3: ['Seri haftada üçe çıksın mı?', 'İkide kalsın. Son iki haftanın sayıları yetersiz.', ['Üçe çıksın', 'İkide kalsın']], 4: ['Bardak videosu paylaşılsın mı?', '', ['Paylaş', 'Şimdilik beklet']] },
    { 1: ['Kutuya giren hangi kedi olsun?', 'Küçük olan. Sığması daha komik.'], 2: ['İki videoda aynı müzik kullanılsın mı?', 'Evet. Seri olduğu anlaşılsın.'], 3: ['Seslendiren karakter değişsin mi?', '', ['Değişsin', 'Aynı kalsın']], 4: ['Kutu videosu paylaşılsın mı?', '', ['Paylaş', 'Şimdilik beklet']] },
    { 1: ['Son cümle soru mu olsun?', 'Evet. Yorum getiriyor.'], 2: ['Gece çekimi yeniden yapılsın mı?', 'Hayır. Renk düzeltmek yetti.'], 3: ['Kapak tarzı bütün seride değişsin mi?', 'Değişsin. Yeni kapak küçükken daha iyi okunuyor.', ['Değişsin', 'Aynı kalsın']], 4: ['Gece koşusu videosu paylaşılsın mı?', '', ['Paylaş', 'Şimdilik beklet']] } ], adim: [
    { oda: 'senaryo', kart: S.senaryo, sn: 7, ne: 'yazılıyor', karar: 1 }, { oda: 'cekim', kart: S.kamera, sn: 7, ne: 'çekiliyor' }, { oda: 'seslendirme', kart: S.ses, sn: 6, ne: 'seslendiriliyor' }, { oda: 'kurgu', cift: 'kurgu2', kart: S.kurgu, kart2: S.renk, sn: 9, ne: 'iki koldan kurgulanıyor', karar: 2 },
    { oda: 'meme', kart: S.meme, sn: 5, ne: 'kapağı hazırlanıyor' }, { oda: 'analiz', kart: S.grafik, sn: 5, ne: 'kontrol ediliyor', karar: 3 }, { oda: 'hesap', kart: S.takvim, sn: 5, ne: 'paylaşıma hazır', karar: 4 } ] } },
  { id: 'satranc', ad: 'Satranç', alt: 'Henüz bağlı değil', dev: 'fil', at: [6, -92], don: .62, kabuk: ['#2a6fa3', '#1c4d77'], bagsiz: 1, odalar: [
    { id: 'yonetim', ad: 'Yönetim', at: [0, 0], tur: ['ayi'], ekip: [] }, { id: 'arastirma', ad: 'Araştırma', at: [-1, 0], tur: ['tilki'], ekip: [] }, { id: 'sunucu', ad: 'Motor', at: [1, 0], tur: ['kunduz'], ekip: [] } ] },
];
// What each seat of a workshop is busy with, in the order the seats are placed
const GOREV = { yonetim: ['projeyi yönetiyor', 'planı konuşuyor', 'sayıları konuşuyor', 'sıradaki işi konuşuyor'], arayuz: ['ana ekranı kodluyor', 'tasarımı koda döküyor', 'detay ekranını kodluyor', 'hatayı düzeltiyor', 'düğmeleri kodluyor', 'ayar ekranını kodluyor'], sunucu: ['sunucuyu kontrol ediyor', 'sunucu kodu yazıyor', 'bildirim servisini yazıyor', 'veri tabanına bakıyor'],
  tasarim: ['ekranı çiziyor', 'akışı çiziyor', 'renkleri uyguluyor', 'renk örneklerine bakıyor'], arastirma: ['kaynakları okuyor', 'benzer uygulamalara bakıyor', 'bulguları panoda bağlıyor', 'makale okuyor'], test: ['telefonda deniyor', 'hatayı kaydediyor', 'otomatik testleri izliyor'], yayin: ['yayını yönetiyor', 'onayları takip ediyor', 'deneme grubunu izliyor'],
  senaryo: ['senaryoyu yazıyor', 'sahneleri sıralıyor', 'bölümü anlatıyor', 'metni okuyor'], cekim: ['kamera karşısında', 'kamerayı kullanıyor', 'çekimi yönetiyor', 'klaket tutuyor'], seslendirme: ['metni seslendiriyor', 'sesi ayarlıyor', 'kaydı dinliyor', 'metne çalışıyor'], kurgu: ['videoyu kesiyor', 'yazıları ekliyor', 'renk düzeltiyor', 'sesi yerleştiriyor', 'geçişleri yapıyor', 'son kontrolü yapıyor'],
  meme: ['meme çiziyor', 'memenin yazısını yazıyor', 'yorumlardan fikir topluyor', 'fikrini anlatıyor'], hesap: ['yorumları yanıtlıyor', 'takvimi dolduruyor', 'mesajları yanıtlıyor', 'hikâye çekiyor'], analiz: ['izlenmelere bakıyor', 'tabloyu hazırlıyor', 'hesapları karşılaştırıyor'] };
export const yapiyor = (p) => p.canli ? isi(p.canli) : p.sor ? 'soru soruyor' : p.bekler ? 'onayını bekliyor' : p.act === 'karar' ? 'karar veriyor' : p.sevinc ? 'kutluyor' : GOREV[p.oda]?.[p.no] ?? 'çalışıyor';
