// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Paradise, always ahead: fifteen islands, each a different place and each there only once. They are paintings on cards that turn to the viewer, lit by the hour, with running water and lamps at night.
import * as THREE from 'three';
import { doku } from './models.js';
import { clock } from './kit.js';
import { U, IL, YAN } from './daylight.js';
import { GOK, PX } from './horizon.js';
import { RESIM } from './paradise-map.js';
// island: across the horizon, distance, width, how high it floats, how much haze lies on it. The middle stays open for the sun
const YER = {
  hilal: [-1010, 200, 330, 0, .42], kopru: [-770, 470, 224, 0, .26], dag: [-679, 679, 250, 0, .4], sur: [-475, 669, 176, 0, .28], agac: [-265, 583, 124, 0, .13], ikiz: [-151, 704, 134, 0, .22],
  basamak: [190, 632, 156, 0, .15], krater: [478, 797, 224, 0, .38], kemer: [535, 608, 176, 0, .26], zirve: [753, 627, 240, 0, .42], liman: [900, 380, 236, 0, .2],
  yayla: [-69, 687, 60, 108, .2], adacik: [-282, 855, 54, 156, .36], zincir: [102, 783, 92, 112, .28], bahce: [336, 748, 60, 128, .28],
};
const DON = 'vec3 r=vec3(yer.z-cameraPosition.z,0.,cameraPosition.x-yer.x);r/=max(length(r),1.);';
export async function cennet() {
  const [map, yon] = await Promise.all([doku('cennet.webp'), doku('cennet-n.webp', false)]), L = Object.entries(YER).sort((a, b) => b[1][1] - a[1][1]), n = L.length, g = new THREE.InstancedBufferGeometry(), yer = [], boy = [], kes = [], lyer = [], lk = [];
  g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  for (const [ad, [x, d, w, y, sis]] of L) {
    const { k, l } = RESIM[ad], h = w * k[3] / k[2], X = IL.x * d + YAN.x * x, Z = IL.z * d + YAN.z * x; yer.push(X, y, Z, sis); boy.push(w, h); kes.push(k[0] / 4096, k[1] / 2560, k[2] / 4096, k[3] / 2560);
    for (const [u, v, b] of l) { lyer.push(X, y, Z, sis); lk.push((u - .5) * w, (1 - v) * h, b * Math.min(1.5, .55 + w / 200)); }
  }
  const I = (a, k) => new THREE.InstancedBufferAttribute(Float32Array.from(a), k); g.setAttribute('yer', I(yer, 4)); g.setAttribute('boy', I(boy, 2)); g.setAttribute('kes', I(kes, 4));
  const kart = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { ...U, map: { value: map }, yon: { value: yon }, uT: clock }, vertexShader: `attribute vec4 yer,kes;attribute vec2 boy;varying vec2 u,q;varying vec3 w,R;varying float k,y0,yk;
    void main(){${DON}R=r;w=vec3(yer.x,yer.y-.6,yer.z)+r*position.x*boy.x+vec3(0.,position.y*boy.y,0.);u=vec2(kes.x+(position.x+.5)*kes.z,kes.y+(1.-position.y)*kes.w);q=vec2(position.x,position.y)*boy;k=yer.w;y0=yer.y;yk=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader: `uniform sampler2D map,yon;uniform vec3 isik;uniform float gece,fener,uT;varying vec2 u,q;varying vec3 w,R;varying float k,y0,yk;${GOK}
    float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
    void main(){vec4 t=texture2D(map,u);if(t.a<.02)discard;vec3 m=texture2D(yon,u).xyz,v=normalize(w-cameraPosition),F=cross(R,vec3(0.,1.,0.));vec2 e=m.xy*2.-1.;vec3 N=R*e.x+vec3(0.,1.,0.)*e.y+F*sqrt(max(0.,1.-dot(e,e)));if(dot(F,v)>0.)N=N-2.*dot(N,F)*F;
      float su=smoothstep(.25,.7,m.z),alcak=smoothstep(.5,.05,SD.y)*(1.-gece),arka=smoothstep(.2,1.,dot(normalize(v.xz),normalize(SD.xz)+1e-4))*alcak;
      // water: streaks run down
      if(su>.004)t.rgb=mix(t.rgb,t.rgb*(.80+.42*vn(vec2(q.x*2.1,q.y*.16+uT*1.15))+.16*vn(vec2(q.x*5.,q.y*.5+uT*2.6))),su);
      vec3 c=t.rgb*isik*mix(vec3(1.18),vec3(1.12,.92,.80),alcak)*(1.-.5*gece);c*=1.-.38*arka;
      // the sun behind them lights whatever looks up or stands on an edge
      vec3 S=normalize(SD+vec3(0.,.22,0.));float ucu=pow(1.-abs(dot(N,v)),2.);c+=t.rgb*mix(vec3(1.),hale*2.2+.25,alcak)*isik*(max(0.,dot(N,S))*.55+ucu*.8*arka+su*.35*arka)*(1.-.6*gece);c+=t.rgb*vec3(.30,.42,.62)*gece*(max(0.,N.y)*.5+su*.9);
      vec3 ufk=gok(normalize(vec3(v.x,.035,v.z)));float sis=k;if(y0<.5&&q.y<48.)sis+=(1.-k)*.34*exp(-q.y*.13)*(.75+.5*vn(vec2(q.x*.045+uT*.012,q.y*.05)));sis=min(.92,sis);c=mix(c,ufk,sis);
      // falls from a floating island turn to spray before their end
      if(y0>.5&&su>0.)t.a*=1.-su*(1.-smoothstep(.0,.34,yk+.10*vn(vec2(q.x*1.6,q.y*.4+uT))));
      gl_FragColor=vec4(c,t.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  const lg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lk, 3)).setAttribute('yer', new THREE.Float32BufferAttribute(lyer, 4)), lamba = new THREE.Points(lg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { fener: U.fener, uT: clock, px: PX }, vertexShader: `attribute vec4 yer;uniform float px,uT;varying float t;void main(){${DON}float f=fract(position.x*7.31+position.y*3.7);t=(.65+.35*sin(uT*(.6+f)+f*40.))*(1.-yer.w*.8);vec3 w=vec3(yer.x,yer.y-.6+position.y,yer.z)+r*position.x;w+=normalize(cameraPosition-w)*4.;vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((3.4+4.4*position.z)*px/-m.z,2.,30.);}`,
    fragmentShader: 'uniform float fener;varying float t;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),3.)*1.1+smoothstep(.22,.08,d);gl_FragColor=vec4(vec3(1.,.66,.28)*a*t*max(0.,fener-.15)*1.2,1.);}' }));
  kart.renderOrder = -.3; lamba.renderOrder = -.2; const root = new THREE.Group(); root.add(kart, lamba); for (const o of root.children) { o.frustumCulled = false; o.matrixAutoUpdate = false; }
  return { root, isikla() { lamba.visible = U.fener.value > .16; } };
}
