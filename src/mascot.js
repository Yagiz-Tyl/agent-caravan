// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// The owner's stand-in: Claude Code's little block creature. Swap this file to seat somebody else.
import * as THREE from 'three';
import { Batch } from './kit.js';
export function maskot(mats) {
  const kok = new THREE.Group(), T = '#d97757', K = '#c4633f', parca = (f, x = 0, y = 0, z = 0) => { const b = new Batch(); f(b); const g = b.build(mats), m = new THREE.Group(); m.add(g); m.position.set(x, y, z); g.traverse((o) => o.layers.set(1)); kok.add(m); return m; };
  const govde = parca((b) => { b.box(1.02, .66, .56, T, 0, .33, 0, { r: .06, seg: 3 }); b.box(.98, .05, .52, K, 0, .025, 0, { r: .02 }); }, 0, .2, 0), goz = parca((b) => { for (const s of [-1, 1]) { b.box(.1, .19, .03, '#1d1210', s * .25, 0, 0, { r: .01, rough: .25 }); b.box(.03, .04, .01, '#ffffff', s * .25 + .02, .05, .018, { r: 0, glow: .8 }); } }, 0, .62, .285);
  const kol = [-1, 1].map((s) => parca((b) => b.box(.24, .18, .3, T, s * .11, 0, 0, { r: .05, seg: 3 }), s * .5, .48, 0)), bacak = [-.38, -.18, .18, .38].map((x) => parca((b) => b.box(.13, .26, .16, K, 0, -.11, 0, { r: .03 }), x, .24, .12));
  kok.visible = false; let var1 = 0, hiz = 0, y = 7;
  return { kok, otur(b) { var1 = b ? 1 : -1; if (b) { kok.visible = true; y = Math.max(y, 6); hiz = 0; } else hiz = 9; },
    update(t, dt, still, soru) { if (!kok.visible) return; if (still) { y = 0; kok.visible = var1 > 0; } else if (var1 > 0) { hiz -= 16 * dt; y += hiz * dt; if (y < 0) { y = 0; hiz = Math.abs(hiz) > 1.5 ? -hiz * .32 : 0; } } else { y += hiz * dt; if (y > 9) { kok.visible = false; y = 7; } }
      const ez = Math.max(-.22, Math.min(.12, y > .02 ? hiz * .012 : -Math.max(0, -hiz) * .05 + Math.sin(t * 2.1) * .012)); kok.position.y = .56 + y; kok.scale.set(1 - ez * .5, 1 + ez, 1 - ez * .5); kok.rotation.y = Math.sin(t * .6) * .16; goz.scale.y = (t % 3.7) < .12 ? .12 : 1; const s = soru ? 1 : 0; kol[1].rotation.z = s * (1.1 + Math.sin(t * 9) * .25) + Math.sin(t * 1.3) * .05; kol[0].rotation.z = -Math.sin(t * 1.3 + 1) * .05 - (y > .1 ? .9 : 0); bacak.forEach((b, i) => { b.rotation.x = -1.1 + Math.sin(t * 2.4 + i * 1.3) * .22; }); } };
}
