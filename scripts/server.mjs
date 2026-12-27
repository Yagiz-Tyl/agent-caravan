// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Local server for the live page. Listens on this computer only and sends nothing out.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, timingSafeEqual } from 'node:crypto';
import { localDir, secret, sweep } from '../lib/places.mjs';

const OFFICE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'office');
const TYPE = { js: 'text/javascript; charset=utf-8', jpg: 'image/jpeg', webp: 'image/webp' };
// The only files served besides the page: the scene, its poster and the models
const ASSET = /^\/((?:model\/)?[a-z0-9-]+)\.(js|jpg|webp)$/;
const IDLE_MS = 30 * 60e3;

// Shows that a server is this version and belongs to this user, without sending the key.
export const version = () => { try { return JSON.parse(fs.readFileSync(new URL('../.claude-plugin/plugin.json', import.meta.url), 'utf8')).version; } catch { return ''; } };
export const proof = (key, nonce, ver) => createHash('sha256').update([key, ver, nonce].join(' ')).digest('hex');
const same = (a, b) => typeof a === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function startServer({ port = 4517, dir = localDir(), idle = IDLE_MS, key = secret('key') } = {}) {
  const ver = version();
  const clients = new Set();
  const files = new Map(); // name -> { pos, rest }
  let lastUse = Date.now(), swept = Date.now();
  sweep(dir);

  const recent = (st) => Date.now() - st.mtimeMs < 12 * 3600e3;
  function readNew() {
    const fresh = [];
    let names = [];
    try { names = fs.readdirSync(dir); } catch { return fresh; }
    for (const name of names) {
      if (!/^[0-9a-f]{12}\.jsonl$/.test(name)) continue;
      const full = path.join(dir, name);
      try {
        const st = fs.statSync(full);
        const f = files.get(name) ?? { pos: 0, rest: Buffer.alloc(0) };
        if (st.size < f.pos) { f.pos = 0; f.rest = Buffer.alloc(0); }
        if (st.size === f.pos || (!files.has(name) && !recent(st))) continue;
        const buf = Buffer.alloc(st.size - f.pos);
        const fd = fs.openSync(full, 'r');
        const n = fs.readSync(fd, buf, 0, buf.length, f.pos);
        fs.closeSync(fd);
        f.pos += n;
        const data = Buffer.concat([f.rest, buf.subarray(0, n)]);
        const cut = data.lastIndexOf(10) + 1;
        f.rest = data.subarray(cut);
        files.set(name, f);
        for (const line of data.subarray(0, cut).toString('utf8').split('\n')) {
          if (line) try { fresh.push(JSON.parse(line)); } catch { /* skip a damaged line */ }
        }
      } catch { /* file vanished */ }
    }
    return fresh.sort((a, b) => a.t - b.t);
  }
  let history = [];
  function poll() {
    const fresh = readNew();
    if (!fresh.length) return;
    history = history.concat(fresh).slice(-20000);
    const msg = `data: ${JSON.stringify(fresh)}\n\n`;
    for (const c of clients) c.write(msg);
  }

  const server = http.createServer((req, res) => {
    const { port: p } = server.address();
    const host = req.headers.host;
    const site = req.headers['sec-fetch-site'];
    // Host check stops DNS rebinding; the site check stops other pages from reading the office.
    const badOrigin = req.headers.origin && ![`http://127.0.0.1:${p}`, `http://localhost:${p}`].includes(req.headers.origin);
    const crossRead = site && site !== 'same-origin' && site !== 'none' && req.headers['sec-fetch-mode'] !== 'navigate';
    if (![`127.0.0.1:${p}`, `localhost:${p}`].includes(host) || badOrigin || crossRead || req.method !== 'GET') {
      res.writeHead(403).end();
      return;
    }
    lastUse = Date.now();
    const [url, query = ''] = req.url.split('?'), q = new URLSearchParams(query), name = `caravan-${p}`;
    // Other accounts on this computer can reach this port too, so the page and the events need the key from the user's own folder.
    const known = same((req.headers.cookie ?? '').split(/; */).find((c) => c.startsWith(name + '='))?.slice(name.length + 1), key);
    if (url === '/' && key && same(q.get('key') ?? '', key)) {
      res.writeHead(303, { location: '/', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'set-cookie': `${name}=${key}; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000` }).end();
    } else if (key && !known && (url === '/' || url === '/events')) {
      res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' }).end('Open Agent Caravan from Claude Code: /agent-caravan:caravan');
    } else if (url === '/') {
      res.writeHead(200, {
        'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'x-content-type-options': 'nosniff',
        'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data: blob:; font-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      });
      // After an update this folder can be gone while the old server still runs
      fs.readFile(path.join(OFFICE, 'index.html'), (err, body) => res.end(err ? 'Agent Caravan was updated. Open it again from Claude Code: /agent-caravan:caravan' : body));
    } else if (url === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ app: 'agent-caravan', version: ver, pid: process.pid, proof: proof(key, (q.get('n') ?? '').slice(0, 64), ver) }));
    } else if (url === '/events') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
      poll();
      res.write(`event: history\ndata: ${JSON.stringify(history)}\n\n`);
      clients.add(res);
      req.on('close', () => { clients.delete(res); lastUse = Date.now(); });
    } else {
      const m = ASSET.exec(url);
      fs.readFile(m ? path.join(OFFICE, `${m[1]}.${m[2]}`) : '', (err, body) => {
        if (err) res.writeHead(404).end();
        else res.writeHead(200, { 'content-type': TYPE[m[2]], 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }).end(body);
      });
    }
  });
  const timer = setInterval(() => {
    poll();
    if (Date.now() - swept > 3600e3) { swept = Date.now(); sweep(dir); }
    if (!clients.size && Date.now() - lastUse > idle) server.close(() => process.exit(0));
  }, 400);
  server.on('close', () => clearInterval(timer));
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () => ok(server));
  });
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  await startServer({ port: Number(process.argv[2]) || 4517 });
}
