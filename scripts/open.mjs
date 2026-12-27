// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Starts the local server if it is not running, then opens it in the browser.
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { secret } from '../lib/places.mjs';
import { proof, version } from './server.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const key = secret('key'), ver = version();
// Ours only if it is this version and knows this user's key; an older one closes by itself when nobody watches.
const probe = async (port) => {
  try {
    const n = randomBytes(8).toString('hex');
    const r = await fetch(`http://127.0.0.1:${port}/health?n=${n}`, { signal: AbortSignal.timeout(800) });
    return (await r.json()).proof === proof(key, n, ver) ? 'ours' : 'taken';
  } catch (e) { return e?.cause?.code === 'ECONNREFUSED' ? 'free' : 'taken'; }
};

let port;
for (let p = 4517; p < 4527 && !port; p++) {
  const s = await probe(p);
  if (s === 'ours') port = p;
  if (s === 'free') {
    spawn(process.execPath, [path.join(here, 'server.mjs'), String(p)], { detached: true, stdio: 'ignore', windowsHide: true, cwd: os.homedir() }).unref();
    for (let i = 0; i < 25 && !port; i++) { await sleep(200); if (await probe(p) === 'ours') port = p; }
  }
}
if (!port) { console.error('Agent Caravan could not start: ports 4517-4526 are busy.'); process.exit(1); }

const url = `http://127.0.0.1:${port}/${key ? `?key=${key}` : ''}`;
if (!process.argv.includes('--no-browser')) {
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  const child = spawn(cmd, args, { detached: true, stdio: 'ignore' });
  child.on('error', () => {});
  child.unref();
  await sleep(300);
}
console.log(url);
