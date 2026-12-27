---
name: caravan
description: Opens Agent Caravan, the live 3D world that shows which Claude Code agents are working and what each one is doing. Use when the user asks to open the caravan, see or watch their agents, or says "kervanı aç".
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/open.mjs":*)
---

Run this once and give the user the address it prints. The key in it is only for them. The page opens in their browser by itself.

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/open.mjs"
```

In a cloud session the page would open on the cloud machine, where the user cannot see it. Tell them that instead of running it.
