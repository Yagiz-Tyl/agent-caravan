// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The same soft shadow edge as three.js draws, for a quarter of the work: the graphics card compares and blends four neighbours in one read, so four reads give what took sixteen.
import * as THREE from 'three';
const C = THREE.ShaderChunk, bir = (k, a, b) => { if (!C[k].includes(a)) throw new Error('three.js changed: ' + k); C[k] = C[k].replace(a, b); };
bir('shadowmap_pars_fragment', 'uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];', `uniform highp sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
float golge(highp sampler2DShadow m,vec2 boy,float bias,vec4 c){c.xyz/=c.w;c.z+=bias;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
vec2 p=c.xy*boy-.5,k=floor(p),f=p-k,a=2.-f,b=1.+f,u=(k-.5+1./a)/boy,v=(k+1.5+f/b)/boy;
return (texture(m,vec3(u,c.z))*a.x*a.y+texture(m,vec3(v.x,u.y,c.z))*b.x*a.y+texture(m,vec3(u.x,v.y,c.z))*a.x*b.y+texture(m,vec3(v,c.z))*b.x*b.y)/9.;}`);
// a surface turned away from the sun gets no sunlight anyway, so it never has to ask
C.lights_fragment_begin = C.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/, (s) => { if (!s) throw 0; return 'if(receiveShadow&&dot(geometryNormal,directLight.direction)>0.)directLight.color*=golge(directionalShadowMap[i],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowBias,vDirectionalShadowCoord[i]);'; });
if (!C.lights_fragment_begin.includes('golge(')) throw new Error('three.js changed: lights_fragment_begin');
C.shadowmask_pars_fragment = C.shadowmask_pars_fragment.replace(/getShadow\( directionalShadowMap\[ i \][^;]*;/, 'golge(directionalShadowMap[i],directionalLight.shadowMapSize,directionalLight.shadowBias,vDirectionalShadowCoord[i]):1.0;');
export function golgeBoyu(renderer, isik, n) {
  isik.shadow.map?.dispose(); isik.shadow.map?.depthTexture?.dispose(); isik.shadow.mapSize.set(n, n);
  const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
  const h = new THREE.WebGLRenderTarget(n, n, { depthTexture: d, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); renderer.initRenderTarget(h); Object.defineProperty(h, 'texture', { value: d }); // materials read the depth itself
  isik.shadow.map = h; isik.shadow.camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true;
}
