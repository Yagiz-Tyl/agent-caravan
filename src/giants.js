// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// How a giant looks up close: skin that keeps its detail at any distance, wet legs, light through thin ears, and living eyes.
import * as THREE from 'three';
import { clock, detay } from './kit.js';
// kanal: pebbles, leather, pores. sik: repeats per unit. renk/kabar: how much it colours and raises. kapak: eyelid colour
// ac: how far the lids stand open (upper, lower). iris: outer, inner
export const DERI = {
  tosbaga: { kanal: [.25, .35, .4], sik: .34, renk: .28, kabar: .014, puruz: .74, kapak: '#3f7a2a', ac: [.78, .62], iris: ['#c9791c', '#f3bf4a'], bebek: .34 },
  balina: { kanal: [0, .25, .75], sik: .2, renk: .16, kabar: .008, puruz: .42, kapak: '#0f5f96', ac: [.80, .5], iris: ['#3a1d10', '#8a4f26'], bebek: .42, egim: .16, boy: 1.22, derin: .58 },
  fil: { kanal: [0, .8, .2], sik: .24, renk: .3, kabar: .014, fildisi: 1, puruz: .84, kapak: '#8e8488', ac: [.66, .55], iris: ['#8a4a14', '#e09a3a'], bebek: .32 },
  yengec: { kanal: [.3, 0, .7], sik: .36, renk: .2, kabar: .02, puruz: .4, kapak: '#f0955a', ac: [1.05, .95], iris: ['#20130f', '#6d3a20'], bebek: .46 },
  suaygiri: { kanal: [0, .7, .3], sik: .27, renk: .24, kabar: .02, puruz: .56, kapak: '#b46a94', ac: [.52, .5], iris: ['#a05a18', '#efb04e'], bebek: .34 },
  ejderha: { kanal: [.65, 0, .35], sik: .42, renk: .28, kabar: .026, puruz: .55, kapak: '#2ba3a8', ac: [.8, .62], iris: ['#c97a0e', '#ffd75a'], bebek: .3 } };
const deri = { value: Object.assign(new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1), { needsUpdate: true }) }; export const deriYukle = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; deri.value = t; };
const ORTAK = `uniform float uT;uniform sampler2D detay,deri;uniform vec3 kanal,olcu;uniform float dis;varying vec3 vR,vRn,vW;varying float vInce;
  // height and its slope along the screen, sampled a pixel apart: smooth, unlike the slope of a computed value
  vec3 duz(vec2 u,vec2 a,vec2 b){float h=dot(kanal,textureGrad(deri,u,a,b).rgb);return vec3(h,dot(kanal,textureGrad(deri,u+a,a,b).rgb)-h,dot(kanal,textureGrad(deri,u+b,a,b).rgb)-h);}
  vec3 deriH(float yakin){vec3 a=pow(abs(normalize(vRn)),vec3(5.));a/=a.x+a.y+a.z;a=max(a-.12,0.);a/=a.x+a.y+a.z;vec3 p=vR*olcu.x,x=dFdx(p),y=dFdy(p),r=vec3(0.);if(yakin<=0.)return r;if(a.x>0.)r+=duz(p.zy,x.zy,y.zy)*a.x;if(a.y>0.)r+=duz(p.xz,x.xz,y.xz)*a.y;if(a.z>0.)r+=duz(p.xy,x.xy,y.xy)*a.z;return r;}`;
export function devMat(ad, map, normalMap) {
  const D = DERI[ad], m = new THREE.MeshStandardMaterial({ map, normalMap, roughness: D.puruz, color: new THREE.Color(1.16, 1.16, 1.16) }); m.normalScale.set(1.15, -1.15);
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uT: clock, detay, deri, kanal: { value: new THREE.Vector3(...D.kanal) }, olcu: { value: new THREE.Vector3(D.sik, D.renk, D.kabar) }, dis: { value: D.fildisi ?? 0 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ince;varying vec3 vR,vRn,vW;varying float vInce;').replace('#include <project_vertex>', '#include <project_vertex>\nvR=position;vRn=normal;vInce=ince;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + ORTAK)
      // colour: cracks a little darker, everything near the sea darker and shinier
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 dokuN=texture2D(normalMap,vNormalMapUv).xyz;float yakin=clamp(1.6-length(fwidth(vR))*olcu.x*26.,0.,1.),hD;yakin*=1.-dis*smoothstep(.06,.16,diffuseColor.g-diffuseColor.b)*.92;vec3 hG=deriH(yakin);hD=mix(.5,hG.x,yakin);
        float alt=texture2D(detay,vW.xz*.06+vW.y*.05).r;float islak=smoothstep(3.4,.2,vW.y+(alt-.5)*3.2);
        diffuseColor.rgb*=(1.+(hD-.5)*olcu.y*yakin*1.4)*mix(1.,.58,islak)*(.93+.14*texture2D(detay,vR.xz*.05+vR.y*.03).g);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness-(hD-.5)*.3*yakin,.16,islak);')
      // baked folds first, then fine skin from the height's slope on screen
      .replace('#include <normal_fragment_maps>', `vec3 mapN=vec3(dokuN.xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));mapN.xy*=normalScale;normal=normalize(tbn*mapN);
        if(yakin>0.){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float de=dot(dx,r1);normal=normalize(abs(de)*normal-sign(de)*(hG.y*r1+hG.z*r2)*olcu.z*yakin/olcu.x*1.4);}`)
      .replace('#include <aomap_fragment>', 'float ao=dokuN.z;reflectedLight.indirectDiffuse*=ao*ao;reflectedLight.directDiffuse*=mix(.72,1.,ao);reflectedLight.directSpecular*=ao;')
      .replace('#include <opaque_fragment>', `{vec3 vv=normalize(vViewPosition),L=directionalLights[0].direction,LC=directionalLights[0].color;vec3 wn=inverseTransformDirection(normal,viewMatrix);
        float arka=vInce*(pow(clamp(dot(vv,-normalize(L+normal*.35)),0.,1.),2.)*1.1+clamp(.35-dot(normal,L),0.,1.)*.28);outgoingLight+=diffuseColor.rgb*vec3(1.25,.74,.58)*LC*arka*.2;
        float ken=pow(1.-clamp(dot(normal,vv),0.,1.),3.6);outgoingLight+=vec3(.62,.72,.95)*ken*(.2+.8*clamp(wn.y*.5+.5,0.,1.))*(.24+.4*islak)*ao;
        float yk=exp(-max(vW.y,0.)*.24)*(.35+.65*clamp(.45-wn.y,0.,1.));if(yk>.02){vec2 q=vW.xz*.05+vec2(vW.y*.035,-vW.y*.02);float c1=texture2D(detay,q+vec2(uT*.012,uT*.007)).r,c2=texture2D(detay,q*1.27-vec2(uT*.01,-uT*.009)).r;outgoingLight+=(diffuseColor.rgb*.75+.12)*vec3(1.05,.95,.72)*pow(1.-smoothstep(0.,.16,abs(c1-c2)),2.2)*yk*.5;}}
        #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'dev'; return m; }

/* Eyes: a real ball in the socket, with two lids that turn around it. Both eyes of a giant are one mesh; `uzak` is the lighter one for the far views */
const bicim = []; const gozGeo = (uzak) => { if (bicim[uzak]) return bicim[uzak]; const e = uzak ? .5 : 1, P = [], N = [], K = [], T = [], ek = (g, kisim, goz) => { const n = P.length / 3, p = g.attributes.position, u = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(u.getX(i), u.getY(i), u.getZ(i)); K.push(kisim, goz); } for (const i of g.index.array) T.push(n + i); }, KR = 1.075, kap = () => new THREE.SphereGeometry(KR, 36 * e, 14 * e, 0, Math.PI * 2, 0, Math.PI / 2), dudak = () => new THREE.TorusGeometry(KR, .062, 10 * e, 36 * e, Math.PI).rotateX(Math.PI / 2);
  for (const g of [0, 1]) { ek(new THREE.SphereGeometry(1, 48 * e, 32 * e), 0, g); ek(kap(), 1, g); ek(dudak(), 1, g); ek(kap().rotateZ(Math.PI), 2, g); ek(dudak().scale(1, 1, 1), 2, g); }
  const g = bicim[uzak] = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('kis', new THREE.Float32BufferAttribute(K, 2)); g.setIndex(T); return g; };
export function gozKur(ad, h, bas) {
  const D = DERI[ad], U = { uE: { value: [0, 1].map(() => new THREE.Matrix4()) }, uB: { value: [0, 1].map(() => new THREE.Vector2()) }, uK: { value: [0, 1].map(() => new THREE.Vector2(...D.ac)) }, i1: { value: new THREE.Color(D.iris[0]) }, i2: { value: new THREE.Color(D.iris[1]) }, kp: { value: new THREE.Color(D.kapak).multiplyScalar(1.12) }, bbk: { value: D.bebek }, uT: clock, detay, deri, isik: { value: new THREE.Vector3(-.42, .5, .76).normalize() } };
  const up = new THREE.Vector3(0, 1, 0), cer = h.goz.map(({ p, n, r }, i) => { const Z = new THREE.Vector3(...n).normalize(), X = up.clone().cross(Z).normalize().applyAxisAngle(Z, -(D.egim ?? 0) * Math.sign(Z.x)), Y = Z.clone().cross(X), R = r * (ad === 'yengec' ? 1.06 : D.boy ?? 1.5), c = new THREE.Vector3(...p).addScaledVector(Z, -R * (ad === 'yengec' ? .92 : D.derin ?? .8)).sub(bas.ev); const m = new THREE.Matrix4().makeBasis(X, Y, Z).scale(new THREE.Vector3(R, R, R)).setPosition(c); U.uE.value[i].copy(m); return { m, ters: m.clone().invert(), R, c }; });
  const mat = new THREE.MeshStandardMaterial({ roughness: .8 }); mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 kis;uniform mat4 uE[2];uniform vec2 uB[2],uK[2];varying vec3 vG,vO;varying float vK,vA;vec3 gP;
      vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}`)
      .replace('#include <beginnormal_vertex>', `vec3 objectNormal=normal;gP=position;vG=position;vK=kis.x;{mat4 M=kis.y<.5?uE[0]:uE[1];vec2 b=kis.y<.5?uB[0]:uB[1],k=kis.y<.5?uK[0]:uK[1];vA=k.x;
        if(kis.x<.5){gP=ry(rx(gP,-b.y),b.x);objectNormal=ry(rx(objectNormal,-b.y),b.x);}else{float a=kis.x<1.5?-k.x:k.y;gP=rx(gP,a);objectNormal=rx(objectNormal,a);}vO=gP;{float c0=gP.z/length(gP);gP*=mix(.62,1.,smoothstep(.30,.70,c0));}gP=(M*vec4(gP,1.)).xyz;objectNormal=normalize(mat3(M)*objectNormal);}`)
      .replace('#include <begin_vertex>', 'vec3 transformed=gP;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 i1,i2,kp,isik;uniform float bbk;uniform sampler2D detay,deri;varying vec3 vG,vO;varying float vK,vA;')
      .replace('#include <map_fragment>', `float top=step(vK,.5);vec3 g=normalize(vG);float r=acos(clamp(g.z,-1.,1.)),a=atan(g.y,g.x),IR=.70,e=max(fwidth(r),.004)*1.2;
        float lif=texture2D(detay,vec2(a*.95,r*.16)).g*.6+texture2D(detay,vec2(a*2.2,r*.1)).b*.4,k=clamp((r-bbk)/(IR-bbk),0.,1.);
        vec3 ir=mix(i2,i1,smoothstep(.1,.95,k))*(.62+.8*lif)*(1.-.75*smoothstep(.72,1.,k))*(.78+.5*smoothstep(.35,-.6,g.y));
        vec3 ak=mix(vec3(.90,.87,.83),vec3(.66,.42,.37),smoothstep(.85,1.5,r));vec3 co=mix(ir,ak,smoothstep(IR-e-.02,IR+e+.02,r));co=mix(vec3(.012,.010,.014),co,smoothstep(bbk-e,bbk+e+.02,r));
        float yu=atan(vO.y,vO.z);co*=1.-.62*smoothstep(vA-.42,vA+.02,yu)*top;co*=.72+.28*smoothstep(-1.25,-.35,yu);
        float dt=texture2D(detay,vG.xy*.35+vG.z*.2).g;vec3 ka=kp*(.62+.34*dt+.42*texture2D(deri,vec2(vG.x*.33+.3,vG.y*.33+vG.z*.2)).g)*mix(.72,1.,smoothstep(1.05,1.15,length(vG))*0.+smoothstep(.02,.4,abs(vG.y)))*mix(.38,1.,smoothstep(.02,.15,abs(vG.y)));diffuseColor.rgb=mix(ka,co,top);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.86,.07,top);')
      .replace('#include <normal_fragment_maps>', `if(top<.5){vec2 lu=vec2(vG.x*.33+.3,vG.y*.33+vG.z*.2),la=dFdx(lu),lb=dFdy(lu);float l0=texture2D(deri,lu).g,l1=textureGrad(deri,lu+la,la,lb).g-l0,l2=textureGrad(deri,lu+lb,la,lb).g-l0;vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float de=dot(dx,r1);normal=normalize(abs(de)*normal-sign(de)*(l1*r1+l2*r2)*.11);}`)
      .replace('#include <opaque_fragment>', `{vec3 vv=normalize(vViewPosition),N=normalize(vNormal);float gl=smoothstep(.955,.972,dot(N,normalize(isik+vv*.35))),g2=smoothstep(.985,.992,dot(N,normalize(vec3(.45,-.35,.8))));float ac=smoothstep(vA+.02,vA-.2,yu);
        outgoingLight+=top*(vec3(1.5,1.42,1.32)*gl*ac+vec3(.5,.55,.65)*g2*.5+vec3(.5,.62,.85)*pow(1.-clamp(dot(N,vv),0.,1.),3.)*.5*ac);}
        #include <opaque_fragment>`); }; mat.customProgramCacheKey = () => 'goz';
  const m = new THREE.Mesh(gozGeo(0), mat); m.frustumCulled = false; bas.add(m);
  const st = { sonra: 1.5 + Math.random() * 3, t: -1, cift: false, k: 0, bak: new THREE.Vector2(), hedef: new THREE.Vector2(), bakT: 0 }, v = new THREE.Vector3(), q = new THREE.Vector3();
  // t, dt; uyku 0..1 closes the lids; goz: where the camera is, or null; kis: a contented squint 0..1
  return { m, cer, kat: (yakin) => { m.geometry = gozGeo(yakin ? 0 : 1); }, durum: () => [st.t, st.sonra, U.uK.value[0].x, U.uK.value[0].y], guncelle(t, dt, still, uyku, goz, kis = 0) {
    if (still) { for (const k of U.uK.value) k.set(D.ac[0], D.ac[1]); return; }
    if (st.t < 0) { st.sonra -= dt; if (st.sonra <= 0) { st.t = 0; } } else { st.t += dt; if (st.t > .46) { st.t = -1; const c = !st.cift && Math.random() < .22; st.cift = c; st.sonra = c ? .1 : 2.4 + Math.random() * 4.6; } }
    const f = st.t < 0 ? 0 : st.t < .14 ? st.t / .14 : st.t < .2 ? 1 : Math.max(0, 1 - (st.t - .2) / .26), kap = Math.max(f * f * (3 - 2 * f), uyku), a = 1 - Math.max(kap, kis * .55), yuk = -.10; 
    st.bakT -= dt; if (st.bakT <= 0) { st.bakT = 1.6 + Math.random() * 3.4; st.hedef.set((Math.random() - .5) * .5, (Math.random() - .5) * .22); }
    cer.forEach((c, i) => { let x = st.hedef.x, y = st.hedef.y; if (goz) { v.copy(goz); bas.worldToLocal(v); v.applyMatrix4(c.ters); if (v.z > 0) { x = THREE.MathUtils.clamp(Math.atan2(v.x, v.z), -.42, .42); y = THREE.MathUtils.clamp(Math.atan2(v.y, Math.hypot(v.x, v.z)), -.26, .26); } } const B = U.uB.value[i], h2 = 1 - Math.exp(-dt * 11); B.x += (x - B.x) * h2; B.y += (y - B.y) * h2; U.uK.value[i].set(yuk + (D.ac[0] - yuk + B.y * .5) * a, -yuk + (D.ac[1] + yuk) * (1 - (1 - a) * .999)); });
  } }; }
