// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Turns a raw Claude Code hook payload into the only record this tool ever keeps.
// Everything is allow-listed: prompts, commands, paths, tool output and tool names never pass.
import { createHash } from 'node:crypto';

const KIND = {
  Read: 'read', NotebookRead: 'read', LSP: 'read',
  Edit: 'write', Write: 'write', MultiEdit: 'write', NotebookEdit: 'write',
  Bash: 'run', PowerShell: 'run', Monitor: 'run', BashOutput: 'run', KillShell: 'run',
  Grep: 'search', Glob: 'search', ToolSearch: 'search',
  WebSearch: 'web', WebFetch: 'web',
  Agent: 'lead', Task: 'lead', SendMessage: 'lead', TaskStop: 'lead', TaskOutput: 'lead',
  TodoWrite: 'plan', TaskCreate: 'plan', TaskUpdate: 'plan', TaskList: 'plan', TaskGet: 'plan',
  EnterPlanMode: 'plan', ExitPlanMode: 'ask', AskUserQuestion: 'ask',
};
export const EVENTS = {
  SessionStart: 'start', SessionEnd: 'end', UserPromptSubmit: 'prompt', Stop: 'stop', StopFailure: 'error',
  SubagentStart: 'join', SubagentStop: 'leave',
  PreToolUse: 'tool', PostToolUse: 'tooldone', PostToolUseFailure: 'tooldone',
  PermissionRequest: 'wait', PermissionDenied: 'tooldone', Interrupt: 'cut',
};

// The salt is random and stays on this computer, so an id cannot be traced back to a folder by guessing its path.
let salt = '';
export const setSalt = (v) => { salt = v ?? ''; };
export const hash = (v) => createHash('sha256').update(salt + String(v)).digest('hex').slice(0, 12);
export const kindOf = (tool) => (Object.hasOwn(KIND, tool) ? KIND[tool] : 'other');

// Shapes of well-known keys: OpenAI/Anthropic, GitHub, GitLab, npm, Slack, AWS, JWT
const KEYLIKE = /^(sk|gh[pousr]|github_pat|glpat)[-_](?=.*\d)|^sk-(ant|proj|live|test)|^(sk|gh[pousr])_|^xox[abeprs]-|^(AKIA|ASIA)[A-Z0-9]{16}|^eyJ[\w-]{8}|[0-9a-f]{24,}|[A-Za-z0-9]{32,}/;
// Agent type is a name its author chose; keep it short and plain, and drop anything path- or key-like.
export function cleanType(v) {
  if (typeof v !== 'string') return undefined;
  const last = v.split(':').pop().trim();
  return /^[\p{L}][\p{L}\p{N} _-]{0,31}$/u.test(last) && !KEYLIKE.test(last) ? last : 'agent';
}
// The project's own folder name is the label on its giant. Odd or key-like names become a plain "Project".
export function cleanProject(cwd) {
  if (typeof cwd !== 'string') return undefined;
  const last = cwd.split(/[\\/]/).filter(Boolean).pop() ?? '';
  const ok = /^\.?[\p{L}\p{N}(][\p{L}\p{N}\p{M} ._()+#&'-]{0,39}$/u.test(last) && !KEYLIKE.test(last);
  return ok ? last : 'Project';
}
export function cleanModel(v) {
  const m = typeof v === 'string' && v.match(/\b(opus|sonnet|haiku|fable)\b/i);
  return m ? m[1].toLowerCase() : undefined;
}

export function sanitize(raw, now = Date.now()) {
  const e = raw && Object.hasOwn(EVENTS, raw.hook_event_name) ? EVENTS[raw.hook_event_name] : null;
  if (!e || !raw.session_id) return null;
  // Claude Code's own helper agents also end with SubagentStop, but with an empty type.
  if (e === 'leave' && (!raw.agent_id || !raw.agent_type)) return null;
  const out = { v: 1, t: now, e, s: hash(raw.session_id) };
  if (raw.agent_id) { out.a = hash(raw.agent_id); out.y = cleanType(raw.agent_type) ?? 'agent'; }
  if (raw.cwd) { out.p = hash(raw.cwd); out.pn = cleanProject(raw.cwd); }
  const m = cleanModel(raw.model);
  if (m) out.m = m;
  if (e === 'tool' || e === 'tooldone' || e === 'wait') {
    out.k = kindOf(raw.tool_name);
    if (raw.tool_use_id) out.u = hash(raw.tool_use_id);
    const input = raw.tool_input ?? {};
    // A permission request does not say which call it belongs to; the same scrambled input does. The random session id is mixed in.
    out.i = hash([raw.session_id, raw.agent_id, raw.tool_name, JSON.stringify(input)]);
    if (raw.tool_name === 'Agent' || raw.tool_name === 'Task') {
      out.hire = cleanType(input.subagent_type) ?? 'general-purpose';
      const res = raw.tool_response;
      if (res && typeof res === 'object') {
        if (res.agentId) out.c = hash(res.agentId);
        const cm = cleanModel(res.resolvedModel);
        if (cm) out.cm = cm;
      }
    }
    if (raw.tool_name === 'TaskStop' && e === 'tooldone' && raw.hook_event_name === 'PostToolUse') {
      const id = input.task_id ?? input.shell_id;
      if (id) out.fire = hash(id);
    }
  }
  return out;
}

// Sums usage numbers from a transcript. Only the numbers leave this function.
export function sumTokens(text) {
  const seen = new Map();
  for (const line of text.split('\n')) {
    if (!line.includes('"usage"')) continue;
    try {
      const msg = JSON.parse(line).message;
      const u = msg?.usage;
      if (!u) continue;
      // Input is re-sent every turn, so cached reads are left out of the total.
      seen.set(msg.id ?? seen.size, (u.input_tokens | 0) + (u.cache_creation_input_tokens | 0) + (u.output_tokens | 0));
    } catch { /* half-written last line */ }
  }
  let n = 0;
  for (const v of seen.values()) n += v;
  return n;
}
