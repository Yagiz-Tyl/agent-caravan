// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

export const home = () => process.env.AGENT_CARAVAN_HOME || path.join(os.homedir(), '.agent-caravan');
export const localDir = () => process.env.AGENT_CARAVAN_DIR || path.join(home(), 'events');

// Two random words that never leave this computer: one salts the ids in the log, the other opens the page.
// The first caller writes them, everyone else reads the same ones.
export function secret(name, dir = home()) {
  const f = path.join(dir, name);
  for (let i = 0; i < 3; i++) {
    try { const v = fs.readFileSync(f, 'utf8'); if (/^[0-9a-f]{32}$/.test(v)) return v; } catch { /* not there yet */ }
    try {
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      // Written aside and linked into place, so nobody ever reads half a word.
      const tmp = `${f}.${process.pid}`;
      fs.writeFileSync(tmp, randomBytes(16).toString('hex'), { mode: 0o600 });
      try { fs.linkSync(tmp, f); } catch (e) { if (e.code !== 'EEXIST') fs.renameSync(tmp, f); }
      fs.rmSync(tmp, { force: true });
    } catch { /* read-only home: try to read once more */ }
  }
  return '';
}

const KEEP_MS = 24 * 3600e3;
export function sweep(dir = localDir(), now = Date.now()) {
  let names = [];
  try { names = fs.readdirSync(dir); } catch { return; }
  for (const f of names) {
    if (!/^[0-9a-f]{12}\.(jsonl|pub)$/.test(f)) continue;
    const p = path.join(dir, f);
    try { if (now - fs.statSync(p).mtimeMs > KEEP_MS) fs.unlinkSync(p); } catch { /* another hook got it */ }
  }
}

// Cloud sessions share only the project folder. Nothing is written there unless someone
// switched it on for that project by creating agent-caravan/enabled.
export function cloudDir() {
  if (process.env.CLAUDE_CODE_REMOTE !== 'true') return null;
  const dir = process.env.AGENT_CARAVAN_CLOUD_DIR || '/mnt/project-files/agent-caravan/';
  return fs.existsSync(path.join(dir, 'enabled')) ? dir : null;
}
