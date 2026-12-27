// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Now and then one giant does its own little thing: the elephant showers, the whale blows. One at a time, always in front of
// the animal and away from the workshops, and only while you look at the world or a whole city. The panel has a switch.
import * as THREE from 'three';
// sure: seconds. su: [from, to] the time something comes out. hiz, g, yay, omur, boy: speed, gravity, spread, life, size. tur: 0 water, 1 bubbles, 2 mist
const OYUN = {
  fil: { sure: 7.4, su: [2.0, 5.2], hiz: 17, g: 15, yay: .085, omur: 3.2, boy: .3, tur: 0, renk: '#eefcff', n: 1900 },
  balina: { sure: 5.4, su: [1.1, 3.2], hiz: 19, g: 15, yay: .11, omur: 2.8, boy: .42, tur: 0, renk: '#f4fdff', n: 1900 },
  tosbaga: { sure: 6.4, su: [1.3, 4.0], hiz: 1.5, g: -.35, yay: .5, omur: 3.6, boy: .7, tur: 1, renk: '#dff7ff', n: 34 },
  yengec: { sure: 5.6, su: [.9, 4.2], hiz: 1.8, g: -.5, yay: .6, omur: 3.4, boy: .6, tur: 1, renk: '#e8fbff', n: 60 },
  suaygiri: { sure: 4.6, su: [1.2, 2.2], hiz: 6.5, g: -.6, yay: .3, omur: 2, boy: 1.3, tur: 2, renk: '#ffffff', n: 110 },
  ejderha: { sure: 5.8, su: [1.4, 3.4], hiz: 7.5, g: -1.2, yay: .22, omur: 2.4, boy: 1.4, tur: 2, renk: '#ffe9c8', n: 170 } };
const yum = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const YON = { fil: [0, .55, 1], balina: [0, 1, .34], tosbaga: [0, .5, 1], yengec: [0, .8, 1], suaygiri: [0, .12, 1], ejderha: [0, .5, 1] };

// Where it comes out, in the bone's own space: the trunk's tip, the blowhole, the nose
const agizlar = {}; function agiz(c) { const dev = c.proje.dev, ad = dev === 'fil' ? 'hortum3' : 'bas', kemik = c.kemik.find((k) => k.ad === ad); return agizlar[dev] ??= (() => { const g = c.govde.geometry, P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, no = c.kemik.indexOf(kemik) + 1, p = new THREE.Vector3(), q = new THREE.Vector3(); let iyi = -1e9;
  for (let i = 0; i < P.count; i++) { if (I.getX(i) !== no || W.getX(i) < .6) continue; p.fromBufferAttribute(P, i).sub(kemik.tam); const s = dev === 'balina' ? (Math.abs(p.x) < 1.6 && p.z > 8.5 && p.z < 12 ? p.y : -1e9) : dev === 'fil' ? p.length() : p.z - Math.abs(p.x) * .2 - (dev === 'yengec' ? Math.abs(p.y) * .5 : dev === 'suaygiri' ? -p.y * .55 : 0); if (s > iyi) { iyi = s; q.copy(p); } } return { p: q, kemik: ad }; })(); }

export function gosteriKur(scene, halka) {
  const N = 1900, S = new Float32Array(N * 4).map(() => Math.random()), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 4));
  const U = { uN: { value: 0 }, sur: { value: 1 }, O: { value: new THREE.Vector3() }, H: { value: new THREE.Vector3() }, gy: { value: new THREE.Vector4() }, tur: { value: 0 }, renk: { value: new THREE.Color() }, px: { value: 900 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: `attribute vec4 s;uniform float uN,sur,tur,px;uniform vec3 O,H;uniform vec4 gy;varying vec2 c;void main(){float om=gy.z*(.65+.35*s.w),a=uN-s.x*sur;gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;c=vec2(0.);if(a<0.||a>om)return;
    float an=s.y*6.2832,r=sqrt(s.z);vec3 T=normalize(cross(H,vec3(.31,.2,.93))),B=cross(normalize(H),T);float h=length(H);vec3 v=H*(.84+.3*s.w)+(T*cos(an)+B*sin(an))*r*gy.y*h;float k=a/om,sis=step(.74,s.w)*step(tur,.5);
    vec3 p=O;if(tur>1.5)p+=v*(1.-exp(-a*1.9))/1.9;else p+=v*a*mix(1.,.8,sis);p.y-=.5*gy.x*a*a*mix(1.,.72,sis);if(tur>.5&&tur<1.5)p+=vec3(sin(a*2.+an),0.,cos(a*1.7+an))*.35*a;if(p.y<.05)return;
    vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float b=gy.w*(tur<.5?mix(.4+.6*s.y,4.+5.*k,sis):tur<1.5?(.35+.9*s.y)*min(1.,a*2.5):(.6+1.7*k));gl_PointSize=min(190.,b*px/-q.z);c=vec2((tur<.5?mix(.92,.16,sis):tur<1.5?.95:.15)*(1.-smoothstep(.72,1.,k))*smoothstep(0.,.05,a),sis);}`,
    fragmentShader: `uniform vec3 renk;uniform float tur;varying vec2 c;void main(){vec2 u=gl_PointCoord*2.-1.;float d=length(u),a;vec3 r=renk;if(d>1.)discard;if(tur>.5&&tur<1.5){float k=smoothstep(.62,.92,d)*smoothstep(1.,.93,d),p=smoothstep(.24,.08,length(u-vec2(-.38,-.4)));a=k*.75+p+.09;r=mix(renk,vec3(1.,.82,.95),.5+.5*u.x);}else a=c.y>.5||tur>1.5?pow(1.-d,1.4):smoothstep(1.,.35,d);gl_FragColor=vec4(r,a*c.x);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; m.layers.set(1); scene.add(m);
  const o = { acik: true, bekle: 7, an: null, sonuncu: null, px: (h) => { U.px.value = h * 1.9; } }, v = new THREE.Vector3(), q = new THREE.Quaternion();
  const basla = (c) => { const A = OYUN[c.proje.dev]; o.an = { c, A, t: 0, hal: 0 }; o.sonuncu = c; U.uN.value = 0; U.sur.value = A.su[1] - A.su[0]; U.gy.value.set(A.g, A.yay, A.omur, A.boy); U.tur.value = A.tur; U.renk.value.set(A.renk); g.setDrawRange(0, A.n); };
  const bitir = () => { if (o.an) o.an.c.oyun = 0; o.an = null; m.visible = false; o.bekle = 16 + Math.random() * 16; };
  // before the giants move: who, and how far into the act
  o.once = (dt, sehir, level, secili) => { if (!o.acik || level > 1 || secili === 'divan') { if (o.an) bitir(); return; } if (!o.an) { o.bekle -= dt; if (o.bekle > 0) return; const L = level === 1 ? [secili] : sehir.filter((c) => c !== o.sonuncu || sehir.length === 1); if (L.length && L[0]) basla(L[Math.floor(Math.random() * L.length)]); return; }
    const a = o.an, A = a.A; if (level === 1 && a.c !== secili) return bitir(); a.t += dt; a.c.oyun = yum(0, 1.5, a.t) * (1 - yum(A.sure - 1.4, A.sure, a.t)); a.c.oyunT = a.t; if (a.t > A.su[1] + A.omur && a.t > A.sure) bitir(); };
  // after they moved: the water starts at the real tip of the trunk
  o.sonra = (dt) => { const a = o.an; if (!a) return; const { c, A } = a, s = a.t - A.su[0]; m.visible = s > 0; if (s <= 0) return; U.uN.value = s; if (s < A.su[1] - A.su[0] + .1) { const z = agiz(c), k = c.kemik.find((b) => b.ad === z.kemik); U.O.value.copy(z.p).applyMatrix4(k.matrixWorld); v.set(...YON[c.proje.dev]).normalize(); c.beast.getWorldQuaternion(q); v.applyQuaternion(q); if (c.proje.dev === 'fil') { v.applyAxisAngle(o.eks ??= new THREE.Vector3(0, 1, 0), c.parts.bas[0].rotation.y - .45); } U.H.value.copy(v).multiplyScalar(A.hiz); }
    if (A.tur === 0 && (a.hal -= dt) < 0) { const O = U.O.value, H = U.H.value, ta = (H.y + Math.sqrt(H.y * H.y + 2 * A.g * Math.max(.1, O.y))) / A.g; if (s > ta * .8 && s < A.su[1] - A.su[0] + ta) { a.hal = .34; halka(O.x + H.x * ta + (Math.random() - .5) * 3, O.z + H.z * ta + (Math.random() - .5) * 3, 4.2); } } };
  o.simdi = (c) => { bitir(); basla(c); }; o.bitir = bitir; return o; }
