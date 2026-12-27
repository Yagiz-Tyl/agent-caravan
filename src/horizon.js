// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The place everyone is walking to: sky, sun and the garden islands on the horizon.
import * as THREE from 'three';
import { clock } from './kit.js';
import { sabitAc } from './models.js';
import { U, YON, IL, YAN } from './daylight.js';
export { YON, IL, YAN };
// Smooth noise read from a small random picture: one fetch where a formula would need dozens of steps
const kum = new Uint8Array(256 * 256); { let t = 7; for (let i = 0; i < kum.length; i++) { t = (Math.imul(t, 1103515245) + 12345) >>> 0; kum[i] = (t >>> 16) & 255; } }
const kumT = new THREE.DataTexture(kum, 256, 256, THREE.RedFormat); kumT.wrapS = kumT.wrapT = THREE.RepeatWrapping; kumT.magFilter = kumT.minFilter = THREE.LinearFilter; kumT.needsUpdate = true; export const KUM = { value: kumT }, OFF = { value: new THREE.Vector2() }; // OFF: how far the caravan has come, so patterns on the sea stay where they are
export const GURULTU = 'uniform sampler2D kum;float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(kum,(i+f+.5)/256.).r;}float fb(vec2 p){return n2(p)*.5+n2(p*2.1+3.)*.27+n2(p*4.3+7.)*.15+n2(p*8.7)*.08;}';
// The sky is brightest where they are heading. Its colours come from the hour, see gun.js
export const GOK = `uniform vec3 ga[4],gb[4],hale,SD;
vec3 gok(vec3 d){float y=max(d.y,0.),w=smoothstep(.25,1.,dot(normalize(d.xz+1e-5),vec2(${IL.x.toFixed(4)},${IL.z.toFixed(4)}))*.5+.5);
vec3 a=mix(ga[0],ga[1],smoothstep(0.,.13,y));a=mix(a,ga[2],smoothstep(.10,.25,y));a=mix(a,ga[3],smoothstep(.22,.56,y));
vec3 b=mix(gb[0],gb[1],smoothstep(0.,.09,y));b=mix(b,gb[2],smoothstep(.06,.30,y));b=mix(b,gb[3],smoothstep(.25,.9,y));vec3 c=mix(b,a,w);float s=max(dot(d,SD),0.);return c+hale*(pow(s,9.)*.22+pow(s,60.)*.5);}`;
export const PX = { value: 900 };
export function gokKubbe() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1300, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, uT: clock, kum: KUM }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999999;}', fragmentShader: `varying vec3 p;uniform float uT;${GURULTU}${GOK}
  uniform vec3 bl[4],dk[2],AY;uniform float huzme,kapali,yildiz,evre,gece,ayk;
  float yil(vec2 g,float n){vec2 h=floor(g),f=fract(g)-.5;float r=h2(h+n);if(r<.90)return 0.;vec2 o=(vec2(h2(h+n+3.),h2(h+n+7.))-.5)*.6;float b=h2(h+n+11.);return pow(smoothstep(.12+.13*b*b,0.,length(f-o)),1.6)*(.34+2.3*b*b*b)*(.72+.28*sin(uT*(1.+b*2.6)+r*70.));}
  void main(){vec3 d=normalize(p);vec3 c=gok(d);float s=dot(d,SD),ang=acos(clamp(s,-1.,1.));vec3 X=normalize(cross(vec3(0,1,0),SD)),Y=cross(SD,X);float th=atan(dot(d,Y),dot(d,X));
  if(huzme>.01){float ray=n2(vec2(th*5.+uT*.02,1.))*.6+n2(vec2(th*13.-uT*.03,4.))*.4;c+=hale*1.15*huzme*smoothstep(.45,.85,ray)*exp(-ang*3.2)*.5*smoothstep(.07,.16,ang);
  float halo=exp(-pow((ang-.36)/.016,2.));vec3 bow=.5+.5*cos(6.283*((ang-.36)/.075+vec3(0.,.33,.67)));c+=mix(vec3(1.),bow,.7)*halo*.10*huzme*smoothstep(0.,.1,d.y);}
  float w=dot(normalize(d.xz+1e-5),normalize(vec2(SD.x,SD.z)));
  // night: two sizes of stars, the milky way leaning over the caravan, a shooting star now and then
  float ust=smoothstep(.015,.30,d.y);if(yildiz>.01){vec2 g=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)));g.x*=cos(g.y*.8);float st=yil(g*78.,1.)*1.4+yil(g*150.,5.);vec3 ek=normalize(vec3(.45,.52,-.72));float sy=dot(d,ek),bant=exp(-sy*sy*13.);vec2 mw=vec2(atan(dot(d,vec3(.85,-.02,.52)),dot(d,vec3(-.28,.85,.44)))*2.2,sy*3.4);float mf=fb(mw*3.+4.),mk=fb(mw*6.5+20.);
    st+=yil(g*230.,9.)*bant*1.3;float sutun=bant*smoothstep(.30,.75,mf)*(1.-.75*smoothstep(.45,.62,mk)*exp(-sy*sy*90.));vec3 yc=mix(vec3(.75,.85,1.2),vec3(1.25,1.05,.8),step(.6,h2(floor(g*78.))));
    float kt=uT/11.,kn=floor(kt),kf=fract(kt)*11.;vec2 ko=vec2((h2(vec2(kn,3.))-.5)*5.,.35+h2(vec2(kn,8.))*.5),kv=normalize(vec2(h2(vec2(kn,5.))-.5,-.28));vec2 kq=g-ko-kv*kf*.9;float ku=dot(kq,kv),kd=abs(dot(kq,vec2(-kv.y,kv.x)));float kay=smoothstep(.0035,0.,kd)*smoothstep(-.24,0.,ku)*step(ku,0.)*smoothstep(.9,.5,kf)*step(kf,.9);
    c+=yildiz*mix(1.,smoothstep(-.2,.5,-w),1.-gece)*ust*(st*yc*1.05+sutun*vec3(.075,.095,.17)*(.7+1.1*mk)+kay*vec3(1.3,1.4,1.6));}
  // the moon, lit from the side its real phase asks for
  float am=dot(d,AY);if(gece>.01&&am>.75){float R=.062,aa=acos(min(am,1.));vec3 mx=normalize(cross(vec3(0,1,0),AY)),my=cross(AY,mx);vec2 q=vec2(dot(d,mx),dot(d,my))/R;float rr=dot(q,q);c+=vec3(.34,.44,.62)*gece*ayk*(exp(-aa*9.)*.34*smoothstep(.75,.9,am)+exp(-aa*30.)*.42);if(rr<1.06){vec3 nn=vec3(q,sqrt(max(0.,1.-rr)));float ev=evre*6.2832;vec3 li=vec3(sin(ev),.12,-cos(ev));float lt=smoothstep(-.06,.30,dot(nn,normalize(li)));float de=fb(q*1.15+vec2(3.1,7.7)),kr=n2(q*7.+nn.z*2.)*.5+n2(q*15.)*.3;vec3 ay=mix(vec3(1.3,1.26,1.14),vec3(.46,.49,.56),smoothstep(.42,.60,de))*(.8+.34*kr)*(.62+.38*nn.z);c=mix(c,mix(c+vec3(.02,.03,.05),ay*ayk*.74,lt),smoothstep(1.03,.97,rr)*gece);}}
  float disk=smoothstep(.0915,.0895,ang);c=mix(c,mix(dk[0],dk[1],smoothstep(-.09,.09,dot(d-SD,Y))),disk);
  vec2 u=vec2(atan(d.x,-d.z)*3.2,d.y*10.)+vec2(uT*.004,0.);float w2=dot(normalize(d.xz+1e-5),vec2(${IL.x.toFixed(4)},${IL.z.toFixed(4)}));if(w2>0.)u.x=atan(-d.x,d.z)*3.2+20.+uT*.004;vec2 q=u*vec2(1.,1.7);float f=fb(q),k=smoothstep(.50-kapali,.76-kapali,f)*smoothstep(.02,.10,d.y)*smoothstep(.8,.2,d.y)*smoothstep(.0,.16,abs(w2));float lit=smoothstep(.0,.16,f-fb(q+vec2(.06,-.16))+.05);vec3 dark=mix(bl[0],bl[1],smoothstep(-.2,.9,w2)),li=mix(bl[2],bl[3],smoothstep(.2,1.,w2));c=mix(c,mix(dark,li,lit),k*.82*(1.-disk*.55));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); m.renderOrder = 6; return m; // last of the solid things: only the sky that really shows is computed
}
// Paradise: terraced garden islands, waterfalls and blossom, always the same distance away
export async function cennet() {
  // seen from the giants, local -z faces them and x runs along the horizon; the middle stays open for the sun
  const root = new THREE.Group(), D = 640, A = [[142, -6, -20, 100, .08, .95], [-96, -6, 70, 62, .22, .72], [-172, -6, 10, 70, -.05, .62], [40, -6, 240, 46, .12, .66], [-30, -6, 300, 78, -.2, .7], [300, -6, 130, 112, .1, .86], [-330, -6, 120, 120, .12, .78], [232, -6, 10, 36, -.2, .52]], B = [[-58, 74, -20, 26, .1], [70, 92, 6, 32, -.25], [-190, 104, 20, 30, .5], [182, 74, 0, 21, -.5], [4, 138, 40, 20, 2.6], [-96, 142, 60, 16, .9], [276, 118, 60, 30, 1.2]];
  // full sculpts for the eye, light ones (layer 2) for the mirror in the water
  const m = await Promise.all([sabitAc('cennet', A, .5, 0), sabitAc('cennet2', B, .6, 0), sabitAc('cennet', A, .5, 1), sabitAc('cennet2', B, .6, 1)]); m.forEach((q, i) => { q.layers.set(i < 2 ? 1 : 2); q.computeBoundingSphere(); q.frustumCulled = true; }); // each island is its own object, so the ones outside the picture cost nothing
  const ada = m.flatMap((q) => Array.from({ length: q.count }, (_, i) => { const o = new THREE.Mesh(q.geometry, q.material); q.getMatrixAt(i, o.matrix); o.matrix.decompose(o.position, o.quaternion, o.scale); o.layers.mask = q.layers.mask; if (i % 3 === 1) o.scale.x *= -1; /* only their gardens face the caravan, never the bare backs; every third is its own mirror image, so no two look the same */ if (q === m[0] || q === m[2]) o.rotation.y += Math.atan2(o.position.x, D + o.position.z) * .8; o.receiveShadow = o.castShadow = false; return o; })); root.add(...ada);
  root.position.copy(IL).multiplyScalar(D); root.rotation.y = YON;
  // at night the gardens light up: warm windows and paths sprinkled over their terraces
  const isikYer = [], _v = new THREE.Vector3(), _m = new THREE.Matrix4(); m.slice(0, 2).forEach((q) => { const P = q.geometry.attributes.position, Q = q.geometry.attributes.normal, n = Q.normalized ? 1 : 1; for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, _m); for (let k = 0, s = 0; k < 900 && s < (q === m[0] ? 90 : 26); k++) { const j = Math.floor(((Math.sin((k + 1) * 12.9898 + i * 78.2) * 43758.5453) % 1 + 1) % 1 * P.count); if (Q.getY(j) * n < .8) continue; _v.fromBufferAttribute(P, j).applyMatrix4(_m); if (_v.y < 2) continue; isikYer.push(_v.x, _v.y + 1.2, _v.z); s++; } } });
  const ig = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(isikYer, 3)), parilti = new THREE.Points(ig, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { fener: U.fener, uT: clock, px: PX }, vertexShader: 'uniform float px,uT;varying float t;void main(){float f=fract(position.x*7.31+position.y*3.7);t=.65+.35*sin(uT*(.6+f)+f*40.);vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((3.2+4.*f)*px/-m.z,2.,30.);}', fragmentShader: 'uniform float fener;varying float t;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),3.)*1.1+smoothstep(.22,.08,d);gl_FragColor=vec4(vec3(1.,.66,.28)*a*t*max(0.,fener-.15)*1.2,1.);}' })); parilti.frustumCulled = false; parilti.layers.set(1); parilti.layers.enable(2); root.add(parilti);
  const isikla = () => { parilti.visible = U.fener.value > .16; for (const q of m) { q.material.emissiveIntensity = U.cennet.value; q.material.emissive.setRGB(...U.isik.value.toArray().map((v) => .35 + .65 * v)); } };
  // birds between them and us
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.5, 0, 0, .5, -2.6, 0, -.5, 0, 0, -.5, 0, 0, .5, 2.6, 0, -.5], 3)); const N = 22, kus = new THREE.InstancedMesh(kg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: clock, isik: U.isik }, vertexShader: 'uniform float uT;void main(){vec3 p=position;float f=float(gl_InstanceID);p.y+=abs(p.x)*(.12+.5*sin(uT*5.+f*1.7));gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 isik;void main(){gl_FragColor=vec4(vec3(.20,.09,.10)*isik,1.);\n#include <colorspace_fragment>\n}' }), N); kus.frustumCulled = false; kus.layers.set(1); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), YON), e = new THREE.Vector3();
  const suru = (t) => { for (let i = 0; i < N; i++) { const s = i < 13 ? 0 : 1, k = s ? i - 13 : i, yan = (k % 2 ? 1 : -1) * Math.ceil(k / 2), u = 210 + s * 60 - Math.abs(yan) * 6 + Math.sin(t * .05 + s) * 26; e.copy(IL).multiplyScalar(u).addScaledVector(YAN, yan * 6.4 + (s ? -58 : 46) + Math.sin(t * .07 + s * 2) * 18); e.y = 58 + s * 16 + Math.sin(t * .5 + i) * 1.1; m4.compose(e, q, new THREE.Vector3(1.25, 1.25, 1.25)); kus.setMatrixAt(i, m4); } kus.instanceMatrix.needsUpdate = true; }; suru(0);
  return { root, kus, suru, isikla };
}
