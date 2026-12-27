// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The crew. Every agent of one species is drawn in a single call; bones live in one small texture.
import * as THREE from 'three';
import { kumas, crewDepth, rnd } from './kit.js';
export { ekipAc as modelleriAc } from './models.js';
const NB = 12, PAR = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 0];
const s = Math.sin, _e = new THREE.Euler(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), _t = new THREE.Matrix4();

// Target joint angles for each kind of work: [x, y, z] per bone. Returned lift raises the whole body.
const A = Array.from({ length: NB }, () => [0, 0, 0]), set = (b, x = 0, y = 0, z = 0) => { A[b][0] = x; A[b][1] = y; A[b][2] = z; };
function durus(p, T) {
  for (const a of A) a[0] = a[1] = a[2] = 0; let lift = 0; const act = p.act, sit = p.pose === 'sit' && !p.yol; set(11, .1, s(T * 1.7) * .25, 0);
  if (sit) { lift = .09; set(7, -1.5); set(9, -1.5); set(8, 1.5); set(10, 1.5); set(11, 1.1, s(T * 1.3) * .3, 0); }
  const type = (sp, amp = .06) => { set(1, .08); set(3, -.92 + s(T * sp) * .03, 0, -.08); set(5, -.92 + s(T * sp + 2) * .03, 0, .08); set(4, -.72 + s(T * sp * 1.1) * amp); set(6, -.72 + s(T * sp * 1.1 + 1.8) * amp); set(2, .04 + s(T * 1.1) * .04, s(T * .7) * .16); }, talk = (f = 1) => { set(3, -.7 + s(T * 2.1) * .3 * f, 0, .18); set(4, -.95 + s(T * 2.7) * .3 * f); set(5, -.7 + s(T * 2.4 + 2) * .3 * f, 0, -.18); set(6, -.95 + s(T * 2.0) * .3 * f); set(2, s(T * 3) * .05, s(T * .8) * .4); };
  if (p.yol) { const w = T * 8; set(7, s(w) * .6); set(9, -s(w) * .6); set(8, Math.max(0, s(w - 1.6)) * .8); set(10, Math.max(0, -s(w - 1.6)) * .8); set(3, -s(w) * .5, 0, .1); set(5, s(w) * .5, 0, -.1); set(4, -.4); set(6, -.4); lift = Math.abs(s(w)) * .03; return lift; }
  if (p.sor || p.bekler) { set(5, -2.9, 0, -.15 + s(T * 6) * .14); set(3, -.2, 0, .1); set(2, -.18, s(T) * .2); return lift; }
  if (p.sevinc) { set(3, -2.7, 0, .25 + s(T * 9) * .15); set(5, -2.7, 0, -.25 - s(T * 9) * .15); set(2, -.15); return lift + Math.abs(s(T * 6)) * .06; }
  if (act === 'yaz') type(13); else if (act === 'ayakta') { type(11); set(1, .16); set(3, -.6, 0, -.06); set(5, -.6, 0, .06); set(4, -.95 + s(T * 11) * .05); set(6, -.95 + s(T * 12 + 2) * .05); } else if (act === 'selam') { set(3, -.35, 0, .35); set(4, -1.5); set(5, -2.45, 0, -.35 + s(T * 5) * .22); set(6, -.35 + s(T * 5) * .2); set(2, -.04, s(T * 1.3) * .2, .06); } else if (act === 'kurgu') { type(8, .03); set(5, -.95, s(T * 1.6) * .1, .02); set(6, -.6 + s(T * 2.2) * .05); set(2, .04, s(T * .9) * .25); }
  else if (act === 'renk' || act === 'mikser') { set(1, .1); set(3, -.95 + s(T * 1.8) * .07, 0, -.05); set(5, -.95 + s(T * 1.5 + 1) * .07, 0, .05); set(4, -.6 + s(T * 1.8) * .1); set(6, -.6 + s(T * 1.5 + 1) * .1); set(2, .1 + s(T * 4) * .03, s(T * .6) * .2); }
  else if (act === 'ciz') { set(1, .16); set(3, -.8, 0, -.12); set(4, -.8); set(5, -.95 + s(T * 3.1) * .05, s(T * 2.3) * .12, .1); set(6, -.65 + s(T * 3.7) * .1); set(2, .2, s(T * .8) * .08, s(T * .5) * .08); }
  else if (act === 'oku' || act === 'karar') { set(1, .04); set(3, -.85, 0, -.2); set(5, -.85, 0, .2); set(4, -1); set(6, -1); set(2, .24, s(T * 1.3) * .13); if (act === 'karar') { set(5, -1.1 + s(T * 1.2) * .05, 0, .3); set(6, -1.75); set(2, .06, .1 + s(T * .5) * .15, .08); } }
  else if (act === 'telefon' || act === 'oyna') { set(3, -.75, 0, -.22); set(5, -.75, 0, .22); set(4, -1.25 + s(T * 7) * .03); set(6, -1.25 + s(T * 8 + 1) * .03); set(2, .3 + s(T * .7) * .05, s(T * .5) * .1); }
  else if (act === 'incele') { set(1, .14); set(3, -.5, 0, -.3); set(4, -1.25); set(5, -1.0, 0, .3); set(6, -1.8 + s(T * 1.3) * .06); set(2, .1, s(T * .6) * .25, .06); }
  else if (act === 'sun' || act === 'yonet') { talk(.7); set(5, -1.7 + s(T * 1.1) * .25, 0, -.45); set(6, -.25); }
  else if (act === 'cek') { set(1, .12); set(3, -1.15, 0, -.12); set(5, -1.15, 0, .12); set(4, -.65); set(6, -.65 + s(T * 1.4) * .04); set(2, .06, s(T * .4) * .06); }
  else if (act === 'kayit') { set(3, -.3, 0, .1); talk(.5); set(2, -.05 + s(T * 5) * .05, s(T * .7) * .1); } else if (act === 'dinle') { set(3, -1.5, 0, .55); set(4, -2.05); set(5, -.8); set(6, -.7); set(2, .08 + s(T * 4.2) * .07, 0, .06); }
  else if (act === 'klaket') { const k = Math.max(0, s(T * .9)) ** 8; set(3, -1.25, 0, -.15); set(4, -.5); set(5, -1.45 - k * .3, 0, .12); set(6, -.6); } else if (act === 'zil') { set(5, -1.6 + s(T * 6) * .15, 0, -.1); set(6, -.6); set(2, 0, .2); }
  else if (act === 'uyu') { set(1, .25); set(3, -.9, 0, -.2); set(5, -.9, 0, .2); set(4, -1.1); set(6, -1.1); set(2, .55 + s(T * .9) * .03, 0, .15); } else if (act === 'bekle') { set(3, .05, 0, .12); set(5, .05, 0, -.12); set(4, -.15); set(6, -.15); set(2, s(T * .7) * .05, s(T * .5) * .5); } else talk();
  return lift;
}
// Same trade, same outfit; colleagues wear it in slightly different colours, the chief in the original one
const TON = [[0, 1], [.34, .96], [-.3, 1.03], [.58, .94], [-.55, 1], [.16, 1.06]], giysi = (p) => { const t = p.sef ? TON[0] : TON[(p.no ?? 0) % TON.length]; return [t[0], t[1], 0]; };
export class Ekip {
  constructor(models, scene, max = 200) {
    this.max = max; this.list = []; this.say = 0; this.bos = []; this.data = new Float32Array(NB * 3 * max * 4); this.tex = new THREE.DataTexture(this.data, NB * 3, max, THREE.RGBAFormat, THREE.FloatType); this.u = { value: this.tex }; this.depth = crewDepth(this.u); this.models = models; this.scene = scene; this.sets = {};
  }
  add(p) { p.row = this.bos?.pop() ?? this.say++; p.ang = new Float32Array(NB * 3); p.lift = 0; p.faz = rnd(p.row * 3 + 1) * 20; { const g = this.models[p.tur + '_uzak']; p.big = g.big; p.piv = g.piv; } p.c = new THREE.Color(p.renk); this.list.push(p); return p; }
  cikar(f) { this.list = this.list.filter((p) => { if (!f(p)) return true; this.bos.push(p.row); return false; }); }
  // near(p) decides who gets the detailed sculpt
  sort(near) {
    const by = {}; for (const p of this.list) { if (p.gizli) continue; const k = p.tur + (near(p) && this.models[p.tur] ? '' : '_uzak'); (by[k] ??= []).push(p); }
    for (const k in this.sets) this.sets[k].visible = false;
    for (const k in by) { let m = this.sets[k]; if (!m) { const g = new THREE.InstancedBufferGeometry().copy(this.models[k]); g.setAttribute('row', new THREE.InstancedBufferAttribute(new Float32Array(this.max), 1)); g.setAttribute('chief', new THREE.InstancedBufferAttribute(new Float32Array(this.max), 1)); g.setAttribute('tint', new THREE.InstancedBufferAttribute(new Float32Array(this.max * 3), 3)); m = this.sets[k] = new THREE.Mesh(g, kumas(this.models[k].doku, this.u)); m.customDepthMaterial = this.depth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.layers.set(1); this.scene.add(m); }
      const g = m.geometry; by[k].forEach((p, i) => { g.attributes.row.setX(i, p.row); g.attributes.chief.setX(i, p.sef ? 1 : 0); g.attributes.tint.setXYZ(i, ...giysi(p)); }); g.instanceCount = by[k].length; m.visible = true; for (const a of ['row', 'chief', 'tint']) g.attributes[a].needsUpdate = true; }
  }
  // p.base: matrix of the city the person stands on; p.x,y,z,turn are inside it
  update(t, dt, still, want) {
    const f = still ? 1 : 1 - Math.exp(-dt * 9), W = this.W ??= Array.from({ length: NB }, () => new THREE.Matrix4());
    for (const p of this.list) { if (p.gizli || !want(p)) continue; const T = still ? p.faz : t + p.faz, lift = durus(p, T); p.lift += (lift - p.lift) * f; for (let b = 0; b < NB; b++) for (let j = 0; j < 3; j++) p.ang[b * 3 + j] += (A[b][j] - p.ang[b * 3 + j]) * f;
      _t.compose(_v.set(p.x, p.y + p.lift, p.z), _q.setFromEuler(_e.set(0, p.turn, 0)), ONE).scale(_v.setScalar(p.big * 1.06)).premultiply(p.base);
      for (let b = 0; b < NB; b++) { const m = W[b], [x, y, z] = p.piv[b], e = m.elements; m.makeRotationFromEuler(_e.set(p.ang[b * 3], p.ang[b * 3 + 1], p.ang[b * 3 + 2])); const br = b === 1 && !still ? 1 + s(T * 1.9) * .012 : 1; if (br !== 1) m.scale(_v.set(br, br, br)); e[12] = x - (e[0] * x + e[4] * y + e[8] * z); e[13] = y - (e[1] * x + e[5] * y + e[9] * z); e[14] = z - (e[2] * x + e[6] * y + e[10] * z); m.premultiply(PAR[b] < 0 ? _t : W[PAR[b]]); const o = (p.row * NB + b) * 12; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) this.data[o + r * 4 + c] = e[c * 4 + r]; } }
    this.tex.needsUpdate = true;
  }
}
