// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Fourteen workshops. Each one furnishes one hexagon tile and says where its people work.
// Returns { seats: [{ x, z, turn, pose, act, screens, chief }], ekran: handle of the big wall display }.
import { S } from './screens.js';
import { rnd } from './kit.js';
import * as E from './furniture.js';
const { K, kutu, karo, yumusak, silindir, cubuk, levha, kanat, acik, koyu } = E, der = Math.PI / 180;

// Helper that places desks and remembers who sits there. Angles in degrees, 0 looks at the viewer.
function oda(b, o) {
  const seats = [], i = o.i ?? 0, renk = o.renk ?? '#4b8fd6';
  const ekle = (x, z, turn, pose, act, screens, chief = false) => seats.push({ x, z, turn: turn * der, pose, act, screens: screens ?? [], chief });
  return { seats, i, renk, ekle,
    masa: (x, z, turn, act, q = {}, ek) => { const yan = turn < 0 ? -1 : 1, k = seats.length, h = b.at(x, 0, z, turn * der, () => { const r = E.masa(b, { yan, renk, i: i + k * 3 + (q.i ?? 0), koltuk: q.sef ? 1 : 0, stil: q.stil ?? (i + k) % 4, ...q }); ek?.(yan); return r; }); ekle(x, z, turn, 'sit', act, h, !!q.sef); return h; },
    yer: (x, z, turn, pose, act, fn, chief) => { const h = b.at(x, 0, z, turn * der, () => fn?.(turn < 0 ? -1 : 1)); ekle(x, z, turn, pose, act, Array.isArray(h) ? h : h == null ? [] : [h], chief); return h; } };
}
// Low pieces for the two front edges of the tile. The middle stays open as the way in.
const on = (b, yon, fn, x = 2.12, z = 2.2) => b.at(yon * x, 0, z, yon * .5236, fn);
const YUZ = E.ARKA + .13;   // depth of the big display in front of the wall
const raf = (b, w, y, renk = K.ahsap) => { kutu(b, w, .03, .2, renk, 0, y, .1); for (const s of [-1, 1]) kutu(b, .02, .1, .14, K.komur, s * (w / 2 - .12), y - .06, .08); };
const spot = (b, x, z = E.ARKA + .02, h = 1.54) => { cubuk(b, [x, h, z], [x, h + .02, z + .16], .008, K.pirinc, { seg: 5 }); b.cone(.05, .08, K.pirinc, x, h + .01, z + .17, { rx: .5, seg: 10 }); b.ball(.025, '#ffe2a8', x, h - .02, z + .185, { seg: 6, glow: 2 }); b.light(x, h - .05, z + .2, .4); };

function yonetim(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'yonetim', renk); E.arma(b, 'yonetim', renk); E.duvar(b, { renk, tip: 'cita', ic: koyu(renk, .3) });
  const reels = o.proje === 'reels', ekran = E.buyukEkran(b, reels ? S.takvim : S.pano, 2.3, 0, 1.62, YUZ, { cubuk: true });
  kanat(b, -1, () => { E.buyukEkran(b, S.karar, 1, 0, 1.06, .1); }); kanat(b, 1, () => { E.buyukEkran(b, reels ? S.storyboard : S.plan, 1, 0, 1.06, .1); });
  // general manager
  E.hali(b, -1.55, -1.12, 2.0, 1.9, koyu(renk, .25), { desen: 1 }); R.masa(-1.18, -1.12, -88, 'yaz', { sef: true, stil: 3, i: 2, ust: K.koyuAhsap, ekran: [S.karar, reels ? S.takvim : S.pano], w: 1.6 }, () => { E.evrakTepsisi(b, .56, .74, .5, Math.PI, renk); b.at(.02, .74, .84, Math.PI, () => { kutu(b, .3, .06, .02, K.koyuAhsap, 0, .03, -.02); kutu(b, .24, .03, .004, K.pirinc, 0, .034, -.008, { rough: .25 }); }); });
  b.at(-2.62, 0, -.02, 1.2, () => { cubuk(b, [0, 0, 0], [0, 1.55, 0], .014, K.pirinc, { rough: .3 }); silindir(b, .12, .14, .04, K.koyuAhsap, 0, .02, 0); b.ball(.03, K.pirinc, 0, 1.56, 0, { seg: 7, rough: .3 }); b.at(0, 1.5, 0, 0, () => b.move('swing', 1.1, .16, () => { E.serit(b, [[0, 0], [-.16, .03], [-.34, -.02], [-.52, .03]], .34, renk, .18, 0, 0, {}); E.serit(b, [[-.44, .008], [-.52, .034]], .34, K.pirinc, .18, 0, 0, {}); cubuk(b, [0, 0, 0], [.37, 0, 0], .009, K.pirinc, { seg: 5 }); }, 'x')); });
  // round table for the department heads
  E.hali(b, .72, .62, 3.2, 3.2, renk, { yuvarlak: true }); b.at(.72, 0, .62, 0, () => { E.yuvarlakMasa(b, { r: .8 });
    silindir(b, .1, .12, .03, K.komur, 0, .757, 0, { seg: 14 }); silindir(b, .03, .03, .008, '#4fe08c', 0, .775, 0, { seg: 8, glow: 1.4 }); E.kupa(b, .3, .742, .42, '#d9774f'); E.kupa(b, -.42, .742, -.22, '#3f7f8f', 2); kutu(b, .2, .004, .28, K.kagit, .3, .745, -.36, { ry: .4, shade: false }); kutu(b, .2, .004, .28, K.kagit, .27, .75, -.33, { ry: .1, shade: false }); E.kagit(b, S.plan, .3, .17, -.22, .749, .42, { rx: -Math.PI / 2, rz: .2 }); });
  [[-98, reels ? S.storyboard : S.plan, 0], [178, S.grafik, 2], [92, reels ? S.yorumlar : S.yayin, 1]].forEach(([a, c, k]) => { const q = a * der, x = .72 + Math.sin(q) * 1.18, z = .62 + Math.cos(q) * 1.18, t = a > 0 ? a - 180 : a + 180; R.yer(x, z, t, 'sit', 'toplanti', () => { E.koltuk(b, { renk: [renk, K.krem, acik(renk, .3)][k], tip: 2 }); return E.tablet(b, c, 0, .742, .6, Math.PI, .28, .18, 1.42); }); });
  b.at(2.38, 0, -1.62, -.53, () => E.kahveKosesi(b, { renk: koyu(renk, .1) })); E.bitki(b, { x: -2.95, z: -1.62, tur: 4, i: 1 }); E.bitki(b, { x: 2.98, z: -.72, tur: 1, i }); E.sarkit(b, -2.0, 2.0, 2.5, E.ARKA, 9); on(b, -1, () => E.kupaDolabi(b, renk)); on(b, 1, () => E.cicekligi(b, { i, renk: koyu(renk, .1) }));
  for (const s of [-1, 1]) cubuk(b, [s * 2.0, 1.5, E.ARKA - .02], [s * 2.0, 2.52, E.ARKA - .02], .014, K.koyuAhsap);
  // the clock of the house, hot coffee
  b.at(1.62, 0, -2.52, 0, () => E.sarkacliSaat(b, renk)); E.duvarSarmasigi(b, -1, 1); b.at(2.38, 0, -1.62, -.53, () => E.buhar(b, -.11, .99, .04, 1.1)); E.buhar(b, 1.02, .82, 1.04);
  return { seats: R.seats, ekran };
}

function arayuz(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'arayuz', renk); E.arma(b, 'arayuz', renk); E.duvar(b, { renk, tip: 'panel' }); const ekran = E.buyukEkran(b, S.kod, 1.72, -.72, 1.55, YUZ);
  [[S.telefon, .6], [S.telefon2, 1.28]].forEach(([c, x]) => { yumusak(b, .6, 1.08, .06, K.siyah, x, 1.52, YUZ - .035, { r: .029, seg: 2 }); b.screen(c, .55, 1.0, x, 1.52, YUZ); kutu(b, .14, .018, .004, '#0b0d10', x, 1.985, YUZ + .003); b.light(x, .92, YUZ + .1, .5, '#d8f0dd'); }); kutu(b, .2, .02, .02, K.pirinc, .94, 1.5, YUZ - .03);
  R.masa(-1.22, -1.15, -88, 'yaz', { sef: true, ekran: [S.kod, S.telefon], stil: 1 }); R.masa(-1.08, .98, -98, 'yaz', { ekran: [S.tasarim, S.kod2], stil: 0 }); R.masa(2.3, -.98, -97, 'yaz', { ekran: [S.kod2, S.telefon2], stil: 2 }); R.masa(2.2, .98, -92, 'yaz', { ekran: [S.kod, S.terminal], stil: 1 });
  kanat(b, -1, () => { ['Liste', 'Detay', 'Ayar'].forEach((_, k) => { const x = -.4 + k * .3; kutu(b, .22, .4, .008, K.kagit, x, 1.12 + (k % 2) * .03, 0, { rz: (k - 1) * .02 }); kutu(b, .18, .07, .004, acik(renk, .35), x, 1.25 + (k % 2) * .03, .006); for (let j = 0; j < 3; j++) kutu(b, .18, .045, .004, '#c9c6ba', x, 1.17 - j * .06 + (k % 2) * .03, .006); if (k < 2) { kutu(b, .07, .01, .004, '#d2483d', x + .15, 1.1, .008); } }); E.notKagitlari(b, -.36, .82, .02, 6, 1, ['#ffe27a', '#f7a6b4', '#a9dcc3'], i, .09); });
  kanat(b, 1, () => { raf(b, 1, .95); E.kitapYigini(b, -.3, .965, .1, 2, 4); E.sukulent(b, 0, .965, .1); E.telefon(b, S.telefon, .22, .965, .1, 0, 1); E.telefon(b, S.telefon2, .37, .965, .1, 0, 1); E.duvarSaati(b, 0, 1.3, .01, .9, 10, renk); });
  if (o.n > 4) { E.hali(b, .5, .1, 1.5, 3.3, renk, { kose: .3 }); R.masa(.62, -1.02, -90, 'yaz', { ekran: [S.kod2, S.tasarim], stil: 3 }); R.masa(.62, 1.02, -90, 'yaz', { ekran: [S.kod, S.telefon2], stil: 0 }); } else { E.hali(b, .22, .1, 1.3, 2.9, renk, { kose: .3 }); E.puf(b, .2, .35, '#e0a73a'); } on(b, -1, () => E.cicekligi(b, { i })); on(b, 1, () => E.bank(b, { renk: '#e0a73a' })); E.bitki(b, { x: -2.95, z: -1.58, tur: 0, i }); E.bitki(b, { x: 3.02, z: -1.86, tur: 2, i: 2 }); E.copKutusu(b, -.45, -2.35); E.mobil(b, -1, [['k', '#4fa56c'], ['k', '#e0a73a'], ['k', '#dc6492'], ['k', renk]]); E.kocaAnahtar(b, 1.86, 1.12, YUZ - .1, '#4fa56c'); b.at(0, .012, 3.32, 0, () => E.robotSupurge(b, renk, 1)); E.duvarSarmasigi(b, 1, 2);
  return { seats: R.seats, ekran };
}

function sunucu(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'sunucu', renk); E.arma(b, 'sunucu', renk); E.duvar(b, { renk, tip: 'cam', orta: 'panel', ic: '#c6c4b2' }); const ekran = E.buyukEkran(b, S.sunucu, 1.9, 1.02, 1.55, YUZ);
  for (let k = 0; k < 3; k++) b.at(-1.98 + k * .69, 0, -2.28, 0, () => E.sunucuDolabi(b, { i: i + k, renk })); E.kabloTavasi(b, -2.3, -.28, 2.2, -2.42); for (const x of [-2.0, -1.28, -.6]) cubuk(b, [x, 1.88, -2.42], [x, 2.2, -2.42], .02, K.komur, { seg: 6 });
  R.yer(-.78, -1.22, 112, 'stand', 'ayakta', () => { return b.at(0, 0, .52, 0, () => { for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { cubuk(b, [x * .2, .05, z * .15], [x * .2, .64, z * .15], .012, K.metal, { seg: 5 }); kutu(b, .02, .045, .04, K.siyah, x * .2, .0225, z * .15); } kutu(b, .5, .025, .38, '#cfcabd', 0, .64, 0); kutu(b, .46, .02, .34, '#cfcabd', 0, .35, 0); kutu(b, .3, .1, .2, K.komur, 0, .41, 0); return E.dizustu(b, S.terminal, 0, .652, .02, Math.PI, K.komur); }); });
  R.masa(-1.12, 1.0, -98, 'yaz', { sef: true, ekran: [S.sunucu, S.terminal], stil: 1 }); R.masa(2.28, -.85, -97, 'yaz', { ekran: [S.kod2, S.terminal], stil: 3 }); R.masa(2.2, 1.08, -93, 'yaz', { ekran: [S.veri, S.kod2], stil: 1, sade: true }, (yan) => { E.kupa(b, -yan * .56, .74, .36, renk); E.kitapYigini(b, yan * .56, .74, .4, 2, 3); });
  b.at(2.62, 0, -2.0, -.53, () => E.sogutucu(b)); E.aletCantasi(b, -2.6, -1.35, .5); E.kabloMakarasi(b, -2.86, -.72, .5); E.hali(b, .2, .95, 1.3, 1.9, renk, { desen: 1 }); on(b, -1, () => E.acikSunucu(b)); on(b, 1, () => E.gucKaynagi(b, renk)); E.duvarSarmasigi(b, 1, 4, .8); E.bitki(b, { x: 2.98, z: -.05, tur: 1, i: 2, k: .8 });
  return { seats: R.seats, ekran };
}

function tasarim(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'tasarim', renk); E.arma(b, 'tasarim', renk); E.duvar(b, { renk, tip: 'panel', ic: '#dcc7a4' }); const ekran = E.buyukEkran(b, S.tasarim, 2.15, 0, 1.6, YUZ, { cerceve: K.beyaz }); for (const x of [-1.45, 1.45]) spot(b, x);
  kanat(b, -1, () => E.ilhamPanosu(b, 0, 1.06, .02)); kanat(b, 1, () => { raf(b, 1.1, .78); raf(b, 1.1, 1.18); ['#d9774f', '#4fa56c', '#5db6dc', '#e0a73a', '#8c78c9', '#c95468'].forEach((c, k) => { silindir(b, .05, .05, .11, '#e6dcc8', -.44 + k * .13, .85, .1, { rough: .3 }); silindir(b, .044, .044, .012, c, -.44 + k * .13, .908, .1, { rough: .2 }); kutu(b, .06, .05, .002, c, -.44 + k * .13, .845, .151, { shade: false }); }); E.kitapYigini(b, -.36, 1.195, .1, 4, 4); b.at(0, 1.195, .1, -.4, () => E.kalemlik(b, 0, 0, 0, '#d9774f')); E.kalemlik(b, .14, 1.195, .1, '#3f7f8f'); E.sukulent(b, .36, 1.195, .1, '#d9774f'); });
  R.masa(-1.2, -1.05, -86, 'ciz', { sef: true, cizim: S.tasarim, ekran: [S.palet], stil: 2, w: 1.5 }); R.masa(-1.06, 1.0, -97, 'ciz', { cizim: S.storyboard, ekran: [S.telefon2], stil: 0, w: 1.5, i: 1 }); R.masa(2.3, -.9, -97, 'yaz', { ekran: [S.tasarim, S.palet], stil: 3 });
  // cutting table with paint chips, seen from above
  R.yer(2.42, 1.05, -86, 'stand', 'incele', () => { b.at(0, 0, .72, 0, () => { levha(b, 1.35, .04, .72, K.beyaz, 0, .82, 0, { kose: .06 }); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) cubuk(b, [x * .54, .8, z * .24], [x * .6, 0, z * .3], .022, K.ahsap, { r2: .028 }); levha(b, 1.1, .02, .5, K.acikAhsap, 0, .3, 0, { kose: .04 }); for (let k = 0; k < 4; k++) cubuk(b, [-.4, .335 + (k > 2 ? .05 : 0), -.1 + (k % 3) * .075], [.3, .335 + (k > 2 ? .05 : 0), -.1 + (k % 3) * .075], .03, [K.kagit, '#f7d9c9', '#d3e6ee', '#f0e2b8'][k], { seg: 8 }); b.at(-.24, .84, .3, 0, () => E.kesici(b, .78, renk)); levha(b, .56, .006, .42, '#3f8a7a', -.32, .846, 0, { kose: .02 }); for (let k = 1; k < 4; k++) kutu(b, .54, .001, .004, '#a9d8cc', -.32, .8495, -.2 + k * .1); E.kagit(b, S.telefon, .16, .28, -.4, .855, 0, { rx: -Math.PI / 2, rz: Math.PI + .12 }); E.kagit(b, S.telefon2, .16, .28, -.2, .855, .01, { rx: -Math.PI / 2, rz: Math.PI - .1 });
    ['#1f5d43', '#4fa56c', '#a9dcc3', '#f1e3c6', '#e0a73a', '#d9774f', '#c95468', '#8c78c9'].forEach((c, k) => { const a = -.9 + k * .24; kutu(b, .055, .004, .24, c, .22 + Math.sin(a) * .13, .846 + k * .004, -.02 - Math.cos(a) * .13 + .08, { ry: -a, shade: false }); }); kutu(b, .4, .006, .04, K.metal, .34, .846, .27, { ry: .1, rough: .3 }); cubuk(b, [.42, .85, -.2], [.56, .85, -.12], .008, '#d2483d'); E.kupa(b, .56, .84, .14, renk); }); return []; });
  b.at(1.35, 0, -2.3, 0, () => E.ruloRafi(b)); E.hali(b, .2, .2, 1.3, 2.9, renk, { kose: .3, desen: 2 }); on(b, -1, () => E.devKalem(b, renk)); on(b, 1, () => E.cicekligi(b, { i, renk: K.beyaz })); E.bitki(b, { x: -2.95, z: -1.55, tur: 0, i: i + 1 }); E.bitki(b, { x: 3.0, z: -1.85, tur: 4, i: 3, k: .8 }); E.puf(b, .2, .4, '#e0a73a'); E.renkCarki(b, 1.62, 1.28, E.ARKA + .06, .26); E.mobil(b, -1, [['d', '#e0a73a'], ['u', renk], ['k', '#3f8fc0'], ['d', '#4fa56c']]); E.duvarSarmasigi(b, 1, 3, .7);
  return { seats: R.seats, ekran };
}

function arastirma(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'arastirma', renk); E.arma(b, 'arastirma', renk); E.duvar(b, { renk, tip: 'cita', ic: koyu(renk, .35), h: 1.55 }); const ekran = E.buyukEkran(b, S.tarayici, 1.95, -.2, 1.62, YUZ); for (const s of [-1, 1]) b.at(s * 2.6, 0, -2.2, -s * .53, () => E.kitaplik(b, { w: 1.2, h: 1.62, raf: 4, i: i + s, renk: K.ahsap }));
  R.masa(-1.18, -1.0, -88, 'oku', { sef: true, ekran: [S.arama, S.belge], stil: 3, i: 1 }); R.masa(-1.08, 1.0, -98, 'yaz', { ekran: [S.tarayici, S.belge], stil: 0, i: 2 });
  // evidence board: cards, pictures and a red thread
  R.yer(.98, -1.02, 142, 'stand', 'incele', null); b.at(1.62, 0, -1.72, -.42, () => { for (const s of [-1, 1]) { cubuk(b, [s * .5, 0, .1], [s * .5, 1.65, -.03], .018, K.koyuAhsap); cubuk(b, [s * .5, 0, -.3], [s * .5, 1.2, -.03], .015, K.koyuAhsap); } E.mantarPano(b, 1.15, .84, 0, 1.18, 0, { icerik: () => { const p = [[-.4, .22], [.02, .27], [.41, .2], [-.3, -.16], [.12, -.1], [.42, -.22]], cs = [S.tarayici, S.kare1, S.grafik, S.belge, S.eskiz2, S.veri]; p.forEach(([x, y], k) => E.kagit(b, cs[k], k === 1 ? .12 : .24, k === 1 ? .21 : .135, x, y, .01, { rz: (rnd(k) - .5) * .2, igne: '#d2483d' })); const L = (a, c) => cubuk(b, [p[a][0], p[a][1] + .06, .024], [p[c][0], p[c][1] + .06, .024], .0045, '#d2483d', { seg: 4 }); L(0, 1); L(1, 2); L(1, 4); L(3, 4); L(4, 5); E.notKagitlari(b, -.1, -.3, .012, 3, 1, ['#ffe27a', '#a9dcc3'], i + 1, .08); } }); });
  // reading corner
  R.yer(2.16, .62, -76, 'sit', 'oku', () => { b.at(0, 0, .02, 0, () => E.kanepe(b, { w: 1.55, renk, yastik: '#e0a73a' })); return E.tablet(b, S.belge, .02, .56, .33, Math.PI, .2, .27, .9); }); b.at(1.02, 0, 1.22, 0, () => { E.sehpa(b, .33, .32); E.kitapYigini(b, .02, .34, .2, 5, 2); E.kupa(b, .16, .338, .1, '#d9774f'); }); E.hali(b, 1.25, .95, 2.1, 1.7, renk, { yon: -.2 }); E.ayakliLamba(b, 2.84, -.42, '#f7e2b5');
  E.bitki(b, { x: .42, z: -2.25, tur: 1, i }); on(b, -1, () => { E.kitapYigini(b, -.4, 0, 0, 7, 8); E.kitapYigini(b, -.12, 0, .06, 3, 5); E.kitapYigini(b, .2, 0, -.03, 5, 9); E.sukulent(b, .42, 0, .05, '#d9774f', 1.5); }); on(b, 1, () => E.cicekligi(b, { i })); b.at(-2.78, 0, .02, .7, () => E.teleskop(b, renk)); b.at(-.05, 0, .72, 0, () => E.gezegenler(b)); E.buhar(b, 1.18, .42, 1.32); E.dunyaKuresi(b, .92, .34, 1.05, .8);
  return { seats: R.seats, ekran };
}

function test(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'test', renk); E.arma(b, 'test', renk); E.duvar(b, { renk, tip: 'panel', ic: '#d3c9b0' }); const ekran = E.buyukEkran(b, S.test, 2.05, 0, 1.58, YUZ); kanat(b, -1, () => b.at(.04, 1.12, .03, 0, () => E.cihazRafi(b, { sut: 5, sat: 2, i }))); kanat(b, 1, () => E.bocekKoleksiyonu(b, 0, 1.12, .03));
  R.yer(-1.05, -1.0, -90, 'sit', 'telefon', (yan) => E.testTezgahi(b, { yan, renk, i }), true);
  R.masa(-1.06, 1.05, -98, 'yaz', { ekran: [S.hata, S.telefon], stil: 1, i: 1 }); R.masa(2.3, -.92, -97, 'yaz', { ekran: [S.test, S.hata], stil: 3 });
  // machine that taps a screen for hours
  R.yer(2.42, 1.0, -88, 'stand', 'incele', (yan) => { b.at(0, 0, .68, 0, () => { levha(b, 1.3, .04, .62, K.beyaz, 0, .76, 0, { kose: .05 }); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) kutu(b, .05, .75, .05, K.metal, x * .58, .37, z * .25, { rough: .4 }); levha(b, 1.16, .02, .5, K.metal, 0, .24, 0, { kose: .03 }); b.at(-.34, .25, 0, .1, () => { kutu(b, .4, .2, .32, '#cf9f6a', 0, .1, 0); kutu(b, .06, .202, .322, '#ead2a2', 0, .1, 0); }); b.at(.3, .25, 0, -.1, () => kutu(b, .3, .15, .3, '#c08d58', 0, .075, 0)); b.at(-.32, .78, .02, Math.PI, () => E.robotParmak(b, { renk })); b.at(.3, .78, .02, Math.PI + .1, () => E.robotParmak(b, { renk: '#5bb8ff' })); }); E.isikKulesi(b, yan * .02, .78, .9, 0); return []; });
  b.at(1.2, 0, -2.25, 0, () => E.koliler(b, i)); E.hali(b, .22, .15, 1.2, 2.8, renk, { kose: .3, desen: 1 }); on(b, -1, () => E.cicekligi(b, { i, renk: K.beyaz })); on(b, 1, () => E.dusurmeTesti(b, renk)); E.bitki(b, { x: -2.98, z: -1.62, tur: 1, i }); E.bitki(b, { x: 3.0, z: -1.86, tur: 3, i: 3, k: .9 }); b.at(-2.72, 0, .12, .45, () => E.carpmaTesti(b, renk)); E.duvarSarmasigi(b, 1, 6, .6);
  return { seats: R.seats, ekran };
}

function yayin(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'yayin', renk); E.arma(b, 'yayin', renk); E.duvar(b, { renk, tip: 'panel', ic: '#dcc49c' }); const ekran = E.buyukEkran(b, S.yayin, 2.15, 0, 1.6, YUZ, { cubuk: true }); kanat(b, -1, () => { E.buyukEkran(b, S.takvim, 1.02, 0, 1.08, .1); });
  // shelf with every version that went out, boxed like toys
  kanat(b, 1, () => { for (const y of [.74, 1.14]) { raf(b, 1.12, y); for (let k = 0; k < 4; k++) { const c = ['#4fa56c', '#e2685f', '#4b8fd6', '#e0a73a', '#8c78c9', '#2f7f78', '#d9774f', '#c95ba0'][k + (y > 1 ? 4 : 0)], x = -.4 + k * .265; kutu(b, .19, .24, .12, c, x, y + .137, .1); kutu(b, .11, .11, .004, '#ece2cd', x, y + .16, .162, { shade: false }); k % 2 ? b.ball(.032, c, x, y + .16, .162, { seg: 7, sz: .3 }) : kutu(b, .05, .05, .006, c, x, y + .16, .165, { rz: .785 }); kutu(b, .1, .014, .004, '#ece2cd', x, y + .06, .162, { shade: false }); } } });
  R.masa(-1.2, -1.02, -88, 'yaz', { sef: true, ekran: [S.yayin, S.terminal], stil: 1 }, (yan) => E.isikKulesi(b, -yan * .52, .74, .62, 0)); R.masa(-1.06, 1.0, -98, 'yaz', { ekran: [S.karar, S.telefon], stil: 3, i: 1 }); R.masa(2.2, .98, -90, 'yaz', { ekran: [S.grafik, S.hesap], stil: 2, i: 2 });
  E.can(b, 1.5, -1.28); b.at(2.45, 0, -1.5, 0, () => E.kaide(b, .5, .53, .5, renk)); E.roket(b, 2.45, .53, -1.5, 1.05, renk);
  E.hali(b, .2, .55, 1.3, 2.3, renk, { kose: .3, desen: 1 }); on(b, 1, () => E.cicekligi(b, { i, renk: koyu(renk, .1) })); E.bitki(b, { x: -2.95, z: -1.6, tur: 2, i: 1 }); E.bitki(b, { x: 2.98, z: -.72, tur: 0, i }); on(b, -1, () => E.elArabasi(b, renk)); b.at(2.35, 2.05, -1.35, 0, () => E.kagitUcak(b, .62, '#efe2c8')); b.at(-2.15, 1.62, -2.79, 0, () => E.radar(b, renk)); E.bayraklar(b, -1.2, 1.2, 2.62, E.ARKA - .02, [renk, '#e0a73a', '#3f8fc0', '#4fa56c', '#e6d3ac']); E.duvarSarmasigi(b, -1, 2, .6);
  return { seats: R.seats, ekran };
}

function senaryo(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'senaryo', renk); E.arma(b, 'senaryo', renk); E.duvar(b, { renk, tip: 'tugla' }); const ekran = E.buyukEkran(b, S.senaryo, 1.75, -1.05, 1.58, YUZ);
  // the episode laid out in cards, one colour per act
  E.mantarPano(b, 1.7, 1.06, 1.0, 1.36, E.ARKA + .06, { icerik: () => { const c = ['#ffe27a', '#f7b0a4', '#a9dcc3', '#b9cdf5']; for (let s = 0; s < 4; s++) { kutu(b, .32, .07, .006, koyu(c[s], .35), -.6 + s * .4, .43, .006); for (let r = 0; r < 4; r++) if (!(s === 3 && r === 3) && !(s === 1 && r === 3)) { const x = -.6 + s * .4 + (rnd(s + r * 5) - .5) * .03, y = .29 - r * .205, t = (rnd(s * 3 + r) - .5) * .1; kutu(b, .32, .165, .005, r === 0 && s < 3 ? K.kagit : c[s], x, y, .006, { rz: t, shade: false }); if (r === 0 && s < 3) b.screen([S.eskiz1, S.eskiz3, S.eskiz4][s], .28, .14, x, y, .0095, { rz: t }); else for (let k = 0; k < 3; k++) kutu(b, .23 - (k === 2 ? .1 : 0), .012, .003, '#5b5348', x - (k === 2 ? .05 : 0), y + .035 - k * .035, .01, { rz: t, shade: false }); b.ball(.012, '#d2483d', x, y + .068, .014, { seg: 5 }); } } } });
  kanat(b, -1, () => { raf(b, 1.1, .8); raf(b, 1.1, 1.18); for (let k = 0; k < 14; k++) { const h = .18 + rnd(k) * .08; kutu(b, .035, h, .15, ['#c9564b', '#e0a73a', '#3f7f8f', '#5f8f63', '#f0e2c4', '#7a6bb0'][k % 6], -.46 + k * .045, 1.195 + h / 2, .1); } for (let k = 0; k < 4; k++) { kutu(b, .22, .035, .16, [K.kagit, '#f0e2b8'][k % 2], -.3 + (k % 2) * .01, .833 + k * .036, .1, { ry: (k - 1.5) * .06 }); } E.kupa(b, .05, .815, .1, renk); E.sukulent(b, .3, .815, .1); E.kalemlik(b, .36, 1.195, .1); }); kanat(b, 1, () => { E.kagit(b, S.sayfa, .56, .315, -.18, 1.12, .02, { rz: -.03, igne: '#e0a73a' }); E.gugukluSaat(b, .32, 1.16, .02, renk); });
  R.masa(-1.2, -1.02, -88, 'yaz', { sef: true, ekran: [S.senaryo], stil: 3, ust: K.koyuAhsap }, (yan) => E.kitapYigini(b, -yan * .38, .74, .72, 3, 4)); R.masa(-1.06, 1.0, -98, 'yaz', { ekran: [S.storyboard, S.senaryo], stil: 0, i: 2 });
  R.yer(.82, -1.28, 148, 'stand', 'sun', null);
  R.yer(2.16, .3, -74, 'sit', 'oku', () => { b.at(0, 0, .02, 0, () => E.kanepe(b, { w: 1.5, renk: koyu(renk, .1), yastik: '#e0a73a' })); return E.tablet(b, S.sayfa, 0, .56, .34, Math.PI, .3, .17, .95); }); b.at(1.02, 0, .95, 0, () => { E.sehpa(b, .4, .36, K.koyuAhsap); E.daktilo(b, -.03, .378, -.02, .5); E.kupa(b, .26, .378, .14, '#f4f1e8'); }); E.hali(b, 1.2, .72, 2.2, 1.9, renk, { yuvarlak: true });
  E.ayakliLamba(b, 2.75, -.95, '#ffe0a8'); on(b, 1, () => E.cicekligi(b, { i })); on(b, -1, () => { E.puf(b, .35, 0, '#d9774f'); E.kitapYigini(b, -.32, 0, 0, 4, 6); E.defter(b, -.32, .16, 0, .3, renk); }); E.copKutusu(b, -.1, 1.75); for (const [x, z] of [[.18, 1.83], [-.32, 1.95], [.02, 2.07], [-.4, 1.68]]) b.ball(.05, K.kagit, x, .045, z, { seg: 5 }); E.bitki(b, { x: -2.95, z: -1.6, tur: 0, i: 3 }); E.buhar(b, 1.28, .46, 1.09); E.duvarSarmasigi(b, -1, 0); E.sarkit(b, -2.1, .1, 2.25, E.ARKA - .04, 7); for (const x of [-2.1, .1]) cubuk(b, [x, 1.5, E.ARKA - .06], [x, 2.27, E.ARKA - .06], .014, K.koyuAhsap);
  return { seats: R.seats, ekran };
}

function cekim(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'cekim', renk); E.arma(b, 'cekim', renk); E.duvar(b, { renk, tip: 'panel', ic: '#4a505b', h: 1.4, baslik: K.komur }); const ekran = E.buyukEkran(b, S.kamera, 1.7, -1.18, 1.5, YUZ); b.at(1.42, 0, -1.72, -.6, () => E.yesilPerde(b, { w: 2.0, h: 2.0, boy: 1.35 }));
  // the talent, next to the table with the famous glass
  R.yer(1.02, -.86, -46, 'stand', 'oyna', null); b.at(1.62, .02, -.98, -.5, () => { E.sehpa(b, .24, .62, K.koyuAhsap); silindir(b, .045, .036, .13, '#bfe4f2', 0, .705, 0, { glass: .45, seg: 12 }); silindir(b, .038, .034, .08, '#5db6dc', 0, .685, 0, { seg: 12, rough: .1 }); });
  const kam = b.at(-.72, 0, .32, 124 * der, () => E.kamera(b, { h: .82, donuk: -.55 })); R.yer(-1.33, .73, 124, 'stand', 'cek', () => [kam], false);
  R.yer(-1.95, -.78, 92, 'sit', 'yonet', () => { E.yonetmenKoltugu(b, { renk }); return E.tablet(b, S.storyboard, 0, .56, .34, Math.PI, .3, .17, .95); }, true);
  b.at(-.3, 0, -1.72, 62 * der, () => E.softbox(b, { h: 1.62 })); b.at(2.72, 0, .1, -122 * der, () => E.softbox(b, { h: 1.5, k: .9 })); b.at(.22, 0, -2.18, 60 * der, () => E.boomMikrofon(b));
  R.yer(1.72, 1.18, -96, 'stand', 'klaket', () => { b.at(.0, 0, .55, 0, () => { E.sehpa(b, .3, .5, K.ahsap); E.klaket(b, 0, .52, 0, Math.PI, 1, .35); }); return []; });
  b.at(-2.55, 0, -1.72, .53, () => E.aksesuarKutusu(b, { i })); // cables taped to the floor, and marks for the talent
  E.kablo(b, [[-.3, .012, -1.72], [-.9, .012, -1.5], [-1.2, .012, -.5], [-2.6, .012, .2], [-3.0, .012, .9]], K.siyah, .012); E.kablo(b, [[2.72, .012, .1], [2.5, .012, 1.0], [.6, .012, 1.9], [-1.6, .012, 1.8], [-3.0, .012, .9]], K.siyah, .012); for (const [x, z, r] of [[.6, 1.9, .2], [-1.6, 1.8, -.2]]) kutu(b, .16, .004, .1, '#f2c14e', x, .026, z, { ry: r }); kutu(b, .2, .004, .04, '#ff5a4a', 1.02, .024, -.72, { ry: .8 }); kutu(b, .04, .004, .2, '#ff5a4a', 1.02, .024, -.72, { ry: .8 });
  E.kablo(b, [[1.9, .02, -2.3], [2.3, .012, -1.4], [2.72, .012, .1]], K.siyah, .012); b.at(2.72, 0, -1.72, -.55, () => E.kostumAskisi(b)); on(b, 1, () => E.cicekligi(b, { i, renk: K.komur })); for (const [x, z, c] of [[-2.95, .28, '#e0a73a'], [-2.72, .46, '#e0a73a']]) b.at(x, 0, z, .6, () => { for (const s of [-1, 1]) yumusak(b, .13, .1, .24, c, s * .075, .05, 0, { r: .045 }); kutu(b, .1, .02, .04, K.siyah, 0, .11, 0); }); b.at(.02, 0, 1.5, .06, () => E.rayliKamera(b, renk, 1.35)); b.at(-2.72, 0, 1.0, .9, () => { for (let k = 0; k < 2; k++) { yumusak(b, .52 - k * .06, .2, .34, K.komur, 0, .1 + k * .205, 0); for (const s of [-1, 1]) { kutu(b, .05, .05, .01, K.metal, s * .15, .1 + k * .205, .175); } kutu(b, .53 - k * .06, .012, .35, K.metal, 0, .13 + k * .205, 0); } }); b.at(2.78, 0, 1.12, -2.2, () => E.ruzgar(b, renk));
  return { seats: R.seats, ekran };
}

function seslendirme(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'seslendirme', renk); E.arma(b, 'seslendirme', renk); E.duvar(b, { renk, tip: 'kopuk', orta: 'cita', ic: koyu(renk, .45) }); const ekran = E.buyukEkran(b, S.ses, 1.95, -.95, 1.55, YUZ);
  R.yer(1.45, -1.52, -16, 'stand', 'kayit', () => { E.sesKabini(b, { w: 1.62, d: 1.3, h: 1.72, renk }); return []; });
  R.yer(-.98, -.95, -88, 'sit', 'mikser', (yan) => E.mikserMasasi(b, { yan, renk, ekran: S.ses }), true); R.masa(-1.06, 1.1, -98, 'dinle', { ekran: [S.ses, S.senaryo], stil: 2, i: 1 });
  R.yer(2.14, .85, -74, 'sit', 'oku', () => { b.at(0, 0, .02, 0, () => E.kanepe(b, { w: 1.35, renk: '#d9774f', yastik: renk })); return E.tablet(b, S.sayfa, 0, .56, .34, Math.PI, .3, .17, .95); }); b.at(1.12, 0, 1.35, 0, () => { E.sehpa(b, .3, .32); E.kupa(b, .16, .338, .09, '#3f7f8f'); E.buhar(b, .16, .42, .09); E.kulaklik(b, .02, .338, -.13, .6, renk); E.metronom(b, -.14, .338, .06, .25); }); E.hali(b, 1.3, 1.15, 2.0, 1.6, renk, { yon: -.2 });
  b.at(-2.55, 0, -1.72, .5, () => { kutu(b, .5, .5, .36, K.ahsap, 0, .27, 0); kutu(b, .5, .02, .37, K.koyuAhsap, 0, .53, 0); for (let k = 0; k < 14; k++) kutu(b, .02, .3 - (k % 3) * .012, .3, ['#c9564b', '#e0a73a', '#3f7f8f', '#f0e2c4', '#2e333b'][k % 5], -.2 + k * .031, .21, .06); b.at(0, .54, 0, 0, () => E.plakcalar(b)); });
  on(b, -1, () => E.efektKutusu(b)); on(b, 1, () => E.cicekligi(b, { i, renk: koyu(renk, .1) })); E.bitki(b, { x: 2.98, z: -.62, tur: 1, i }); b.at(-2.78, 0, .1, .75, () => E.makaraliTeyp(b, renk));
  return { seats: R.seats, ekran };
}

function kurgu(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'kurgu', renk); E.arma(b, 'kurgu', renk); E.duvar(b, { renk, tip: 'panel', ic: '#414754', baslik: K.koyuAhsap }); const ekran = E.buyukEkran(b, S.kurgu, 2.2, -.22, 1.62, YUZ, { cubuk: true }); b.at(1.35, 1.58, YUZ, 0, () => { yumusak(b, .62, 1.1, .05, K.siyah, 0, 0, -.03); b.screen(S.onizleme, .57, 1.01, 0, 0, 0); b.light(0, -.62, .1, .6); });
  for (const s of [-1, 1]) kanat(b, s, () => { for (let k = 0; k < 4; k++) { const x = -.42 + k * .28; kutu(b, .23, .39, .02, K.siyah, x, 1.1, 0); b.screen(S['kare' + ((k + (s > 0 ? 2 : 0)) % 5 + 1)], .2, .356, x, 1.1, .012); } cubuk(b, [-.55, 1.33, .02], [.55, 1.33, .02], .006, K.pirinc, { seg: 4 }); });
  R.masa(-1.2, -1.0, -88, 'kurgu', { sef: true, genis: S.kurguGenis, dikey: S.onizleme, stil: 1, w: 1.7, sade: true }, (yan) => { E.kasaHoparlor(b, -yan * .72, .74, .74, Math.PI + yan * .3, .75); E.diskKulesi(b, yan * .7, .74, .42, Math.PI + yan * .4); E.kupa(b, -yan * .72, .74, .38, renk); });
  R.masa(-1.06, 1.02, -98, 'kurgu', { genis: S.kurguGenis, dikey: S.kare3, stil: 3, w: 1.6, sade: true }, (yan) => { E.kasaHoparlor(b, -yan * .68, .74, .74, Math.PI + yan * .3, .75); E.kulaklik(b, -yan * .66, .74, .4, 1.2, '#d9774f'); });
  R.masa(2.3, -.95, -97, 'renk', { ekran: [S.renk, S.onizleme], stil: 1, w: 1.5, sade: true }, (yan) => { E.renkPaneli(b, yan * .42, .742, .42, Math.PI); E.sukulent(b, -yan * .6, .74, .72); }); R.masa(2.2, 1.0, -92, 'kurgu', { genis: S.kurguGenis, dikey: S.onizleme, stil: 2, w: 1.55, sade: true }, (yan) => { E.kupa(b, -yan * .62, .74, .4, '#e0a73a'); E.defter(b, yan * .6, .74, .4, 0, renk); });
  if (o.n > 4) { E.hali(b, .5, .1, 1.5, 3.3, renk, { kose: .3 }); R.masa(.62, -1.02, -90, 'kurgu', { ekran: [S.kurgu, S.onizleme], stil: 3, sade: true }); R.masa(.62, 1.02, -90, 'renk', { ekran: [S.onizleme, S.renk], stil: 0, sade: true }); } else E.hali(b, .22, .15, 1.2, 2.8, renk, { kose: .3, desen: 1 }); on(b, -1, () => E.cicekligi(b, { i, renk: K.komur })); on(b, 1, () => { b.at(-.32, 0, 0, 0, () => E.projektor(b, renk)); b.at(.42, 0, .02, 0, () => E.filmMakaralari(b), .8); }); b.at(-2.72, 0, .02, .5, () => E.filmAskisi(b, .8)); E.bitki(b, { x: -2.96, z: -1.62, tur: 4, i }); b.at(1.62, 0, -2.3, 0, () => { yumusak(b, .56, .62, .42, K.komur, 0, .31, 0); kutu(b, .46, .5, .01, '#20242b', 0, .32, .212); for (let k = 0; k < 4; k++) { kutu(b, .42, .09, .012, '#4a515c', 0, .14 + k * .12, .218); for (let j = 0; j < 3; j++) kutu(b, .014, .012, .006, ['#4fe08c', '#5bb8ff', '#ffb13d'][j], .13 + j * .025, .14 + k * .12, .227, { blink: 2.4 }); } E.bitki(b, { y: .62, tur: 1, i: 2, k: .7 }); }); return { seats: R.seats, ekran };
}

function meme(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'meme', renk); E.arma(b, 'meme', renk); E.duvar(b, { renk, tip: 'tugla' }); const ekran = E.buyukEkran(b, S.meme, 2.15, 0, 1.6, YUZ, { cubuk: true }); E.gulenYuz(b, -1.62, 1.5, E.ARKA + .03, .27, 0); E.gulenYuz(b, 1.62, 1.5, E.ARKA + .03, .27, 1);
  kanat(b, -1, () => { for (let k = 0; k < 3; k++) E.kagit(b, S['meme' + (k + 1)], .3, .51, -.37 + k * .37, 1.08, .025, { rz: (k - 1) * -.04, igne: ['#d2483d', '#3f8fd0', '#e0a73a'][k] }); }); kanat(b, 1, () => { E.mantarPano(b, 1.1, .74, 0, 1.08, .02, { icerik: () => { E.kagit(b, S.meme3, .2, .34, -.4, .06, .01, { rz: .05, igne: '#d2483d' }); E.kagit(b, S.meme1, .2, .34, -.14, .1, .01, { rz: -.05, igne: '#e0a73a' }); E.notKagitlari(b, .1, .2, .008, 4, 3, ['#ffe27a', '#f7a6b4', '#a9dcc3', '#b9cdf5'], i, .09); } }); });
  R.masa(-1.2, -1.02, -88, 'ciz', { sef: true, cizim: S.meme, ekran: [S.meme1], stil: 2, w: 1.5 }); R.masa(-1.06, 1.0, -98, 'yaz', { ekran: [S.meme, S.yorumlar], stil: 1, i: 1 }); R.masa(2.2, 1.0, -91, 'yaz', { ekran: [S.meme, S.hesap], stil: 0, i: 2 });
  R.yer(.92, -1.18, 138, 'stand', 'sun', null); b.at(1.62, 0, -1.66, -.42, () => E.beyazTahta(b, { cizim: 'fikir', w: 1.1 })); b.at(2.72, 0, -1.05, 0, () => E.kaide(b, .5, .43, .5, renk)); E.ordek(b, 2.72, .43, -1.05, .82, -.5);
  E.hali(b, .2, .5, 1.3, 2.3, renk, { kose: .5, desen: 2 }); on(b, 1, () => E.cicekligi(b, { i, renk: '#4b8fd6' })); E.puf(b, -1.7, 2.3, '#4b8fd6'); E.bitki(b, { x: -2.96, z: -1.6, tur: 4, i: 1 }); b.at(-2.3, 0, 2.0, 0, () => { E.sehpa(b, .24, .3); E.misirKovasi(b, 0, .32, 0); for (let k = 0; k < 8; k++) b.ball(.028, k % 3 ? '#fff3cf' : '#ffe08a', Math.cos(k * 2.4) * .05 * (k % 3) * .6, .475 + (k % 3 === 0 ? .025 : 0), Math.sin(k * 2.4) * .05 * (k % 3) * .6, { seg: 5 }); }); b.at(-2.72, 0, .1, .7, () => E.baskiMerdanesi(b, renk), .85); E.bayraklar(b, -2.1, 2.1, 2.62, E.ARKA - .02, ['#e2685f', '#f2c14e', '#4b8fd6', '#4fa56c', renk], 15); b.at(-2.3, .5, 2.0, 0, () => b.move('bob', 3.2, .035, () => { for (let k = 0; k < 4; k++) b.ball(.026, k % 2 ? '#ead9ac' : '#e8c873', Math.cos(k * 1.9) * .05, .01 + (k % 2) * .03, Math.sin(k * 1.9) * .05, { seg: 5 }); }));
  return { seats: R.seats, ekran };
}

function hesap(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'hesap', renk); E.arma(b, 'hesap', renk); E.duvar(b, { renk, tip: 'panel' }); b.at(-1.2, 1.36, E.ARKA + .1, 0, () => E.telefonDuvari(b, { sut: 6, sat: 3, renk, i })); const ekran = E.buyukEkran(b, S.takvim, 1.95, .98, 1.55, YUZ);
  kanat(b, -1, () => { E.kagit(b, S.hesap, .34, .6, -.3, 1.08, .02, { rz: .03, igne: '#e0a73a' }); E.kagit(b, S.yorumlar, .52, .3, .24, 1.16, .02, { rz: -.03, igne: '#3f8fd0' }); E.notKagitlari(b, .06, .88, .02, 4, 1, ['#ffe27a', '#a9dcc3', '#f7a6b4'], i + 3, .09); }); kanat(b, 1, () => { b.put(E.kalpGeo(), '#e2485c', -.24, 1.16, .03, { sx: 1.35, sy: 1.35, rough: .35 }); E.konusmaBalonu(b, .3, 1.24, .06, '#3f8fd0', 1.05); E.konusmaBalonu(b, .24, .88, .06, '#4fa56c', .8); });
  R.masa(-1.2, -.92, -88, 'yaz', { sef: true, ekran: [S.yorumlar, S.hesap], stil: 0 }); R.masa(-1.06, 1.05, -98, 'yaz', { ekran: [S.takvim, S.onizleme], stil: 1, i: 1 }); R.masa(2.3, -.95, -97, 'yaz', { ekran: [S.yorumlar, S.hesap], stil: 3, i: 2 });
  // a quick daily story, filmed by hand in front of the ring light
  R.yer(2.0, .85, -66, 'stand', 'selam', () => b.at(0, 0, .82, Math.PI, () => E.halkaIsik(b, { h: 1.12, ekran: S.kare4 }))); E.hali(b, 1.62, 1.0, 1.9, 1.9, renk, { yuvarlak: true });
  E.bitki(b, { x: -2.95, z: -1.62, tur: 0, i }); E.bitki(b, { x: 3.0, z: -1.86, tur: 4, i: 3, k: .85 }); on(b, 1, () => E.cicekligi(b, { i, renk: K.beyaz })); on(b, -1, () => E.megafon(b, renk)); b.at(-2.72, 0, .16, .3, () => E.kartDonerlik(b, renk)); E.kalpler(b, -1.2, 2.2, E.ARKA, [[-.5, .02, 1, '#d9485a'], [-.18, .16, .75, '#e58f34'], [.16, .04, 1.15, '#d9485a'], [.5, .14, .8, '#dc6492']]);
  return { seats: R.seats, ekran };
}

function analiz(b, o) {
  const R = oda(b, o), { renk, i } = R; E.zemin(b, 'analiz', renk); E.arma(b, 'analiz', renk); E.duvar(b, { renk, tip: 'cam', orta: 'panel' }); const ekran = E.buyukEkran(b, S.grafik, 2.2, -.1, 1.62, YUZ); R.masa(-1.2, -1.02, -88, 'yaz', { sef: true, ekran: [S.grafik, S.veri], stil: 1 }); R.masa(-1.06, 1.0, -98, 'yaz', { ekran: [S.veri, S.belge], stil: 0, i: 1 }); R.masa(2.2, 1.0, -91, 'yaz', { ekran: [S.grafik, S.hesap], stil: 3, i: 2 });
  R.yer(.86, -1.14, 140, 'stand', 'sun', null); b.at(1.55, 0, -1.68, -.42, () => E.beyazTahta(b, { cizim: 'huni', w: 1.15 })); b.at(2.55, 0, -1.02, -.6, () => { E.kaide(b, .82, .42, .36, renk); b.at(0, .43, 0, 0, () => E.cubukHeykeli(b, renk), .92); }); b.at(-2.6, 0, -2.02, .53, () => { yumusak(b, .62, .62, .4, K.ahsap, 0, .31, 0); for (let k = 0; k < 3; k++) { kutu(b, .56, .17, .012, K.acikAhsap, 0, .12 + k * .19, .202); kutu(b, .12, .016, .014, K.pirinc, 0, .15 + k * .19, .21); } E.dunyaKuresi(b, 0, .62, 0, .95); });
  E.hali(b, .2, .45, 1.3, 2.3, renk, { kose: .3 }); E.bitki(b, { x: -3.0, z: -1.25, tur: 1, i }); on(b, -1, () => E.abakus(b, renk)); on(b, 1, () => E.cicekligi(b, { i, renk: koyu(renk, .1) })); b.at(-2.72, 0, .12, .5, () => { E.kaide(b, .5, .5, .42, renk); b.at(0, .5, 0, 0, () => E.terazi(b, renk)); }); E.duvarSarmasigi(b, 1, 5);
  return { seats: R.seats, ekran };
}

export const ATOLYE = { yonetim, arayuz, sunucu, tasarim, arastirma, test, yayin, senaryo, cekim, seslendirme, kurgu, meme, hesap, analiz };
