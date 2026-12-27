// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The islands the caravan passes: beaches, meadows and cliffs, each standing alone in open water.
import * as THREE from 'three';
import { Batch, rnd, clock, detay } from './kit.js';
import { U as SAAT } from './daylight.js';
import { adaZemin, gn, ss, kar } from './land.js';
import { sabitKur } from './models.js';
// Each shape: radius, height, how long it is, seed, share of cliff coast, houses, trees, a lighthouse, a jetty
const SEKIL = [
  { R: 30, h: 10, en: .72, t: 3, u: .45, ev: 3, agac: 26, fener: 0, isk: 1 },
  { R: 18, h: 12, en: .82, t: 11, u: .75, ev: 0, agac: 9, fener: 1, isk: 0 },
  { R: 22, h: 6.5, en: .62, t: 23, u: .2, ev: 2, agac: 15, fener: 0, isk: 1 },
  { R: 13, h: 5, en: .85, t: 31, u: .35, ev: 0, agac: 7, fener: 0, isk: 0 },
  { R: 34, h: 15, en: .66, t: 47, u: .6, ev: 2, agac: 32, fener: 0, isk: 0 },
  { R: 16, h: 7, en: .78, t: 59, u: .5, ev: 1, agac: 8, fener: 0, isk: 1 },
];
// Where they lie: along the way, beside it, shape, turn. Uneven on purpose, with wide water between them
const YER = [[-455, -245, 0, .4], [-330, -420, 3, 2], [-215, -262, 5, 1.1], [-70, -385, 4, 3.6], [75, -238, 3, .2], [190, -345, 2, 5], [330, -232, 1, 2.6], [420, -430, 0, 3.9],
  [-400, 330, 2, 2.2], [-235, 226, 3, 4.4], [-110, 400, 0, 1.7], [60, 262, 1, .9], [215, 410, 5, 2.9], [345, 250, 4, 5.4], [470, 390, 3, 1.3]];
export const BOY = 1040;

function kur({ R, h: H0, en, t: T, u: ucurum, ev, agac, fener, isk }) {
  const kiyiR = (a) => { const c = Math.cos(a), s = Math.sin(a), e = 1 / Math.hypot(c, s / en); return R * e * (.80 + .42 * (gn(c * 1.5 + T, s * 1.5 + T) - .28) + .13 * (gn(c * 4 + T, s * 4) - .5)); };
  const dik = (a) => ss(1 - ucurum - .13, 1 - ucurum + .13, gn(Math.cos(a) * 1.15 + T * 2, Math.sin(a) * 1.15 + T) * 1.25 - .12);
  const pad = [];
  // beach and cliff only shape the coast; further in both climb to the same rolling meadow
  const ham = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), d = kiyiR(a) - r, k = dik(a + (gn(x * .16 + T, z * .16) - .5) * .55); if (d < 0) return [Math.max(-38, d * (.35 + 1.3 * k) - Math.max(0, -d - 3) ** 2 * .07), d, k];
    const tepe = .5 + .85 * gn(x * .07 + T, z * .07) + (gn(x * .2, z * .2 + T) - .5) * .25, ic = .85 * ss(0, 3.4, d) + H0 * tepe * ss(.09, .66, d / (d + r)) * ss(1.5, 4, d), ucu = H0 * (.34 + .3 * gn(x * .1 + 5, z * .1 + T)) * k * ss(-.1, 1.5, d) + (gn(x * .5, z * .5) - .5) * .5 * k, f = ss(-1.6, 1.6, ucu - ic); return [kar(ic, ucu, f) + 1.6 * f * (1 - f) * ss(.3, 2, d), d, k]; };
  const Y = (x, z) => { let y = ham(x, z)[0]; for (const q of pad) { const l = Math.hypot(x - q[0], z - q[1]); if (l < q[2] + 2.6) y = kar(y, q[3], ss(q[2] + 2.6, q[2], l)); } return y; };
  // level places for buildings: the flattest free ground well inside the coast
  const dolu = [], bos = (x, z, r) => dolu.every((q) => Math.hypot(q[0] - x, q[1] - z) > q[2] + r), arsa = (r, ic, tepeMi, n0) => { let en2 = 1e9, sec = null; for (let i = 0; i < 260; i++) { const a = rnd(i * 3 + T + n0 * 71) * 6.283, k = Math.sqrt(rnd(i * 7 + T + n0 * 13)) * R, x = Math.cos(a) * k, z = Math.sin(a) * k, [y, d] = ham(x, z); if (d < r + ic || !bos(x, z, r + .5)) continue; let lo = 99, hi = -99; for (let j = 0; j < 10; j++) { const v = ham(x + Math.cos(j * .628) * r, z + Math.sin(j * .628) * r)[0]; lo = Math.min(lo, v); hi = Math.max(hi, v); } const yakin = ev > 1 && dolu.length ? Math.hypot(x - dolu[0][0], z - dolu[0][1]) * .06 : 0, c = hi - lo + yakin - (tepeMi ? y * .45 : 0); if (c < en2) { en2 = c; sec = [x, z, r, kar(lo, hi, .45)]; } } if (sec) { pad.push(sec); dolu.push(sec); } return sec; };
  const L = { ev: [], agac: [], cicek: [], cam: [], kaya: [], kule: [], isk: [] };
  if (fener) { const q = arsa(2.1, 1.2, 1, 9); if (q) L.kule.push([q[0], q[3] - .1, q[1], 1, 0]); }
  for (let i = 0; i < ev; i++) { const boy = 3.5 + rnd(i + T) * .6, q = arsa(boy * .56, 3.4, 0, i); if (q) L.ev.push([q[0], q[3] - .06, q[1], boy, Math.atan2(q[0], q[1]) + (rnd(i + T * 3) - .5) * .9]); }
  if (isk) { let a0 = 0, e = 9; for (let a = 0; a < 6.28; a += .1) { const v = dik(a) + dik(a + .15) + dik(a - .15) + (L.ev[0] ? Math.hypot(Math.cos(a) * kiyiR(a) - L.ev[0][0], Math.sin(a) * kiyiR(a) - L.ev[0][2]) * .01 : 0); if (v < e) { e = v; a0 = a; } } const r = kiyiR(a0) - 1.6; L.isk.push([Math.cos(a0) * r, 0, Math.sin(a0) * r, 1, Math.PI / 2 - a0]); dolu.push([Math.cos(a0) * r, Math.sin(a0) * r, 2.4]); }
  // woods in groves: a tree stands where its trunk has firm, not too steep ground
  const koru = Array.from({ length: Math.ceil(agac / 6) }, (_, i) => { const a = rnd(i * 5 + T) * 6.283, k = R * (.15 + .5 * rnd(i * 9 + T)); return [Math.cos(a) * k, Math.sin(a) * k * en, ['cam', 'agac', 'cicek', 'agac'][(i + T) % 4]]; });
  for (let i = 0, n = 0; i < agac * 14 && n < agac; i++) { const g = koru[i % koru.length], a = rnd(i * 11 + T) * 6.283, k = Math.pow(rnd(i * 13 + T), .7) * R * .34, x = g[0] + Math.cos(a) * k, z = g[1] + Math.sin(a) * k, tur = rnd(i + T) < .8 ? g[2] : 'cam', boy = (tur === 'cicek' ? 3.6 : 4.4) * (.8 + rnd(i * 17) * .55), tac = boy * (tur === 'cam' ? .16 : .26), [, d] = ham(x, z); if (d < tac + 1.7 || !bos(x, z, tac)) continue; let lo = 99, hi = -99; for (let j = 0; j < 8; j++) { const v = Y(x + Math.cos(j * .785) * .75, z + Math.sin(j * .785) * .75); lo = Math.min(lo, v); hi = Math.max(hi, v); } if (hi - lo > .95) continue; L[tur].push([x, lo - .05, z, boy, rnd(i) * 6.28]); dolu.push([x, z, tac * .8]); n++; }
  // boulders where the cliffs meet the sea, and now and then a stack standing just off them
  for (let i = 0; i < 26; i++) { const a = i * .2417 + rnd(i + T) * .2; if (dik(a) < .55 || rnd(i * 3 + T) < .35) continue; const uz = i % 7 === 0, boy = uz ? 5 + rnd(i) * 4 : 1.6 + rnd(i * 5) * 2.2, r = kiyiR(a) + (uz ? 4.5 : .4); L.kaya.push([Math.cos(a) * r, -boy * .3, Math.sin(a) * r, boy, rnd(i * 7) * 6.28]); }
  /* ground: rings around the middle, close together where the beach and the cliffs are */
  const HA = [0, .1, .2, .3, .39, .47, .54, .60, .655, .705, .75, .79, .825, .855, .88, .902, .922, .94, .956, .97, .983, .995, 1.006, 1.02, 1.045, 1.09, 1.18, 1.34, 1.6, 2, 2.5], S = Math.round(R * 3.6), P = [], K = [], I = [];
  for (let j = 0; j < HA.length; j++) for (let i = 0; i < S; i++) { const a = i / S * 6.2832, r = kiyiR(a) * HA[j], x = Math.cos(a) * r, z = Math.sin(a) * r, [, d, k] = ham(x, z), y = Y(x, z); let ao = 1; for (const q of dolu) { const l = Math.hypot(x - q[0], z - q[1]); if (l < q[2] + 1) ao = Math.min(ao, kar(.62, 1, ss(q[2] * .3, q[2] + 1, l))); } P.push(x, y, z); K.push((1 - k) * ss(5.2, 2.8, d + (gn(x * .5, z * .5) - .5) * 2.4), ss(.35, .7, k) * ss(2.4, 1.2, d), ao, ss(.5, .05, y) * .8); if (j) { const n = (j - 1) * S + i, m = (j - 1) * S + (i + 1) % S; I.push(n, m, n + S, m, m + S, n + S); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('kat', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
  /* shallows and surf around it */
  const p = [], q = [], t = [], W = [-1.2, 0, 1.2, 3, 6, 11]; W.forEach((o, j) => { for (let i = 0; i <= S; i++) { const a = i / S * 6.2832, r = kiyiR(a) + o; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); q.push(o, dik(a)); if (j && i) { const n = (j - 1) * (S + 1) + i; t.push(n - 1, n, n + S, n, n + S + 1, n + S); } } });
  const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); s.setAttribute('uv', new THREE.Float32BufferAttribute(q, 2)); s.setIndex(t);
  return { g, s, L, R };
}
export function adalar(mats, scene) {
  const S = SEKIL.map(kur), setler = {}, yer = {}, liste = [], isikP = [];
  const sig = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40, uniforms: { uT: clock, detay, isik: SAAT.isik, gece: SAAT.gece }, vertexShader: 'varying vec2 q;varying vec3 p;varying float uz;void main(){q=uv;p=position;vec4 m=modelViewMatrix*vec4(position,1.);uz=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float uT,gece;uniform vec3 isik;uniform sampler2D detay;varying vec2 q;varying vec3 p;varying float uz;void main(){float n=texture2D(detay,p.xz*.045+vec2(uT*.006,0.)).r,m=texture2D(detay,p.xz*.13-vec2(0.,uT*.012)).g;float gen=mix(10.,3.5,q.y),s=smoothstep(gen,0.,q.x+(n-.5)*4.);
    float dal=q.x-(.5+.55*sin(uT*.7+n*5.)),kop=smoothstep(.75,.1,abs(dal+(m-.5)*1.1))+.55*smoothstep(.5,.05,abs(q.x-3.1-.8*sin(uT*.45+n*7.)+(m-.5)*1.6))*smoothstep(.45,.62,m);kop=clamp(kop,0.,1.)*step(-1.1,q.x);
    vec3 c=mix(vec3(.05,.46,.52),vec3(.30,.78,.72),s*s);c=mix(c,vec3(1.02,1.06,1.03),kop);c*=isik;c=mix(c,mix(vec3(.02,.16,.24),vec3(.16,.62,.72),kop),gece*.8);float a=max(s*.62,kop*.85)*smoothstep(11.,8.,q.x);gl_FragColor=vec4(c,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  /* a lighthouse and a jetty, built once */
  const kf = new Batch(); kf.cyl(1.9, 2.1, .5, '#a8937a', 0, .2, 0, { seg: 16 }); [['#f6eede', 1.45, 1.3], ['#d9503f', 1.3, 1.16], ['#f6eede', 1.16, 1.02], ['#d9503f', 1.02, .9]].forEach(([c, r1, r0], i) => kf.cyl(r0, r1, 1.75, c, 0, 1.3 + i * 1.75, 0, { seg: 18 })); kf.cyl(1.3, 1.1, .22, '#5a3d28', 0, 7.55, 0, { seg: 18 }); kf.cyl(.62, .62, 1.05, '#ffdc8a', 0, 8.2, 0, { seg: 12, glow: 1.3 }); for (let i = 0; i < 6; i++) kf.cyl(.05, .05, 1.1, '#5a3d28', Math.cos(i * 1.047) * .85, 8.2, Math.sin(i * 1.047) * .85, { seg: 5 }); kf.cone(1.12, 1, '#b5402f', 0, 9.25, 0, { seg: 18 }); kf.box(.7, 1.25, .16, '#6d4a30', 0, 1.05, 1.42); for (const y of [3.2, 5]) kf.box(.34, .5, .1, '#3d4a58', 0, y, 1.18);
  const isf = new Batch(); for (let i = 0; i < 11; i++) isf.box(1.5, .1, .5, i % 3 ? '#a87a4c' : '#96693f', 0, .72, i * .58 + .2); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) isf.cyl(.09, .11, 2.6, '#6d4a30', s * .72, .1, i * 1.9 + .3, { seg: 7 });
  const parca = { kule: kf.build(mats).solid.geometry, isk: isf.build(mats).solid.geometry };
  YER.forEach(([u, w, v, don], i) => { const { g, s, L, R } = S[v], m = new THREE.Mesh(g, adaZemin), k = new THREE.Mesh(s, sig), c = Math.cos(don), sn = Math.sin(don), e = { u, w, R, m, k, ek: [], isik: [] }; m.rotation.y = k.rotation.y = don; m.receiveShadow = m.castShadow = false; k.position.y = .08; k.layers.set(1); k.renderOrder = 2; scene.add(m, k);
    for (const t in L) for (const [x, y, z, b, a] of L[t]) { const X = x * c + z * sn, Z = -x * sn + z * c; (yer[t] ??= []).push([X, y, Z, b, a + don]); e.ek.push([t, yer[t].length - 1, X, y, Z]); if (t === 'ev') e.isik.push([X + Math.sin(a + don) * b * .42, y + b * .32, Z + Math.cos(a + don) * b * .42, 5]); if (t === 'kule') e.isik.push([X, y + 8.2, Z, 13]); } liste.push(e); });
  const o = new THREE.Object3D(); for (const t in yer) { if (parca[t]) { const m = setler[t] = new THREE.InstancedMesh(parca[t], mats.solid, yer[t].length); yer[t].forEach(([x, y, z, b, a], i) => { o.position.set(x, y, z); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); } else setler[t] = sabitKur(t, yer[t], t === 'ev' ? 0 : 1); }
  for (const t in setler) { const q = setler[t]; q.castShadow = q.receiveShadow = false; q.frustumCulled = false; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (t !== 'kaya') q.layers.set(1); scene.add(q); }
  // lit windows and lighthouse lamps
  const N = liste.reduce((n, e) => n + e.isik.length, 0), ig = new THREE.BufferGeometry(), IP = new Float32Array(N * 3).fill(-99), IB = [], IK = []; for (const e of liste) for (const q of e.isik) { IB.push(q[3]); IK.push(1, .72, .35); } ig.setAttribute('position', new THREE.BufferAttribute(IP, 3)); ig.setAttribute('boy', new THREE.Float32BufferAttribute(IB, 1)); ig.setAttribute('color', new THREE.Float32BufferAttribute(IK, 3)); const hale = new THREE.Points(ig, mats.halo); hale.layers.set(1); hale.frustumCulled = false; scene.add(hale);
  return { liste, setler, isiklar(e, x, y, z, n) { for (const q of e.isik) { IP[n * 3] = x + q[0]; IP[n * 3 + 1] = y + q[1]; IP[n * 3 + 2] = z + q[2]; n++; } ig.attributes.position.needsUpdate = true; return n; } };
}
