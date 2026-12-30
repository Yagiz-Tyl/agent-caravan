// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { sanitize, setSalt, sumTokens, cleanType, cleanProject, hash } from '../server/events.mjs';
import { createOffice } from '../server/state.mjs';
import { bolum } from '../server/departments.mjs';
import { fileURLToPath } from 'node:url';
import { proof, startServer, version } from '../server/server.mjs';
import { secret, sweep } from '../server/places.mjs';
import { defter, temiz, ilkBos } from '../src/names.js';

const SECRET = 'sk-ant-SECRET-123';
const base = { session_id: 'sess', transcript_path: `/home/${SECRET}/t.jsonl`, cwd: `/home/${SECRET}`, model: 'claude-opus-5-6' };

test('no secret survives, in any field of any event', () => {
  const names = ['SessionStart', 'SessionEnd', 'UserPromptSubmit', 'Stop', 'StopFailure', 'SubagentStart', 'SubagentStop', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'PermissionRequest', 'PermissionDenied', 'Interrupt'];
  for (const hook_event_name of names) for (const tool_name of ['Bash', 'Agent', 'TaskStop', `mcp__${SECRET}__x`]) {
    const ev = sanitize({ ...base, hook_event_name, tool_name, agent_id: SECRET, agent_type: SECRET, prompt: SECRET, error: SECRET, tool_use_id: SECRET, last_assistant_message: SECRET,
      tool_input: { command: SECRET, file_path: SECRET, description: SECRET, prompt: SECRET, subagent_type: SECRET, task_id: SECRET }, tool_response: { agentId: SECRET, content: SECRET, resolvedModel: SECRET } });
    assert.ok(ev, hook_event_name);
    assert.ok(!JSON.stringify(ev).includes('SECRET'), JSON.stringify(ev));
  }
});
test('unknown events and helper agents are dropped', () => {
  assert.equal(sanitize({ ...base, hook_event_name: 'Notification' }), null);
  assert.equal(sanitize({ ...base, hook_event_name: 'constructor' }), null);
  assert.equal(sanitize({ ...base, hook_event_name: 'SubagentStop', agent_id: 'x', agent_type: '' }), null);
});
test('agent types keep readable names', () => {
  assert.equal(cleanType('my-plugin:reviewer'), 'reviewer');
  assert.equal(cleanType('Gözden geçiren'), 'Gözden geçiren');
  assert.equal(cleanType('/etc/passwd'), 'agent');
});
test('a project is known by its folder name only', () => {
  assert.equal(cleanProject('C:\\Users\\someone\\code\\My App'), 'My App');
  assert.equal(cleanProject('/home/someone/chess-coach/'), 'chess-coach');
  for (const n of ['sk-ant-abc', 'sk-proj-abc', 'ghp_abcdef', 'github_pat_11AB', 'glpat-x1y2z3', 'xoxb-12', 'AKIAIOSFODNN7EXAMPLE', 'eyJhbGciOiJIUzI1NiJ9']) assert.equal(cleanProject('/x/' + n), 'Project', n);
  for (const n of ['skills', 'sketch-app', 'sky', 'ghost-blog', 'gh-pages', 'akiahome', 'xoxo-shop', 'site (new)', "yağız's app", 'c++ & c#', '.dotfiles']) assert.equal(cleanProject('/x/' + n), n, n);
  assert.equal(cleanProject('/x/' + 'a1'.repeat(20)), 'Project');
  const o = createOffice(); o.apply(sanitize({ ...base, cwd: '/x/app', hook_event_name: 'SessionStart' }, 1)); o.apply(sanitize({ ...base, cwd: '/x/other', hook_event_name: 'Stop' }, 2));
  assert.equal(o.projects.get(hash('sess')).ad, 'app');
});
test('agents sit in the workshop their name suggests', () => {
  const want = { Explore: 'arastirma', 'frontend-dev': 'arayuz', 'backend-dev': 'sunucu', 'code-reviewer': 'test', 'ux-designer': 'tasarim', 'docs-writer': 'yayin', Plan: 'yonetim', 'software-engineer': 'arayuz', 'security-engineer': 'test', 'data-engineer': 'sunucu', 'web-developer': 'arayuz', 'status-page': 'arayuz', 'game-engine-dev': 'analiz', 'video-editor': 'cekim', 'general-purpose': 'arayuz' };
  for (const [name, room] of Object.entries(want)) assert.equal(bolum(name), room, name);
});
test('tokens count each message once', () => {
  const l = (id, o) => JSON.stringify({ message: { id, usage: { input_tokens: 10, output_tokens: o, cache_read_input_tokens: 999 } } });
  assert.equal(sumTokens([l('a', 1), l('a', 5), l('b', 2), '{"usage" broken'].join('\n')), 27);
});

const run = (...list) => { const o = createOffice(); let t = 1000; for (const r of list) o.apply(sanitize({ ...base, ...r }, t += 100)); return o; };
const pre = (tool_name, id, x = {}) => ({ hook_event_name: 'PreToolUse', tool_name, tool_use_id: id, ...x });
const post = (tool_name, id, x = {}) => ({ hook_event_name: 'PostToolUse', tool_name, tool_use_id: id, ...x });
const who = (agent_id, agent_type) => ({ agent_id, agent_type });

test('a nested team keeps track of who hired whom', () => {
  const o = run(
    { hook_event_name: 'UserPromptSubmit' },
    pre('Agent', 'u1', { tool_input: { subagent_type: 'builder' } }),
    { hook_event_name: 'SubagentStart', ...who('A', 'builder') },
    pre('Agent', 'u2', { ...who('A', 'builder'), tool_input: { subagent_type: 'Explore' } }),
    { hook_event_name: 'SubagentStart', ...who('B', 'Explore') });
  assert.equal(o.agents.get(hash('B')).boss, hash('A'));
  assert.equal(o.agents.get(hash('A')).boss, 'c' + hash('sess'));
});
test('stopping, resuming and firing', () => {
  const o = run({ hook_event_name: 'SubagentStart', ...who('A', 'x') }, { hook_event_name: 'SubagentStop', ...who('A', 'x') }, post('Read', 'late', who('A', 'x')));
  assert.equal(o.agents.get(hash('A')).status, 'left');
  o.apply(sanitize({ ...base, hook_event_name: 'SubagentStart', ...who('A', 'x') }, 5000));
  assert.equal(o.agents.size, 2 - 1);
  assert.equal(o.agents.get(hash('A')).status, 'working');
  o.apply(sanitize({ ...base, ...post('TaskStop', 'z', { tool_input: { task_id: 'A' } }) }, 6000));
  assert.equal(o.agents.get(hash('A')).fired, true);
});
test('waiting for approval ends when the tool finishes; parallel tools do not clear each other', () => {
  const o = run(pre('Bash', '1'), { hook_event_name: 'PermissionRequest', tool_name: 'Bash' });
  const c = o.agents.get('c' + hash('sess'));
  assert.equal(c.status, 'waiting');
  o.apply(sanitize({ ...base, ...post('Bash', '1') }, 9000));
  assert.deepEqual([c.status, c.kind], ['working', 'think']);
  o.apply(sanitize({ ...base, ...pre('Read', '2') }, 9100)); o.apply(sanitize({ ...base, ...pre('Bash', '3') }, 9200)); o.apply(sanitize({ ...base, ...post('Bash', '3') }, 9300));
  assert.equal(c.kind, 'read');
  o.apply(sanitize({ ...base, ...post('Grep', '4') }, 9400)); o.apply(sanitize({ ...base, ...pre('Grep', '4') }, 9390));
  assert.equal(c.kind, 'read');
});

const chief = (o) => o.agents.get('c' + hash('sess'));
const ask = (tool_name, x = {}) => ({ hook_event_name: 'PermissionRequest', tool_name, ...x });
const at = (o, t, r) => o.apply(sanitize({ ...base, ...r }, t));
test('a question stays open until that very call is over', () => {
  const o = createOffice(), rm = { tool_input: { command: 'rm x' } }, ls = { tool_input: { command: 'ls' } };
  at(o, 10, pre('Bash', '1', rm)); at(o, 11, pre('Bash', '2', ls)); at(o, 12, ask('Bash', rm));
  at(o, 13, post('Bash', '2', ls)); at(o, 14, pre('Read', '3')); at(o, 15, post('Read', '3'));
  assert.equal(chief(o).status, 'waiting');
  at(o, 16, post('Bash', '1', rm));
  assert.equal(chief(o).status, 'working');
  at(o, 15, ask('Bash', rm)); // arrives late, already answered
  assert.equal(chief(o).status, 'working');
  at(o, 20, pre('Bash', '4', rm)); at(o, 21, ask('Bash', rm)); // the same command again is a new question
  assert.equal(chief(o).status, 'waiting');
});
test('a filled-in answer closes the question it belongs to', () => {
  const o = createOffice();
  at(o, 1, pre('Read', 'r')); at(o, 2, pre('AskUserQuestion', 'q', { tool_input: { questions: [1] } })); at(o, 3, ask('AskUserQuestion', { tool_input: { questions: [1] } }));
  assert.equal(chief(o).status, 'waiting');
  at(o, 4, post('AskUserQuestion', 'q', { tool_input: { questions: [1], answers: [2] } }));
  assert.deepEqual([chief(o).status, chief(o).kind], ['working', 'read']);
});
test('Esc ends the turn and the helpers it was waiting for, not those in the background', () => {
  const hire = (id, type) => pre('Agent', id, { tool_input: { subagent_type: type } });
  const o = run(hire('u1', 'builder'), { hook_event_name: 'SubagentStart', ...who('A', 'builder') }, hire('u2', 'tester'), { hook_event_name: 'SubagentStart', ...who('B', 'tester') },
    post('Agent', 'u2', { tool_input: { subagent_type: 'tester' }, tool_response: { agentId: 'B' } }), ask('Bash'), { hook_event_name: 'Interrupt' });
  assert.deepEqual([chief(o).status, o.agents.get(hash('A')).status, o.agents.get(hash('B')).status], ['idle', 'left', 'working']);
});
test('events that arrive late change nothing', () => {
  const o = createOffice();
  at(o, 10, { hook_event_name: 'UserPromptSubmit' }); at(o, 20, { hook_event_name: 'Stop' }); at(o, 15, pre('Bash', '1')); at(o, 16, ask('Bash'));
  assert.equal(chief(o).status, 'idle');
  at(o, 30, { hook_event_name: 'SessionEnd' }); at(o, 25, { hook_event_name: 'UserPromptSubmit' }); at(o, 31, post('Bash', '1'));
  assert.equal(chief(o).status, 'left');
  o.tidy(100000); assert.equal(o.agents.size, 0);
  at(o, 29, pre('Read', '2')); assert.equal(o.agents.size, 0);
  at(o, 100001, { hook_event_name: 'SessionStart' }); assert.equal(chief(o).status, 'idle');
});
test('a quiet team is forgotten, but not while it waits for you', () => {
  const H = 3600e3, o = createOffice(); at(o, 1, pre('Bash', '1')); at(o, 2, ask('Bash'));
  o.tidy(2 * H); assert.equal(chief(o).status, 'waiting');
  o.tidy(13 * H); assert.equal(chief(o).status, 'left');
  const p = createOffice(); at(p, 1, pre('Bash', '1')); p.tidy(H); assert.equal(chief(p).status, 'left');
});

const collector = fileURLToPath(new URL('../server/collect.mjs', import.meta.url));
const collect = (input, env) => spawnSync(process.execPath, [collector], { input, env: { ...process.env, CLAUDE_CODE_REMOTE: '', AGENT_CARAVAN_HOME: HOME, ...env }, encoding: 'utf8' });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'caravan-')), HOME = tmp();

test('collector stays silent on bad input and never writes to the project folder unless enabled', () => {
  const dir = tmp(), cloud = tmp();
  const bad = collect('not json', { AGENT_CARAVAN_DIR: dir });
  assert.deepEqual([bad.status, bad.stdout, bad.stderr], [0, '', '']);
  const env = { AGENT_CARAVAN_DIR: dir, AGENT_CARAVAN_CLOUD_DIR: cloud, CLAUDE_CODE_REMOTE: 'true' };
  collect(JSON.stringify({ ...base, hook_event_name: 'SessionStart' }), env);
  assert.deepEqual(fs.readdirSync(cloud), []);
  fs.writeFileSync(path.join(cloud, 'enabled'), '');
  collect(JSON.stringify({ ...base, hook_event_name: 'UserPromptSubmit' }), env);
  setSalt(secret('salt', HOME)); const id = hash('sess'); setSalt('');
  const doc = JSON.parse(fs.readFileSync(path.join(cloud, id + '.json'), 'utf8'));
  assert.deepEqual(doc.events.map((e) => e.e), ['start', 'prompt']);
  assert.notEqual(id, hash('sess'));
});
test('old logs go, new ones and other files stay', () => {
  const dir = tmp(), old = new Date(Date.now() - 25 * 3600e3);
  for (const f of ['aaaaaaaaaaaa.jsonl', 'bbbbbbbbbbbb.jsonl', 'notes.txt']) fs.writeFileSync(path.join(dir, f), '');
  for (const f of ['aaaaaaaaaaaa.jsonl', 'notes.txt']) fs.utimesSync(path.join(dir, f), old, old);
  sweep(dir);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['bbbbbbbbbbbb.jsonl', 'notes.txt']);
});

const get = (port, headers = {}, p = '/health') => new Promise((ok) => http.get({ port, host: '127.0.0.1', path: p, headers }, (r) => { r.resume(); ok(r.statusCode); }));
test('server refuses other hosts and other sites, and streams new events', async () => {
  const dir = tmp();
  const key = 'k'.repeat(32), server = await startServer({ port: 0, dir, key });
  const { port, address } = server.address();
  assert.equal(address, '127.0.0.1');
  assert.equal(await get(port), 200);
  assert.equal(await get(port, { host: 'evil.example' }), 403);
  assert.equal(await get(port, {}, '/caravan.js'), 200);
  assert.equal(await get(port, {}, '/model/tosbaga.webp'), 200);
  for (const p of ['/../package.json', '/model/../../package.json', '/%2e%2e/package.json', '/index', '/model/']) assert.equal(await get(port, {}, p), 404, p);
  assert.equal(await get(port, { origin: 'https://evil.example' }), 403);
  assert.equal(await get(port, { 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'no-cors' }), 403);
  // Without this user's key there is no page and no stream
  for (const p of ['/', '/events', '/?key=wrong']) assert.equal(await get(port, {}, p), 403, p);
  const door = await new Promise((ok) => http.get({ port, host: '127.0.0.1', path: '/?key=' + key }, (r) => { r.resume(); ok(r); }));
  assert.deepEqual([door.statusCode, door.headers.location], [303, '/']);
  const cookie = door.headers['set-cookie'][0].split(';')[0];
  assert.match(door.headers['set-cookie'][0], /HttpOnly; SameSite=Strict/);
  assert.equal(await get(port, { cookie }, '/'), 200);
  assert.equal(await get(port, { cookie, origin: 'https://evil.example' }, '/events'), 403);
  const health = await (await fetch(`http://127.0.0.1:${port}/health?n=abc`)).text();
  assert.equal(JSON.parse(health).proof, proof(key, 'abc', version()));
  assert.ok(!health.includes(key));
  const seen = await new Promise((ok) => {
    let text = '';
    const req = http.get({ port, host: '127.0.0.1', path: '/events', headers: { cookie } }, (r) => {
      r.setEncoding('utf8');
      r.on('data', (d) => { text += d; if (text.includes('"join"')) { req.destroy(); ok(text); } });
      collect(JSON.stringify({ ...base, hook_event_name: 'SubagentStart', ...who('A', 'x') }), { AGENT_CARAVAN_DIR: dir });
    });
    req.on('error', () => {});
  });
  assert.match(seen, /event: history/);
  server.closeAllConnections(); server.close();
});
test('opening twice uses the same server, and a stranger on the port is left alone', { timeout: 30000 }, async () => {
  const home = tmp(), env = { ...process.env, AGENT_CARAVAN_HOME: home }, opener = fileURLToPath(new URL('../server/open.mjs', import.meta.url));
  const open = () => new Promise((ok) => { let out = ''; const c = spawn(process.execPath, [opener, '--no-browser'], { env, cwd: home }); c.stdout.on('data', (d) => { out += d; }); c.on('close', () => ok(out.trim())); });
  // Same program, someone else's key
  const other = await startServer({ port: 4517, dir: tmp(), key: 'z'.repeat(32) }).catch(() => null);
  const first = await open(), second = await open();
  assert.equal(first, second);
  const u = new URL(first);
  assert.notEqual(u.port, '4517');
  assert.equal(u.searchParams.get('key'), secret('key', home));
  const stop = await (await fetch(`${u.origin}/health`)).json();
  assert.equal(stop.version, version());
  process.kill(stop.pid);
  other?.closeAllConnections(); other?.close();
});
test('a name given to an agent lasts, is plain text and can be taken back', () => {
  const kutu = {}, depo = { getItem: (k) => kutu[k] ?? null, setItem: (k, v) => { kutu[k] = v; } };
  assert.equal(defter(depo).ver('proje|Explore|1', '  Pamuk\n Prenses '), 'Pamuk Prenses');
  assert.equal(defter(depo).al('proje|Explore|1'), 'Pamuk Prenses');
  assert.equal(defter(depo).al('proje|Explore|2'), null);
  assert.equal(defter(depo).ver('proje|Explore|1', '   '), null);
  assert.equal(defter(depo).al('proje|Explore|1'), null);
  assert.equal(defter({ getItem: () => '[broken', setItem() { throw new Error('full'); } }).ver('a', 'b'), 'b');
  assert.equal([...temiz('🐢'.repeat(40))].length, 24);
  assert.equal(defter(depo).al('constructor'), null);
  assert.deepEqual([ilkBos([]), ilkBos([1, 3]), ilkBos([2])], [1, 2, 1]);
});
