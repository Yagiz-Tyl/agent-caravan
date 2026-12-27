// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Lamps, screens and the sun spill a little light around them. The world is drawn into a smooth-edged picture first; its brightest parts are blurred small and added while that picture goes to the screen.
import * as THREE from 'three';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mat = (fs, un, x = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: un, vertexShader: VS, fragmentShader: fs, ...x });
export function pariltiKur(renderer) {
  const sahne = new THREE.Scene(), kam = new THREE.Camera(), ucgen = new THREE.BufferGeometry(); ucgen.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); ucgen.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const q = new THREE.Mesh(ucgen); q.frustumCulled = false; sahne.add(q); const T = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), a1 = T(), a2 = T(), b1 = T(), b2 = T(), boy = new THREE.Vector2();
  // holds finished screen colours: this flag makes three.js tone-map into it exactly as it would onto the canvas
  const tam = new THREE.WebGLRenderTarget(4, 4, { samples: 4, resolveDepthBuffer: false, resolveStencilBuffer: false }); tam.isXRRenderTarget = true; tam.texture.colorSpace = THREE.SRGBColorSpace; tam.texture.internalFormat = 'RGBA8';
  const sec = mat('uniform sampler2D t;uniform vec2 p;uniform float esik;varying vec2 u;vec3 g(vec2 o){vec3 c=texture2D(t,u+o*p).rgb;float m=max(c.r,max(c.g,c.b));return c*smoothstep(esik,1.,m);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}', { t: { value: tam.texture }, p: { value: new THREE.Vector2() }, esik: { value: .8 } });
  const bul = mat('uniform sampler2D t;uniform vec2 p;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, p: { value: new THREE.Vector2() } });
  const son = mat('uniform sampler2D t,a,b;uniform float k;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;if(k>0.)c+=(texture2D(a,u).rgb*.42+texture2D(b,u).rgb*.75)*k;gl_FragColor=vec4(c,1.);}', { t: { value: tam.texture }, a: { value: a1.texture }, b: { value: b1.texture }, k: { value: 1 } });
  const ciz = (m, h) => { q.material = m; renderer.setRenderTarget(h); renderer.render(sahne, kam); };
  return { acik: true, hedef: tam,
    basla() { renderer.getDrawingBufferSize(boy); const w = boy.x, h = boy.y; if (tam.width !== w || tam.height !== h) { tam.setSize(w, h); const g = (r, n) => r.setSize(Math.max(2, Math.round(w / n)), Math.max(2, Math.round(h / n))); g(a1, 4); g(a2, 4); g(b1, 16); g(b2, 16); } renderer.setRenderTarget(tam); },
    ciz(k) { const oto = renderer.autoClear; renderer.autoClear = false; renderer.shadowMap.needsUpdate = false; if (!this.acik || k < .06) k = 0; if (k) { sec.uniforms.p.value.set(1 / tam.width, 1 / tam.height); ciz(sec, a1);
      const yay = (x, y) => { for (const [s, d, X, Y] of [[x, y, 1, 0], [y, x, 0, 1]]) { bul.uniforms.t.value = s.texture; bul.uniforms.p.value.set(X / s.width, Y / s.height); ciz(bul, d); } }; yay(a1, a2); bul.uniforms.t.value = a1.texture; bul.uniforms.p.value.set(1.5 / a1.width, 1.5 / a1.height); ciz(bul, b1); yay(b1, b2); yay(b1, b2); }
      son.uniforms.k.value = k; ciz(son, null); renderer.autoClear = oto; } };
}
