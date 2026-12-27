// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// One material for the whole world, and a batch that melts thousands of pieces into three meshes.
// Colour alpha carries the surface: 0..1 = roughness, below 0 = glows (-strength), below -10 = glows and blinks.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { U as SAAT } from './daylight.js';
import { KOSE } from './corner-shadows.js';
export const clock = { value: 0 };
/* Lamp light at night is worked out once per point and stored with the model (attribute isi), so it costs nothing while drawing */
export const ISI = { bas: 'attribute vec3 isi; varying vec3 vIsi;', son: '#include <project_vertex>\nvIsi = isi;', ps: 'uniform float fener; varying vec3 vIsi;', ekle: '#include <opaque_fragment>', kod: 'outgoingLight += diffuseColor.rgb * vIsi * 4. * fener;\n#include <opaque_fragment>' };
export const isili = (s) => { s.uniforms.fener = SAAT.fener; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ISI.bas).replace('#include <project_vertex>', ISI.son); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + ISI.ps).replace(ISI.ekle, ISI.kod); return s; };
// Painted surface detail shared by everything built in code. R soft blotches, G brush grain, B wood grain. Grey until the picture arrives.
const gri = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); gri.needsUpdate = true;
export const detay = { value: gri };
const BOYA = `uniform sampler2D detay; varying vec3 vYer; varying vec3 vYon;
vec3 boya() { vec3 a = abs(vYon); vec2 q = a.y > .6 ? vYer.xz : a.x > a.z ? vYer.zy : vYer.xy; return vec3(texture2D(detay, q * .09).r, texture2D(detay, q * .55).g, texture2D(detay, q * .4).b) - .5; }`;
// Small machines move in the vertex shader: b.move('spin' | 'swing' | 'bob' | 'slide', speed, amount, () => { ... })
export const MOVE = `attribute vec3 piv; attribute vec3 eks; attribute vec3 par;
float faz() { return fract(dot(piv, vec3(.37, .71, .53))) * 6.283; }
vec3 don(vec3 v, float a) { return v * cos(a) + cross(eks, v) * sin(a) + eks * dot(eks, v) * (1. - cos(a)); }
vec3 oynat(vec3 v, float n) { float f = faz(), t = uT * par.y; if (par.x < .5) return don(v, t + f); if (par.x < 1.5) return don(v, sin(t + f) * par.z); if (n > .5) return v; if (par.x < 2.5) return v + eks * sin(t + f) * par.z; return v + eks * (smoothstep(.08, .92, abs(fract(t * .16 + f) * 2. - 1.)) - .5) * par.z; }`;
export const rnd = (i) => ((Math.sin(i * 91.7 + 3.1) * 43758.5453) % 1 + 1) % 1;

export function clay(extra = {}, crew = null, move = false, kose = null) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...extra });
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = clock; s.uniforms.detay = detay; s.uniforms.fener = SAAT.fener; if (kose) { s.uniforms.kose = { value: kose }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KOSE.bas).replace('#include <color_fragment>', '#include <color_fragment>\n' + KOSE.renk).replace('#include <aomap_fragment>', KOSE.isik); } if (crew) s.uniforms.bones = crew; else isili(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vSeed; ${crew ? '' : 'varying vec3 vYer; varying vec3 vYon;'}\n${crew ? CREW_HEAD : ''}${move ? 'uniform float uT;' + MOVE : ''}`)
      .replace('#include <begin_vertex>', crew ? CREW_POS + '\nvSeed = vec3(row);' : '#include <begin_vertex>\nvSeed = position; vYer = position; vYon = normal;' + (move ? 'transformed = piv + oynat(position - piv, 0.);' : ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (crew ? 'objectNormal = mat3(crewM()) * objectNormal;' : move ? 'objectNormal = oynat(objectNormal, 1.);' : ''))
      .replace('#include <color_vertex>', '#include <color_vertex>\n' + (crew ? 'if (dye > .25) vColor.rgb = mix(vColor.rgb, dye > 1.5 ? vec3(1., .62, .12) : tint * vColor.a, min(dye, 1.)); vColor.a = rough;' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec3 vSeed;' + (crew ? 'uniform float fener;' : BOYA))
      .replace('#include <color_fragment>', 'float surf = vColor.a; diffuseColor.rgb *= vColor.rgb;' + (crew ? '' : 'vec3 bz = boya(); if (surf >= 0.) diffuseColor.rgb *= 1. + bz.r * .34 + bz.g * .2 * smoothstep(.3, .8, surf);'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = surf < 0. ? .6 : clamp(surf' + (crew ? '' : ' + bz.g * .25') + ', .05, 1.);')
      .replace('#include <emissivemap_fragment>', 'if (surf < 0.) { float k = -surf; if (k > 10.) { k -= 10.; vec3 q = floor(vSeed * 9.); k *= step(.35, fract(sin(dot(q, vec3(12.9, 78.2, 37.7))) * 43758.5 + uT * (.4 + fract(q.x * .37 + q.y * .61)))); } totalEmissiveRadiance += diffuseColor.rgb * k * (.8 + .75 * fener); }');
  };
  m.customProgramCacheKey = () => 'clay' + (crew ? 1 : 0) + (move ? 'm' : '') + (kose ? 'k' : '') + JSON.stringify(extra); return m;
}
export function moveDepth() { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = (s) => { s.uniforms.uT = clock; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;' + MOVE).replace('#include <begin_vertex>', 'vec3 transformed = piv + oynat(position - piv, 0.);'); }; m.customProgramCacheKey = () => 'movedepth'; return m; }
const CREW_HEAD = `uniform highp sampler2D bones; attribute vec3 bone; attribute float row; attribute float dye; attribute float rough; attribute vec3 tint; attribute float chief;
mat4 crewB(float b) { ivec2 p = ivec2(int(b + .5) * 3, int(row + .5)); vec4 x = texelFetch(bones, p, 0), y = texelFetch(bones, p + ivec2(1, 0), 0), z = texelFetch(bones, p + ivec2(2, 0), 0); return transpose(mat4(x, y, z, vec4(0., 0., 0., 1.))); }
mat4 crewM() { return crewB(bone.x) * (1. - bone.z) + crewB(bone.y) * bone.z; }`;
const CREW_POS = 'vec3 transformed = (crewM() * vec4(position, 1.)).xyz; if (dye > 1.5 && chief < .5) transformed = vec3(0., -99., 0.);';
export function kumas(map, crew) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: .86, color: new THREE.Color(1.16, 1.16, 1.16) });
  m.onBeforeCompile = (s) => { s.uniforms.bones = crew; s.uniforms.fener = SAAT.fener;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint; varying float vDye;\n' + CREW_HEAD).replace('#include <begin_vertex>', CREW_POS + '\nvTint = tint; vDye = dye;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = mat3(crewM()) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float fener; varying vec3 vTint; varying float vDye;').replace('#include <opaque_fragment>', '{ vec3 y = inverseTransformDirection(normal, viewMatrix); outgoingLight += diffuseColor.rgb * fener * (vec3(1., .66, .36) * (.30 + .55 * max(0., y.y * .6 + y.z * .5)) + vec3(.25, .38, .6) * .35 * max(0., -y.z)); }\n#include <opaque_fragment>').replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 c = diffuseColor.rgb; float k = smoothstep(.4, .8, vDye) * vTint.x, q = cos(k), s = sin(k); vec3 u = vec3(.57735); diffuseColor.rgb = max(vec3(0.), c * q + cross(u, c) * s + u * dot(u, c) * (1. - q)) * mix(1., vTint.y, step(.5, vDye)); }'); };
  m.customProgramCacheKey = () => 'kumas'; return m;
}
export function crewDepth(crew) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = (s) => { s.uniforms.bones = crew; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + CREW_HEAD).replace('#include <begin_vertex>', CREW_POS); }; m.customProgramCacheKey = () => 'crewdepth'; return m; }

const geos = new Map(), keep = (k, f) => { let g = geos.get(k); if (!g) { g = f(); if (g.index) g = g; g.computeBoundingBox(); geos.set(k, g); } return g; };
export const G = {
  box: (w, h, d, r = .03, s = 2) => keep(`b${w},${h},${d},${r},${s}`, () => r > 0 ? new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d)),
  cyl: (a, b, h, s = 18) => keep(`c${a},${b},${h},${s}`, () => new THREE.CylinderGeometry(a, b, h, s)),
  ball: (r, s = 14) => keep(`s${r},${s}`, () => new THREE.SphereGeometry(r, s, Math.ceil(s * .7))),
  cone: (r, h, s = 18) => keep(`k${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s)),
  ring: (r, t, s = 24, arc = Math.PI * 2) => keep(`t${r},${t},${s},${arc}`, () => new THREE.TorusGeometry(r, t, 8, s, arc)),
  lathe: (pts, s = 24) => keep('l' + pts.join('|') + s, () => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), s)),
  shape: (pts, depth = .1, bevel = 0) => keep('p' + pts.join('|') + depth + bevel, () => { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }); }),
  tube: (pts, r, seg = 24, s = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, s),
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Matrix3();

// Usage: b.at(x, y, z, turn, () => { b.box(...); b.screen(...); });  Everything inside is placed relative to that spot.
export class Batch {
  constructor() { this.M = [new THREE.Matrix4()]; this.solid = bag(); this.glass = bag(); this.mov = { ...bag(), V: [], E: [], R: [] }; this.oyna = null; this.scr = { P: [], N: [], U: [], R: [], A: [], T: [] }; this.lights = []; this.ekranIsi = []; }
  get m() { return this.M[this.M.length - 1]; }
  at(x, y, z, turn, fn, scale = 1) { this.M.push(this.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(scale, scale, scale)))); const r = fn(this); this.M.pop(); return r; }
  // Everything drawn inside turns or slides around this spot. axis is in local space: 'x' | 'y' | 'z'
  move(kind, speed, amount, fn, axis = kind === 'bob' ? 'y' : 'z') { const e = this.m.elements, k = { x: 0, y: 4, z: 8 }[axis], l = Math.hypot(e[k], e[k + 1], e[k + 2]), eski = this.oyna; this.oyna = { p: [e[12], e[13], e[14]], e: [e[k] / l, e[k + 1] / l, e[k + 2] / l], r: [{ spin: 0, swing: 1, bob: 2, slide: 3 }[kind], speed, amount] }; fn(this); this.oyna = eski; return this; }
  // o: { rough, glow, blink, rx, ry, rz, sx, sy, sz, glass (opacity), shade: false }
  put(geo, color, x = 0, y = 0, z = 0, o = {}) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), _s.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)).premultiply(this.m); _n.getNormalMatrix(_m); _c.set(color);
    const B = o.glass ? this.glass : this.oyna ? this.mov : this.solid, a = o.glass ? o.glass : o.blink ? -10 - o.blink : o.glow ? -o.glow : o.rough ?? .82, P = geo.attributes.position, N = geo.attributes.normal, base = B.P.length / 3, h = geo.boundingBox ?? (geo.computeBoundingBox(), geo.boundingBox), hh = Math.max(.001, h.max.y - h.min.y);
    for (let i = 0; i < P.count; i++) { const f = o.glow || o.blink || o.glass || o.shade === false ? 1 : .8 + .2 * (P.getY(i) - h.min.y) / hh; _v.fromBufferAttribute(P, i).applyMatrix4(_m); B.P.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); B.N.push(_v.x, _v.y, _v.z); B.K.push(_c.r * f, _c.g * f, _c.b * f, a); if (B === this.mov) { B.V.push(...this.oyna.p); B.E.push(...this.oyna.e); B.R.push(...this.oyna.r); } }
    // small pieces go into later index ranges, so a city seen from afar can leave them out
    const e = this.m.elements, bo = Math.hypot((h.max.x - h.min.x) * (o.sx ?? 1), (h.max.y - h.min.y) * (o.sy ?? 1), (h.max.z - h.min.z) * (o.sz ?? 1)) * Math.hypot(e[0], e[1], e[2]), T = B !== this.solid || bo > .6 ? B.T : bo > .13 ? B.T1 : B.T2;
    if (geo.index) for (let i = 0; i < geo.index.count; i++) T.push(base + geo.index.getX(i)); else for (let i = 0; i < P.count; i++) T.push(base + i);
    return this;
  }
  box(w, h, d, color, x, y, z, o = {}) { return this.put(G.box(w, h, d, o.r ?? .03, o.seg ?? 2), color, x, y, z, o); }     // centred
  slab(w, h, d, color, x, y, z, o = {}) { return this.box(w, h, d, color, x, y + h / 2, z, o); }                              // sits on y
  cyl(a, b, h, color, x, y, z, o = {}) { return this.put(G.cyl(a, b, h, o.seg ?? 18), color, x, y, z, o); }
  ball(r, color, x, y, z, o = {}) { return this.put(G.ball(r, o.seg ?? 14), color, x, y, z, o); }
  cone(r, h, color, x, y, z, o = {}) { return this.put(G.cone(r, h, o.seg ?? 18), color, x, y, z, o); }
  ring(r, t, color, x, y, z, o = {}) { return this.put(G.ring(r, t, o.seg ?? 24, o.arc), color, x, y, z, o); }
  tube(pts, r, color, o = {}) { return this.put(G.tube(pts, r, o.seg ?? 24, o.sides ?? 7), color, 0, 0, 0, o); }
  light(x, y, z, size = 1, color = '#ffc56b') { _v.set(x, y, z).applyMatrix4(this.m); this.lights.push([_v.x, _v.y, _v.z, size, color]); return this; }  // soft halo, no real light
  // A lit display, centred at x,y,z and facing +z before turning. Returns a handle for setScreen().
  screen(cell, w, h, x = 0, y = 0, z = 0, o = {}) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), _s.set(1, 1, 1)).premultiply(this.m); _n.getNormalMatrix(_m); const S = this.scr, b = S.P.length / 3;
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { _v.set((i - .5) * w, (j - .5) * h, 0).applyMatrix4(_m); S.P.push(_v.x, _v.y, _v.z); _v.set(0, 0, 1).applyMatrix3(_n).normalize(); S.N.push(_v.x, _v.y, _v.z); S.U.push(i, j); S.R.push(...cell.rect); S.A.push(cell.mode ?? 0, cell.speed ?? 0, cell.n ?? 1, rnd(b)); } S.T.push(b, b + 1, b + 2, b, b + 2, b + 3); { _v.set(0, 0, .12).applyMatrix4(_m); const nx = S.N[b * 3], ny = S.N[b * 3 + 1], nz = S.N[b * 3 + 2]; this.ekranIsi.push([_v.x, _v.y, _v.z, Math.min(2.2, .35 + w * h * .9) * (o.isik ?? 1), '#9fc4ff', [nx, ny, nz]]); } return b;
  }
  build(mats) {
    const g = new THREE.Group(), geo = (B) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(B.P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(B.N, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(B.K, 4)); q.setIndex(B.T.concat(B.T1, B.T2)); return q; };
    const solid = new THREE.Mesh(geo(this.solid), mats.solid); solid.castShadow = solid.receiveShadow = true; g.add(solid); const n0 = this.solid.T.length, n1 = n0 + this.solid.T1.length, n2 = n1 + this.solid.T2.length; g.kat = (k) => { solid.geometry.setDrawRange(0, [n2, n1, n0][k]); solid.castShadow = k < 2; };
    if (this.mov.T.length) { const B = this.mov, q = geo(B); for (const [k, v] of [['piv', B.V], ['eks', B.E], ['par', B.R]]) q.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(q, mats.move); m.customDepthMaterial = mats.moveDepth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.move = m; g.add(m); }
    if (this.glass.T.length) { const m = new THREE.Mesh(geo(this.glass), mats.glass); m.renderOrder = 2; g.add(m); }
    if (this.scr.T.length) { const S = this.scr, q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(S.P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(S.N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(S.U, 2)); q.setAttribute('rect', new THREE.Float32BufferAttribute(S.R, 4)); q.setAttribute('anim', new THREE.Float32BufferAttribute(S.A, 4)); q.setIndex(S.T); g.screens = new THREE.Mesh(q, mats.screen); g.add(g.screens); }
    g.solid = solid; g.lights = this.lights; g.ekranIsi = this.ekranIsi; g.triangles = (n2 + this.mov.T.length + this.glass.T.length) / 3; return g;
  }
}
const bag = () => ({ P: [], N: [], K: [], T: [], T1: [], T2: [] });
export function setScreen(mesh, b, cell) { const r = mesh.geometry.attributes.rect, a = mesh.geometry.attributes.anim; for (let i = 0; i < 4; i++) { r.setXYZW(b + i, ...cell.rect); a.setXYZW(b + i, cell.mode ?? 0, cell.speed ?? 0, cell.n ?? 1, a.getW(b + i)); } r.needsUpdate = a.needsUpdate = true; }

export function materials(atlas) {
  const screen = new THREE.ShaderMaterial({ uniforms: { map: { value: atlas }, uT: clock, gece: SAAT.gece }, toneMapped: true, vertexShader: 'attribute vec4 rect,anim;varying vec2 q;varying vec4 r,a;void main(){q=uv;r=rect;a=anim;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // anim.x: 0 still, 1 scrolls (art must tile top to bottom), 2 playhead sweeps, 3 film strip of anim.z frames side by side, 4 grows in from the left
    fragmentShader: `uniform sampler2D map;uniform float uT,gece;varying vec2 q;varying vec4 r,a;
    void main(){vec2 p=q;float t=uT*a.y+a.w*7.;vec3 add=vec3(0.);float dimm=1.;if(a.x>.5&&a.x<1.5)p.y=fract(p.y-t);else if(a.x>1.5&&a.x<2.5){float h=fract(t);add=vec3(1.,.35,.2)*smoothstep(.008,.002,abs(p.x-h));}else if(a.x>2.5&&a.x<3.5)p.x=(p.x*.996+.002+floor(mod(t,a.z)))/a.z;else if(a.x>3.5)dimm=mix(.35,1.,step(p.x,fract(t)*1.25));
    vec2 uv2=mix(r.xy,r.zw,p);vec2 dx=dFdx(q)*(r.zw-r.xy),dy=dFdy(q)*(r.zw-r.xy);vec3 c=textureGrad(map,uv2,dx,dy).rgb*dimm*1.15+add;float par=dot(c,vec3(.3,.6,.1));c*=1.-gece*(.18+.42*smoothstep(.25,.9,par));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  const glass = new THREE.MeshPhysicalMaterial({ vertexColors: true, transparent: true, roughness: .08, metalness: 0, depthWrite: false, side: THREE.DoubleSide }); 
  return { solid: clay(), move: clay({}, null, true), moveDepth: moveDepth(), glass, screen };
}

// Bakes lamps [x, y, z, size, colour] into a mesh's points. Lamps sit in a coarse grid so only near ones are asked
const HUC = 2.6, anah = (x, y, z) => (x + 64) * 16384 + (y + 64) * 128 + z + 64;
export function lambalar(liste) { const I = new Map(); for (const [x, y, z, boy, renk, yon] of liste) { const c = new THREE.Color(renk), R = Math.min(5.2, 2.1 + boy * .75), l = { x, y, z, R, r: c.r * boy, g: c.g * boy, b: c.b * boy, yon }, a = [x, y, z].map((v) => Math.floor((v - R) / HUC)), e = [x, y, z].map((v) => Math.floor((v + R) / HUC)); for (let i = a[0]; i <= e[0]; i++) for (let j = a[1]; j <= e[1]; j++) for (let k = a[2]; k <= e[2]; k++) { const n = anah(i, j, k), L = I.get(n); if (L) L.push(l); else I.set(n, [l]); } } return I; }
export function isiHesap(I, x, y, z, nx, ny, nz, o, at) { const L = I.get(anah(Math.floor(x / HUC), Math.floor(y / HUC), Math.floor(z / HUC))); let r = 0, g = 0, b = 0; if (L) for (const l of L) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz, R2 = l.R * l.R; if (d2 >= R2) continue; const d = Math.sqrt(d2) + .001, w = 1 - d2 / R2; let nl = nx || ny || nz ? (nx * dx + ny * dy + nz * dz) / d : .8; nl = d < .3 ? 1 : Math.max(0, nl * .8 + .2); if (l.yon) nl *= Math.max(0, -(l.yon[0] * dx + l.yon[1] * dy + l.yon[2] * dz) / d * .85 + .15); const k = nl * w * w / (d2 * .75 + .42); r += l.r * k; g += l.g * k; b += l.b * k; } const e = 62; o[at] = Math.min(255, r * e); o[at + 1] = Math.min(255, g * e); o[at + 2] = Math.min(255, b * e); }
export function isit(geo, I) { const P = geo.attributes.position.array, Q = geo.attributes.normal, n = geo.attributes.position.count, o = new Uint8Array(n * 3); const f = Q.normalized ? 1 / 32767 : 1, A = Q.array; for (let i = 0; i < n; i++) isiHesap(I, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], A[i * 3] * f, A[i * 3 + 1] * f, A[i * 3 + 2] * f, o, i * 3); geo.setAttribute('isi', new THREE.BufferAttribute(o, 3, true)); }
// Trees, grass and houses are drawn many at once: one lamp value each, on a copy that shares every other buffer
export function isitSet(m, I) { const n = m.count, a = m.instanceMatrix.array, o = new Uint8Array(n * 3), h = Math.min(1.2, .3 + Math.hypot(a[4], a[5], a[6]) * .3); for (let i = 0; i < n; i++) isiHesap(I, a[i * 16 + 12], a[i * 16 + 13] + h, a[i * 16 + 14], 0, 0, 0, o, i * 3); const at = new THREE.InstancedBufferAttribute(o, 3, true), kopya = (g) => { const k = new THREE.BufferGeometry(); for (const q in g.attributes) k.setAttribute(q, g.attributes[q]); k.setAttribute('isi', at); k.setIndex(g.index); k.setDrawRange(g.drawRange.start, g.drawRange.count); k.boundingSphere = g.boundingSphere; return k; }; if (m.katlar) { const s = m.katlar.indexOf(m.geometry); m.katlar = m.katlar.map(kopya); m.geometry = m.katlar[s]; } else m.geometry = kopya(m.geometry); }
// Lights a whole group: what is built, what grows, what moves
export function yakGrup(kok, liste) { const I = lambalar(liste); kok.traverse((m) => { if (!m.isMesh || !m.geometry.attributes.normal || m.material.isShaderMaterial || m.isSkinnedMesh || m.geometry.attributes.isi) return; if (m.isInstancedMesh) isitSet(m, I); else if (m.geometry.attributes.color || m.geometry.attributes.kat) isit(m.geometry, I); }); }
