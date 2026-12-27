// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The far world: a stage set, as in the theatre. Islands and mountains painted on flat cards that always face the viewer, all in one draw, so the horizon is never bare and costs next to nothing.
import * as THREE from 'three';
import { doku } from './models.js';
import { clock } from './kit.js';
import { U as SAAT, IL, YAN } from './daylight.js';
import { GOK } from './horizon.js';
// Pictures in model/uzak.webp (2048 x 2048): place and size in it, and the shape on stage (height for a width of one)
const RESIM = [[0, 0, 2048, 384], [0, 384, 2048, 384], [0, 768, 512, 512], [512, 768, 512, 512], [1024, 768, 512, 512], [1536, 768, 512, 512], ...Array.from({ length: 16 }, (_, i) => [i % 4 * 512, 1280 + (i >> 2) * 192, 512, 192])];
// picture, direction in degrees (0 is straight ahead), distance, width, how high it floats. A minus on the width turns the picture round
const YER = [
  // behind the paradise islands, leaving the middle open for the sun
  [0, -36, 1230, 860], [1, 35, 1230, -880], [1, -74, 1250, 620], [0, 76, 1250, -640],
  [2, -47, 1090, 190], [4, -30, 1130, 240], [3, -17, 1100, 170], [3, 14, 1120, -190], [2, 27, 1140, 250], [4, 41, 1080, -210], [3, 55, 1130, 180], [2, -61, 1140, -200],
  [5, -39, 980, 52, 150], [5, -22, 1040, -40, 205], [5, 22, 1010, 44, 185], [5, 37, 960, -56, 140], [5, 50, 1020, 38, 200], [9, -5, 1090, 190], [12, 5, 1010, -150], [7, -9, 960, 90],
  // to the sides and behind: groups with open water between them
  [9, 70, 900, 280], [8, 79, 1010, -190], [17, 97, 860, 230], [7, 104, 930, 130], [15, 110, 1060, -270], [6, 127, 820, 270], [10, 135, 970, 200], [16, 153, 880, -250], [13, 161, 810, 120], [21, 169, 1040, 210],
  [1, 141, 1240, 900], [0, 192, 1250, -900], [18, 183, 880, 290], [14, 191, 1000, -160], [9, 211, 850, -260], [8, 220, 960, 190], [19, 237, 900, -270], [7, 244, 1050, 170], [12, 250, 830, 230], [1, 258, 1240, -860],
  [6, 270, 900, -260], [21, 279, 820, 150], [11, 288, 1000, 300], [16, 298, 880, -230] ];
export async function uzakKur() {
  const map = await doku('uzak.webp'); map.anisotropy = 4; const L = [...YER].sort((a, b) => b[2] - a[2]), g = new THREE.InstancedBufferGeometry(), n = L.length, yer = new Float32Array(n * 4), boy = new Float32Array(n * 2), kes = new Float32Array(n * 4);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  L.forEach(([r, a, d, w, y = 0], i) => { const c = Math.cos(a * Math.PI / 180) * d, s = Math.sin(a * Math.PI / 180) * d, [x, v, e, h] = RESIM[r]; yer.set([IL.x * c + YAN.x * s, y, IL.z * c + YAN.z * s, d], i * 4); boy.set([w, Math.abs(w) * h / e], i * 2); kes.set([(x + 1) / 2048, (v + 1) / 2048, (e - 2) / 2048, (h - 2) / 2048], i * 4); });
  g.setAttribute('yer', new THREE.InstancedBufferAttribute(yer, 4)); g.setAttribute('boy', new THREE.InstancedBufferAttribute(boy, 2)); g.setAttribute('kes', new THREE.InstancedBufferAttribute(kes, 4));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...SAAT, map: { value: map }, uT: clock }, vertexShader: `attribute vec4 yer,kes;attribute vec2 boy;varying vec2 u,q;varying vec3 w;varying float d,k;
    void main(){vec3 r=vec3(yer.z-cameraPosition.z,0.,cameraPosition.x-yer.x);r/=max(length(r),1.);w=vec3(yer.x,yer.y-.6,yer.z)+r*position.x*boy.x+vec3(0.,position.y*boy.y,0.);u=vec2(kes.x+(position.x+.5)*kes.z,kes.y+(1.-position.y)*kes.w);q=vec2(position.x*boy.x,position.y*boy.y);d=yer.w;k=yer.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader: `uniform sampler2D map;uniform vec3 isik;uniform float gece,fener,uT;varying vec2 u,q;varying vec3 w;varying float d,k;${GOK}
    float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
    void main(){vec4 t=texture2D(map,u);if(t.a<.01)discard;vec3 v=normalize(w-cameraPosition),c=t.rgb*1.25*isik*(1.-.62*gece);
      // with a low sun behind them they are dark shapes, lit along the edge of the sky
      float arka=smoothstep(.2,1.,dot(normalize(v.xz),normalize(SD.xz)))*smoothstep(.55,.0,SD.y)*(1.-gece);c*=1.-.55*arka;c*=mix(vec3(1.),vec3(1.14,.96,.82),smoothstep(.5,.0,SD.y)*(1.-gece));
      vec3 ufk=gok(normalize(vec3(v.x,.03,v.z)));float sis=min(.9,.10+smoothstep(700.,1500.,d)*.95+.16*exp(-q.y*.09)*step(k,.5));c=mix(c,ufk,sis);
      // windows and paths after dark
      if(fener>.16){vec2 g=q/3.4,i=floor(g),f=fract(g)-.5;float r=h2(i+d);if(r>.93){float b=smoothstep(.34,.05,length(f))*t.a*step(1.5,q.y)*smoothstep(1240.,900.,d);c+=vec3(1.,.62,.25)*b*(fener-.15)*(.7+.3*sin(uT*(.5+r)+r*90.))*1.1;}}
      gl_FragColor=vec4(c,t.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = -6; m.matrixAutoUpdate = false; return m;
}
