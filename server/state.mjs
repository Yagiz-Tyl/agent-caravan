// Agent Caravan, © 2026 Yağız Tüylü. PolyForm Noncommercial 1.0.0, see LICENSE and NOTICE.
// Events in, a picture of who is doing what out. Pure, shared by the page and the tests.
export function createOffice() {
  const agents = new Map();
  const hires = [];            // Agent calls whose worker has not walked in yet
  const teams = new Map();     // session -> order of arrival
  const ended = new Map();     // session -> when it said goodbye
  const projects = new Map();  // session -> { id, ad }, from the first event that names one

  const chiefId = (s) => 'c' + s;
  const idOf = (ev) => (ev.a ? ev.a : chiefId(ev.s));

  function person(ev, id = idOf(ev)) {
    let p = agents.get(id);
    if (!p) {
      if (!teams.has(ev.s)) teams.set(ev.s, teams.size + 1);
      p = {
        id, team: ev.s, teamNo: teams.get(ev.s), chief: !ev.a, type: ev.y, model: undefined, boss: ev.a ? chiefId(ev.s) : null,
        status: 'idle', kind: null, since: ev.t, joined: ev.t, seen: ev.t, tokens: 0, open: new Map(), asking: new Map(), done: new Map(), closed: [], fired: false, halted: 0,
      };
      agents.set(id, p);
    }
    return p;
  }
  function set(p, status, kind, t) {
    if (p.status !== status || p.kind !== kind) p.since = t;
    p.status = status; p.kind = kind;
  }
  // Someone who asked keeps waiting until that very call is over, whatever their other calls do meanwhile.
  function settle(p, t) {
    const open = [...p.open.values()], ask = [...p.asking.values()].pop() ?? open.find((o) => o.k === 'ask')?.k;
    if (ask) set(p, 'waiting', ask, t);
    else set(p, 'working', open.length ? open[open.length - 1].k : 'think', t);
  }
  // The turn is over: nothing is open any more, and events from before this moment have nothing left to say.
  function halt(p, status, t, kind = null) {
    p.open.clear(); p.asking.clear(); p.halted = Math.max(p.halted, t); set(p, status, kind, t);
  }

  // Stopping an agent sends no SubagentStop, for it or for the helpers it hired.
  function dismiss(p, t) {
    if (p.status === 'left') return;
    p.fired = true; halt(p, 'left', t);
    for (const q of agents.values()) if (q.boss === p.id) dismiss(q, t);
  }

  function apply(ev) {
    if (!ev || ev.v !== 1) return;
    // Hooks run side by side, so a late event must not bring back a person or a session that just left.
    if (ev.t <= (ended.get(ev.s) ?? 0)) return;
    if (!['join', 'leave', 'start', 'prompt'].includes(ev.e)) {
      const known = agents.get(idOf(ev));
      if (known?.status === 'left' && ev.t - known.since < 5000) return;
    }
    if (ev.p && !projects.has(ev.s)) projects.set(ev.s, { id: ev.p, ad: ev.pn ?? '' });
    const p = person(ev);
    p.seen = Math.max(p.seen, ev.t);
    if (ev.m) p.model = ev.m;
    if (ev.tok) p.tokens = ev.tok;
    switch (ev.e) {
      case 'start': if (p.status === 'left') set(p, 'idle', null, ev.t); break;
      case 'prompt': halt(p, 'working', ev.t, 'think'); break;
      case 'join': {
        const i = hires.findIndex((h) => h.s === ev.s && h.type === ev.y);
        if (i >= 0) { p.boss = hires[i].by; p.via = hires[i].u; hires.splice(i, 1); }
        p.fired = false; halt(p, 'working', ev.t, 'think');
        break;
      }
      case 'leave': halt(p, 'left', ev.t); break;
      case 'tool':
        if (ev.t < p.halted || (ev.u && p.closed.includes(ev.u))) break;
        if (ev.hire) hires.push({ s: ev.s, type: ev.hire, by: p.id, u: ev.u });
        p.open.set(ev.u ?? 'x', { k: ev.k, i: ev.i });
        settle(p, ev.t);
        break;
      case 'wait':
        if (ev.t < p.halted || ev.t <= (p.done.get(ev.i) ?? 0)) break;
        p.asking.set(ev.i ?? 'x', ev.k); settle(p, ev.t);
        break;
      case 'tooldone': {
        // Claude Code may fill in the input before the call runs, so go by the call's first input too.
        for (const i of [ev.i, p.open.get(ev.u)?.i]) if (i) { p.asking.delete(i); p.done.delete(i); p.done.set(i, ev.t); }
        if (p.done.size > 40) p.done.delete(p.done.keys().next().value);
        if (ev.u) { p.open.delete(ev.u); p.closed.push(ev.u); if (p.closed.length > 40) p.closed.shift(); }
        else p.open.clear();
        if (!p.open.size) p.asking.clear();
        if (ev.hire) {
          const i = hires.findIndex((h) => h.u && h.u === ev.u);
          if (i >= 0) hires.splice(i, 1);
          const c = ev.c && agents.get(ev.c);
          if (c) { c.boss = p.id; if (ev.cm) c.model ??= ev.cm; }
        }
        const f = ev.fire && agents.get(ev.fire);
        if (f) dismiss(f, ev.t);
        if (ev.t >= p.halted) settle(p, ev.t);
        break;
      }
      case 'cut': // Esc: the helpers whose call was still running stop with it, those in the background go on
        for (const q of agents.values()) if (q.boss === p.id && q.via && p.open.has(q.via)) dismiss(q, ev.t);
        halt(p, 'idle', ev.t); break;
      case 'stop': halt(p, 'idle', ev.t); break;
      case 'error': halt(p, 'error', ev.t); break;
      case 'end':
        ended.set(ev.s, ev.t);
        for (const q of agents.values()) if (q.team === ev.s && q.status !== 'left') halt(q, 'left', ev.t);
        break;
    }
  }

  // Forget people who left a while ago, and teams that went quiet without saying goodbye.
  // A team with an open question may stay quiet for hours: the answer is up to you.
  function tidy(now, { left = 45e3, silent = 45 * 60e3, asked = 12 * 3600e3 } = {}) {
    const alive = new Map(), asks = new Set();
    for (const p of agents.values()) { alive.set(p.team, Math.max(alive.get(p.team) ?? 0, p.seen)); if (p.status === 'waiting') asks.add(p.team); }
    for (const p of agents.values()) {
      if (p.status !== 'left' && now - alive.get(p.team) > (asks.has(p.team) ? asked : silent)) halt(p, 'left', now);
      if (p.status === 'left' && now - p.since > left) agents.delete(p.id);
    }
  }
  return { agents, projects, apply, tidy };
}
