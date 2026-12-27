// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The world below the surface: a sunken road of sand for the giants that walk, deep water beside it, and the way water swallows light.
import * as THREE from 'three';
import { clock, detay } from './kit.js';
import { U as SAAT, YON } from './daylight.js';
import { KUM, GURULTU } from './horizon.js';
// Where each walker's soles meet the sand (a little above them, so they press into it), and half the width and length its steps need.
// The whale swims: it gets deep water around it instead
const AYAK = { tosbaga: [8.72, 24, 31], fil: [8.72, 16, 29], yengec: [4.8, 29, 21], ejderha: [6.75, 23, 32], suaygiri: [7.22, 16, 25] }, DIP = 25, YUZEN = { balina: [21, 58] }, SN = 10;
// What is left of a colour after the light has come up through the water. Every solid thing uses it, so whatever dips below y = 0 looks deep, and nothing glints down there
const renk = new Float32Array(3), ORTAK = `vec3 sualti(vec3 c,vec3 su,float y,float uz){float L=uz*(-y)/max(cameraPosition.y-y,.5);return c*exp(-L*vec3(.046,.018,.015)-(-y)*vec3(.026,.010,.008))+su*(1.-exp(-L*.034));}`;
const C = THREE.ShaderChunk; C.clipping_planes_pars_vertex += '\nvarying float vSu;'; C.project_vertex += '\nvSu=dot(viewMatrix[1].xyz,mvPosition.xyz-viewMatrix[3].xyz);';
C.clipping_planes_pars_fragment += `\nvarying float vSu;\n#ifdef STANDARD\nuniform vec3 suRenk;${ORTAK}\n#endif`; C.opaque_fragment = `#ifdef STANDARD\nif(vSu<0.)outgoingLight=sualti(mix(outgoingLight,min(outgoingLight,diffuseColor.rgb*.62+suRenk*.5),smoothstep(0.,-.8,vSu)),suRenk,vSu,length(vViewPosition));\n#endif\n` + C.opaque_fragment;
// haze belongs to the air: the sea on top already carries it
C.fog_fragment = `#ifdef STANDARD\nvec3 sussuz=gl_FragColor.rgb;\n#endif\n${C.fog_fragment}\n#ifdef STANDARD\nif(vSu<0.)gl_FragColor.rgb=sussuz;\n#endif`;
for (const k of ['standard', 'physical']) THREE.ShaderLib[k].uniforms.suRenk = { value: renk }; // a plain array is shared, not copied, so one write reaches every material
export const suRengi = () => { const [a, b] = SAAT.dn.value; renk[0] = (a.x + b.x) * .55; renk[1] = (a.y + b.y) * .55; renk[2] = (a.z + b.z) * .55; };

export function dipKur(off) {
  const yol = Array.from({ length: SN }, () => new THREE.Vector4(0, 0, 0, 0)), uz = new Float32Array(SN), P = [], T = [], U = [-1500, -900, -520], W = [-1500, -900, -500]; for (let u = -330; u <= 560; u += 10) U.push(u); U.push(760, 1100, 1500); for (let w = -300; w <= 300; w += 4) W.push(w); W.push(500, 900, 1500);
  U.forEach((u, i) => W.forEach((w, j) => { P.push(u, 0, w); if (i && j) { const n = i * W.length + j; T.push(n - W.length - 1, n - 1, n - W.length, n - W.length, n - 1, n); } }));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(T); const s = Math.sin(YON).toFixed(4), c = Math.cos(YON).toFixed(4);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: clock, detay, kum: KUM, yol: { value: yol }, uz: { value: uz }, off, dn: SAAT.dn, isik: SAAT.isik, gece: SAAT.gece }, vertexShader: `uniform vec4 yol[${SN}];uniform float uz[${SN}];uniform vec2 off;varying vec3 w;varying vec2 q;${GURULTU}
    void main(){float u=position.x,v=position.z,h=-${DIP}.;vec2 o=vec2(u*${s}+v*${c},u*${c}-v*${s});q=o+off;float n=n2(q*.055)-.5,n1=n2(q*.021+7.)-.5;
      for(int i=0;i<${SN};i++){vec4 y=yol[i];if(y.y<.5)continue;float e=abs(v-y.x)-n*9.-n1*30.,g=y.z*mix(.55,1.,smoothstep(uz[i]+60.,uz[i],abs(u-y.w)));h=max(h,mix(-${DIP}.,-y.y,smoothstep(g+46.,g-2.,e)));}
      for(int i=0;i<${SN};i++){vec4 y=yol[i];if(y.y>-.5)continue;h=mix(h,-${DIP}.,smoothstep(y.z+9.,y.z-6.,abs(v-y.x)+n1*5.)*smoothstep(uz[i]+34.,uz[i],abs(u-y.w)+n1*20.));}
      // whatever the sand does elsewhere, under a walker it is level ground
      float yer=0.,yh=0.,ys=0.;for(int i=0;i<${SN};i++){vec4 y=yol[i];if(y.y<.5)continue;float k=smoothstep(y.z+24.+n1*16.,y.z+3.,abs(v-y.x))*smoothstep(uz[i]+34.+n1*20.,uz[i]+4.,abs(u-y.w));yer=max(yer,k);yh-=y.y*k*k;ys+=k*k;}
      h+=n*(h>-${DIP - 1}.?.5:3.);if(ys>0.)h=mix(h,yh/ys,yer);w=vec3(o.x,h,o.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader: `uniform float uT,gece;uniform sampler2D detay;uniform vec4 yol[${SN}];uniform vec3 dn[2],isik;varying vec3 w;varying vec2 q;${GURULTU}${ORTAK}
    void main(){vec3 E=cameraPosition;float uz=distance(E,w);vec2 yuz=E.xz+(w.xz-E.xz)*(E.y/(E.y-w.y));vec3 su=mix(dn[0],dn[1],smoothstep(.3,.8,fb((yuz+q-w.xz)*.0385))),c=su;
      if(w.y>-${DIP - 4}.){float a=texture2D(detay,q*.031).r,b=texture2D(detay,q*.11).g,yakin=1.-smoothstep(70.,190.,uz),r=sin(dot(q,vec2(.9,.55))*3.1+a*21.+b*5.)*yakin;vec3 kumR=mix(vec3(.90,.66,.38),vec3(1.22,.98,.62),a*.7+b*.3)*(.97+.025*r);kumR=mix(kumR,vec3(.16,.27,.17),smoothstep(.64,.80,n2(q*.05+40.)*.72+n2(q*.31)*.28)*.5);
        float c1=texture2D(detay,q*.05+vec2(uT*.012,uT*.007)).r,c2=texture2D(detay,q*.0635-vec2(uT*.01,-uT*.009)).r;float yak=smoothstep(-14.5,-10.,w.y);kumR*=1.+(.35+.85*yakin)*yak*pow(1.-smoothstep(0.,.14,abs(c1-c2)),2.2)*(1.-gece*.6);
        for(int i=0;i<${SN};i++){vec4 y=yol[i];if(y.y<.5)continue;vec2 d=w.xz-vec2(y.w*${s}+y.x*${c},y.w*${c}-y.x*${s});float du=dot(d,vec2(${s},${c})),dv=dot(d,vec2(${c},-${s}));kumR*=1.-.62*smoothstep(1.25,.25,length(vec2(du/(y.z*1.25),dv/(y.z*.95))));}
        c=mix(su,sualti(kumR*isik*mix(vec3(.70),vec3(.26,.36,.42),gece),su,w.y,uz),smoothstep(-15.5,-10.1,w.y)*smoothstep(.10,.50,(E.y-w.y)/uz));}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = 5;
  /* the dark each sole leaves on the sand: this is what makes a giant stand on it */
  const iz = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, vertexShader: 'varying vec2 u;varying float k;void main(){u=position.xz;k=instanceMatrix[1].y;vec4 p=instanceMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec2 u;varying float k;void main(){float r=length(u),a=smoothstep(1.,.35,r);gl_FragColor=vec4(.02,.07,.09,a*a*.62*k);}' }), 48); iz.frustumCulled = false; iz.renderOrder = -3; iz.layers.set(1); m.iz = iz;
  const taban = (c) => { const g = c.govde.geometry, P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, K = c.govde.skeleton.bones; return c.parts.ayak.map((l) => { const k = K.indexOf(l), L = []; let lo = 99; for (let i = 0; i < P.count; i++) for (let j = 0; j < 4; j++) if (I.getComponent(i, j) === k && W.getComponent(i, j) > .6) { L.push(i); lo = Math.min(lo, P.getY(i)); } let a = 99, b = -99, d = 99, e = -99; for (const i of L) if (P.getY(i) < lo + 1.4) { a = Math.min(a, P.getX(i)); b = Math.max(b, P.getX(i)); d = Math.min(d, P.getZ(i)); e = Math.max(e, P.getZ(i)); } return { l, p: new THREE.Vector3((a + b) / 2, lo, (d + e) / 2).sub(l.tam), rx: (b - a) / 2 + 2.6, rz: (e - d) / 2 + 2.6 }; }); };
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _c = Math.cos(YON), _s = Math.sin(YON);
  const izle = (sehir) => { let n = 0; for (const c of sehir) { const a = AYAK[c.proje.dev]; if (!a) continue; for (const t of c.taban ??= taban(c)) { if (n >= 48) break; _p.copy(t.p).applyMatrix4(t.l.matrixWorld); const h = Math.max(0, _p.y + a[0]), k = 1 + h * .12; _m.set(t.rx * k * _c, 0, t.rz * k * _s, _p.x, 0, Math.max(0, 1 - h * .28), 0, .14 - a[0], -t.rx * k * _s, 0, t.rz * k * _c, _p.z, 0, 0, 0, 1); iz.setMatrixAt(n++, _m); } } iz.count = n; iz.instanceMatrix.needsUpdate = true; };
  // every walker's sand, in the caravan's own directions: sideways place, depth, half width, place along the way
  m.guncelle = (sehir) => { let n = 0; for (const c of sehir) { const f = c.proje.dev, a = AYAK[f] ?? (YUZEN[f] ? [-1, ...YUZEN[f]] : null); if (!a || n >= SN) continue; const p = c.root.position; uz[n] = a[2]; yol[n++].set(p.x * Math.cos(YON) - p.z * Math.sin(YON), a[0], a[1], p.x * Math.sin(YON) + p.z * Math.cos(YON)); } while (n < SN) yol[n++].set(0, 0, 0, 0); izle(sehir); suRengi(); };
  m.serit = (x, z, r) => yol.some((y) => y.y > 0 && Math.abs(x * Math.cos(YON) - z * Math.sin(YON) - y.x) < y.z + r); return m;
}
