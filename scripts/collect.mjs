// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Hook entry point. Must never slow Claude Code down, print anything, or fail loudly.
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { sanitize, setSalt, sumTokens } from '../lib/events.mjs';
import { localDir, cloudDir, secret, sweep } from '../lib/places.mjs';

const MAX_TRANSCRIPT = 40e6;

async function main() {
  const now = Date.now();
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  const raw = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  setSalt(secret('salt'));
  const ev = sanitize(raw, now);
  if (!ev) return;

  const transcript = ev.e === 'leave' ? raw.agent_transcript_path : ev.e === 'stop' ? raw.transcript_path : null;
  if (transcript) {
    try {
      if (fs.statSync(transcript).size < MAX_TRANSCRIPT) ev.tok = sumTokens(fs.readFileSync(transcript, 'utf8')) || undefined;
    } catch { /* no transcript, no total */ }
  }

  const dir = localDir();
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const log = path.join(dir, ev.s + '.jsonl');
  fs.appendFileSync(log, JSON.stringify(ev) + '\n', { mode: 0o600 });
  if (ev.e === 'start') sweep(dir, now);

  const cloud = cloudDir();
  if (cloud) await publish(log, dir, cloud, ev);
}

// The project folder is a slow network mount, so a busy team writes one small file every few seconds.
async function publish(log, dir, cloud, ev) {
  const mark = path.join(dir, ev.s + '.pub');
  const size = fs.statSync(log).size;
  const age = () => { try { return Date.now() - fs.statSync(mark).mtimeMs; } catch { return Infinity; } };
  if (ev.e !== 'end' && age() < 3000) {
    await sleep(1500);
    if (fs.statSync(log).size !== size && age() < 4000) return; // a newer event will publish
  }
  fs.writeFileSync(mark, '');
  const all = fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => { const { pn, ...e } = JSON.parse(l); return e; });
  const tools = all.filter((e) => e.e === 'tool' || e.e === 'tooldone').slice(-120);
  const oldest = tools[0]?.t ?? 0;
  const life = all.filter((e) => e.e !== 'tool' && e.e !== 'tooldone').slice(-200);
  const hires = all.filter((e) => e.hire && e.t < oldest).slice(-60);
  const events = [...life, ...hires, ...tools].sort((a, b) => a.t - b.t);
  fs.writeFileSync(path.join(cloud, ev.s + '.json'), JSON.stringify({ v: 1, events }));
}

main().catch(() => {}).finally(() => process.exit(0));
