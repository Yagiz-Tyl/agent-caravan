// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Paradise, always ahead: one long coast of mountains, valleys, towns and harbours. Each is a painting bent into a relief: a map of how far
// back every spot lies (cennet-d) puts shores, slopes and peaks where they belong, so they shift against each other like real land.
// It is composed like a stage: islets near, the great lands behind them, far ranges in the haze, and open water in the middle for the sun and the moon.
import * as THREE from 'three';
import { doku } from './models.js';
import { clock } from './kit.js';
import { U, IL, YAN } from './daylight.js';
import { GOK, PX } from './horizon.js';
import { RESIM } from './paradise-map.js';
// land: across the horizon, how far ahead, size (a minus turns the picture round), how high it floats, how much haze lies on it
const YER = [
  // ahead: the castle mountain, and a headland that runs down to its lighthouse at the open water
  ['taht', 385, 820, 1, 0, .10], ['burun', -345, 690, 1, 0, .09], ['vadi', 700, 520, .95, 0, .07], ['kutsal', -735, 470, 1, 0, .08],
  // to the sides and behind
  ['kemer', 890, 170, 1, 0, .14], ['volkan', -960, 60, 1, 0, .24], ['fiyort', 790, -900, 1, 0, .28], ['yayla', -80, -1040, 1.1, 0, .2], ['burun', -700, -640, -1, 0, .2],
  // far ranges, all the way round
  ['r1', 640, 1080, 1, 0, .60], ['r2', -520, 1130, -.95, 0, .60], ['r3', 60, 1330, .62, 0, .74], ['r3', 1190, 380, 1, 0, .58], ['r1', -1220, 330, -1, 0, .60], ['r2', 1120, -480, 1, 0, .58], ['r3', -1090, -560, -1, 0, .58], ['r1', 430, -1290, 1.05, 0, .62], ['r2', -520, -1250, -1.1, 0, .64],
  // islets in front
  ['k1', 118, 560, .62, 0, .07], ['k2', -178, 500, .52, 0, .06], ['k3', 390, 430, .55, 0, .05], ['k4', -470, 380, .6, 0, .05], ['k2', 640, 60, -.7, 0, .06], ['k1', -640, -130, -.7, 0, .07], ['k4', 480, -480, -.7, 0, .07], ['k3', -330, -620, -.75, 0, .08],
  // and a few that never came down
  ['u1', 60, 930, .72, 182, .36], ['u3', 640, 880, .85, 226, .36], ['u2', -1000, -120, -.9, 190, .4], ['u1', 720, -520, -.9, 230, .42], ['u3', -280, -930, -.9, 160, .38],
];
// where a spot of a painting stands in the world. dz: front edge, depth, painted from this height (radians), lower edge
const KABART = `uniform sampler2D der;uniform float DD[${YER.length}];attribute vec4 yer,kes,dz;attribute vec3 boy;
  vec3 kabart(vec2 k,out vec3 R,out vec2 u){vec3 F=normalize(vec3(yer.x,0.,yer.z));R=vec3(F.z,0.,-F.x);u=vec2(kes.x+k.x*kes.z,kes.y+(1.-k.y)*kes.w);float s=sin(dz.z),c=cos(dz.z),p=dz.w+k.y*boy.y,Y=dz.x+dz.y*texture2D(der,u).r;if(yer.y<.5&&s>.001)Y=min(Y,p/s);return yer.xyz+R*(k.x-.5)*boy.x+F*Y+vec3(0.,(p-Y*s)/c,0.);}
  // the lands are laid over each other from far to near and never cut into one another: each takes one depth of its own. (In the mirror of the sea they lie behind everything)
  vec4 koy(vec3 w,float one){vec4 m=viewMatrix*vec4(w,1.),g=projectionMatrix*m;if(projectionMatrix[0][2]!=0.||projectionMatrix[1][2]!=0.)g.z=(.9999-boy.z*2e-6-one*1e-6)*g.w;else{vec4 d=projectionMatrix*vec4(m.xyz*(DD[int(boy.z+.5)]-one)/length(m.xyz),1.);g.z=d.z/d.w*g.w;}return g;}`;
const EN = 60, SIRA = 22;
export async function cennet() {
  const [map, yon, der] = await Promise.all([doku('cennet.webp'), doku('cennet-n.webp', false), doku('cennet-d.webp', false)]), L = [...YER].filter((q) => RESIM[q[0]]).sort((a, b) => Math.hypot(b[1], b[2]) - Math.hypot(a[1], a[2])), n = L.length, g = new THREE.InstancedBufferGeometry(), yer = [], boy = [], kes = [], dz = [], yan = []; der.generateMipmaps = false; der.minFilter = THREE.LinearFilter;
  const P = [], T = []; for (let j = 0; j <= SIRA; j++) for (let i = 0; i <= EN; i++) { P.push(i / EN, 1 - j / SIRA, 0); if (i && j) { const a = j * (EN + 1) + i, b = a - EN - 1; T.push(b - 1, a - 1, a, b - 1, a, b); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(T); g.instanceCount = n;
  const lp = [], ly = [], lb = [], lk = [], ld = [];
  L.forEach(([ad, x, d, s, y, sis], no) => {
    const { k, b: B, l, y: [y0, y1], e, z } = RESIM[ad], S = Math.abs(s), A = [IL.x * d + YAN.x * x, y, IL.z * d + YAN.z * x, sis], b = [B[0] * s, B[1] * S, no], q = [(k[0] + .5) / 4096, (k[1] + .5) / 4096, (k[2] - 1) / 4096, (k[3] - 1) / 4096], D = [y0 * S, (y1 - y0) * S, e * Math.PI / 180, (y ? 0 : z) * S];
    yer.push(...A); boy.push(...b); kes.push(...q); dz.push(...D); const r = Math.hypot(A[0], A[2]); yan.push({ x: A[0], z: A[2], ux: A[0] / r, uz: A[2] / r, on: y0 * S, w: B[0] * S / 2 });
    for (const [u, v, g2] of l) { lp.push(u, 1 - v, g2 * 1.15); ly.push(...A); lb.push(...b); lk.push(...q); ld.push(...D); }
  });
  const I = (a, k) => new THREE.InstancedBufferAttribute(Float32Array.from(a), k), DD = { value: new Float32Array(YER.length).fill(900) }; g.setAttribute('yer', I(yer, 4)); g.setAttribute('boy', I(boy, 3)); g.setAttribute('kes', I(kes, 4)); g.setAttribute('dz', I(dz, 4));
  const kart = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { ...U, map: { value: map }, yon: { value: yon }, der: { value: der }, DD, uT: clock }, vertexShader: `${KABART}varying vec2 u,q;varying vec3 w,R;varying float k,y0,yk,ters,pz;varying vec4 Dz;
    void main(){w=kabart(position.xy,R,u);ters=sign(boy.x);q=vec2(position.x-.5,position.y)*boy.xy;k=yer.w;y0=yer.y;yk=position.y;Dz=dz;pz=dz.w+position.y*boy.y;gl_Position=koy(w,0.);}`,
  fragmentShader: `uniform sampler2D map,yon,der;uniform vec3 isik,AY;uniform float gece,fener,uT;varying vec2 u,q;varying vec3 w,R;varying float k,y0,yk,ters,pz;varying vec4 Dz;${GOK}
    float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
    void main(){vec4 t=texture2D(map,u);if(t.a<.02)discard;vec3 m=texture2D(yon,u).xyz,v=normalize(w-cameraPosition),F=cross(R,vec3(0.,1.,0.));if(dot(F,v)>0.)F=-F;vec2 e=(m.xy*2.-1.)*vec2(ters,1.);vec3 N=R*e.x+vec3(0.,1.,0.)*e.y+F*sqrt(max(0.,1.-dot(e,e)));
      float ic=min(m.z/.45,1.),su=smoothstep(.55,.85,m.z),alcak=smoothstep(.5,.05,SD.y)*(1.-gece),arka=smoothstep(.2,1.,dot(normalize(v.xz),normalize(SD.xz)+1e-4))*alcak;
      // water: streaks run down
      if(su>.004)t.rgb=mix(t.rgb,t.rgb*(.80+.42*vn(vec2(q.x*2.1,q.y*.16+uT*1.15))+.16*vn(vec2(q.x*5.,q.y*.5+uT*2.6))),su);
      // the light comes from the side where the sun or the moon stands: one face of every ridge is lit, the other lies in shade
      vec3 K=mix(SD,AY,gece);K=normalize(vec3(K.x,max(K.y,.34),K.z)*1.25+F*.42);float ld=dot(N,K),yuz=mix(.60,1.30,smoothstep(-.35,.85,ld));yuz=mix(yuz,1.,su*.7);
      vec3 c=t.rgb*isik*mix(vec3(1.18),vec3(1.12,.92,.80),alcak)*(1.-.5*gece)*yuz;c*=1.-.34*arka;
      // the sun behind them lights whatever looks up or stands on an edge
      vec3 S=normalize(SD+vec3(0.,.22,0.));float ucu=pow(1.-abs(dot(N,v)),2.);c+=t.rgb*mix(vec3(1.),hale*2.2+.25,alcak)*isik*(max(0.,dot(N,S))*.55+ucu*.8*arka+su*.35*arka)*(1.-.6*gece);c+=t.rgb*vec3(.30,.42,.62)*gece*(max(0.,N.y)*.3+max(0.,ld)*.45+su*.9);
      // the shore: wet stone, and a line of surf that comes and goes
      if(y0<.5&&q.y<34.){float zr=(pz-(Dz.x+Dz.y*texture2D(der,u).r)*sin(Dz.z))/cos(Dz.z);c*=1.-.30*smoothstep(4.5,.8,zr)*smoothstep(-.6,.2,zr);float n=vn(vec2(q.x*.35+uT*.10,uT*.22)),n2=vn(vec2(q.x*1.4-uT*.16,zr*1.2+uT*.3)),kn=smoothstep(1.25,.15,abs(zr-.25-.7*(n-.5)-.35*sin(uT*.7+n*7.)))*smoothstep(.22,.62,n2+.25*n);c=mix(c,(vec3(.86,.95,.95)*isik+hale*.12*alcak)*(1.+.25*gece),kn*.8);t.a=max(t.a,kn*.75*step(.05,t.a));}
      // the farther back, the more air lies in between, and mist gathers low
      vec3 ufk=gok(normalize(vec3(v.x,.035,v.z)));float sis=k;ic*=1.-su*.8;sis+=(1.-sis)*pow(ic,1.35)*.40;if(y0<.5&&q.y<70.)sis+=(1.-sis)*.30*exp(-q.y*.085)*(.35+ic)*(.75+.5*vn(vec2(q.x*.045+uT*.012,q.y*.05)));sis=min(.92,sis);c=mix(c,ufk,sis);
      // falls from a floating island turn to spray before their end
      if(y0>.5&&su>0.)t.a*=1.-su*(1.-smoothstep(.0,.34,yk+.10*vn(vec2(q.x*1.6,q.y*.4+uT))));
      gl_FragColor=vec4(c,t.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  const F = (a, k) => new THREE.Float32BufferAttribute(a, k), lg = new THREE.BufferGeometry().setAttribute('position', F(lp, 3)).setAttribute('yer', F(ly, 4)).setAttribute('boy', F(lb, 3)).setAttribute('kes', F(lk, 4)).setAttribute('dz', F(ld, 4)), lamba = new THREE.Points(lg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { fener: U.fener, uT: clock, px: PX, der: { value: der }, DD }, vertexShader: `${KABART}uniform float px,uT;varying float t;void main(){vec3 R,w;vec2 u;float f=fract(position.x*917.31+position.y*413.7);t=(.65+.35*sin(uT*(.6+f)+f*40.))*(1.-yer.w*.8);w=kabart(position.xy,R,u);gl_Position=koy(w,1.);gl_PointSize=clamp((3.4+4.4*position.z)*px/gl_Position.w,2.,30.);}`,
    fragmentShader: 'uniform float fener;varying float t;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),3.)*1.1+smoothstep(.22,.08,d);gl_FragColor=vec4(vec3(1.,.66,.28)*a*t*max(0.,fener-.15)*1.2,1.);}' }));
  // one depth for each land: just before its nearest shore, and before every farther land that it overlaps on screen
  const once = new THREE.Vector3(1e9, 0, 0), aci = new Float32Array(n), gen = new Float32Array(n);
  kart.onBeforeRender = (r, sc, cam) => { const e = cam.matrixWorld.elements, cx = e[12], cz = e[14]; kart.material.uniformsNeedUpdate = lamba.material.uniformsNeedUpdate = true; if ((cx - once.x) ** 2 + (cz - once.z) ** 2 < .25) return; once.set(cx, 0, cz);
    for (let i = 0; i < n; i++) { const q = yan[i]; let m = 1e9; for (let u = -1; u <= 1; u += .5) m = Math.min(m, Math.hypot(q.x + q.ux * q.on + q.uz * q.w * u - cx, q.z + q.uz * q.on - q.ux * q.w * u - cz)); m *= .985; const uz = Math.hypot(q.x - cx, q.z - cz); aci[i] = Math.atan2(q.x - cx, q.z - cz); gen[i] = Math.atan2(q.w * 1.1, uz + q.on);
      for (let j = 0; j < i; j++) { let f = Math.abs(aci[i] - aci[j]); if (f > Math.PI) f = 2 * Math.PI - f; if (f < gen[i] + gen[j]) m = Math.min(m, DD.value[j] - 3); } DD.value[i] = Math.max(120, m); } };
  kart.renderOrder = -.3; lamba.renderOrder = -.2; const root = new THREE.Group(); root.add(kart, lamba); for (const o of root.children) { o.frustumCulled = false; o.matrixAutoUpdate = false; }
  return { root, isikla() { lamba.visible = U.fener.value > .16; } };
}
