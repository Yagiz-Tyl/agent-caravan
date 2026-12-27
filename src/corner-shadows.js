// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Soft dark where furniture and walls meet the floor. Worked out once per city, seen from above, then only one picture is read while drawing.
import * as THREE from 'three';
const N = 1024, EN = 42, F = N / EN; // four centimetres a dot
export const KOSE = { bas: 'uniform sampler2D kose; float koseK;', renk: `{ vec2 q = texture2D(kose, vYer.xz / ${EN}. + .5).rg; float h = vYer.y - (q.g * 8. - 2.); koseK = q.r * smoothstep(-.2, -.05, h) * (1. - smoothstep(.03, .6, h)) * (1. - smoothstep(.05, .10, h) * smoothstep(.3, .8, vYon.y)); }`,
  isik: 'reflectedLight.indirectDiffuse *= 1. - .85 * koseK; reflectedLight.directDiffuse *= 1. - .6 * koseK;' };
function bulanik(a, r, b) { // two box passes each way
  for (let k = 0; k < 2; k++) for (const [d, s] of [[1, N], [N, 1]]) { for (let i = 0; i < N; i++) { let t = 0; const o = i * s; for (let j = -r; j < N; j++) { if (j + r < N) t += a[o + (j + r) * d]; if (j - r - 1 >= 0) t -= a[o + (j - r - 1) * d]; if (j >= 0) b[o + j * d] = t / (2 * r + 1); } } [a, b] = [b, a]; }
  return a; }
// geo: everything built in the city. zemin: [x, y, z] of each workshop floor
export function koseGolge(geo, zemin, R = 5.2) {
  const P = geo.attributes.position.array, T = geo.index.array, dolu = new Float32Array(N * N), yer = new Float32Array(N * N).fill(-99), px = (v) => (v + EN / 2) * F;
  for (const [x, y, z] of zemin) for (let j = Math.max(0, Math.floor(px(z - R))); j < Math.min(N, px(z + R)); j++) for (let i = Math.max(0, Math.floor(px(x - R))); i < Math.min(N, px(x + R)); i++) { const o = j * N + i; let en = 1e9; for (const [a, b, c] of zemin) { const d = (i / F - EN / 2 - a) ** 2 + (j / F - EN / 2 - c) ** 2; if (d < en) { en = d; yer[o] = b; } } }
  for (let t = 0; t < T.length; t += 3) { const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, cx = Math.round(px((P[a] + P[b] + P[c]) / 3)), cz = Math.round(px((P[a + 2] + P[b + 2] + P[c + 2]) / 3)); if (cx < 0 || cz < 0 || cx >= N || cz >= N) continue; const y = yer[cz * N + cx]; if (y < -9) continue; const alt = Math.min(P[a + 1], P[b + 1], P[c + 1]) - y, ust = Math.max(P[a + 1], P[b + 1], P[c + 1]) - y; if (ust < .07 || alt > .75) continue; const k = 1 - Math.max(0, alt) / .8;
    const x0 = px(P[a]), z0 = px(P[a + 2]), x1 = px(P[b]), z1 = px(P[b + 2]), x2 = px(P[c]), z2 = px(P[c + 2]), al = (x1 - x0) * (z2 - z0) - (x2 - x0) * (z1 - z0), nokta = (x, z) => { const o = Math.floor(z) * N + Math.floor(x); if (dolu[o] < k) dolu[o] = k; };
    if (Math.abs(al) < 2) { const u = Math.ceil(Math.max(Math.hypot(x1 - x0, z1 - z0), Math.hypot(x2 - x1, z2 - z1), Math.hypot(x0 - x2, z0 - z2))) || 1; if (u > 400) continue; for (let s = 0; s <= u; s++) { const f = s / u; nokta(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f); nokta(x1 + (x2 - x1) * f, z1 + (z2 - z1) * f); nokta(x2 + (x0 - x2) * f, z2 + (z0 - z2) * f); } continue; }
    const s = Math.sign(al); for (let j = Math.floor(Math.min(z0, z1, z2)); j <= Math.max(z0, z1, z2); j++) for (let i = Math.floor(Math.min(x0, x1, x2)); i <= Math.max(x0, x1, x2); i++) { const x = i + .5, z = j + .5; if (((x1 - x0) * (z - z0) - (x - x0) * (z1 - z0)) * s >= 0 && ((x2 - x1) * (z - z1) - (x - x1) * (z2 - z1)) * s >= 0 && ((x0 - x2) * (z - z2) - (x - x2) * (z0 - z2)) * s >= 0) nokta(x, z); } }
  const B = new Float32Array(N * N), dar = bulanik(dolu.slice(), 2, B), D = new Uint8Array(N * N * 2), C = new Float32Array(N * N), gen = bulanik(dolu, 7, C);
  for (let o = 0; o < N * N; o++) { D[o * 2] = Math.min(255, (Math.min(1, dar[o] * 1.3) * .5 + Math.min(1, gen[o] * 2.1) * .55) * 250); D[o * 2 + 1] = Math.round((Math.max(-2, yer[o]) + 2) / 8 * 255); }
  const t = new THREE.DataTexture(D, N, N, THREE.RGFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
