# Agent Caravan

**Watch your Claude Code agents work in a live 3D world.** Every project is a city on the back of a giant animal, and every agent has a seat in it.

[![Six giant animals, an elephant, a tortoise, a dragon, a crab, a whale and a hippo, walk through the sea with small cities on their backs](media/caravan.webp)](https://yagiz-tyl.github.io/agent-caravan/)

**[Try the live demo in your browser](https://yagiz-tyl.github.io/agent-caravan/)**, with a sample team and nothing to install.

## Install

You need [Claude Code](https://code.claude.com/docs) 2.1.139 or newer and [Node.js](https://nodejs.org) 18 or newer. In Claude Code, type:

```
/plugin marketplace add Yagiz-Tyl/agent-caravan
/plugin install agent-caravan@agent-caravan
```

Restart Claude Code, then open the world:

```
/agent-caravan:caravan
```

It opens in your browser. No agents yet? Press **Watch the sample team**.

## What you see

| | |
|---|---|
| ![Two project cities on a tortoise and a whale](media/world.jpg) | **One giant per project.** A yellow label means an agent there is waiting for you. |
| ![Cats editing a video at their desks](media/workshop.jpg) | **Agents sit by profession.** Foxes research, beavers code, rabbits test. You see who is working, waiting or done. Click one to give it a name of your own. |
| ![The caravan under the moon, walking toward islands of castles, waterfalls and giant trees](media/night.jpg) | **The sky follows your clock.** Sunrise, day, sunset, and a night with lit lanterns. |

These pictures show the sample team.

## Privacy

Everything stays on your computer. The plugin notes the time, the kind of action (such as "reading files"), the agent's type, the model, the tokens used and the name of the project's folder. It never saves prompts, commands, file paths or file contents. Names you give to agents stay in your browser. See the filter in [`server/events.mjs`](server/events.mjs).

The page's address holds a private key, so don't share it.

## Good to know

- You still approve things in Claude Code. A raised hand stays up until that task is done.
- Agents that run in Claude's cloud do not show up.
- If the world stays empty, restart Claude Code, give it a task, and check that `node --version` works in your terminal.
- To remove it: `/plugin uninstall agent-caravan@agent-caravan`, then delete the `.agent-caravan` folder in your home folder.

Something broken? [Open an issue](https://github.com/Yagiz-Tyl/agent-caravan/issues).

## Where things are

| Folder | What is in it |
|---|---|
| [`src/`](src) | The 3D world's source, plain [three.js](https://threejs.org). Start at `main.js`. |
| [`server/`](server) | What runs on your computer: it collects the events and serves the page. |
| [`world/`](world) | The built page and the 3D models. |
| [`demo/`](demo) | The same world as a stand-alone page with the sample team. |
| [`hooks/`](hooks), [`skills/`](skills) | How the plugin connects to Claude Code. |
| [`test/`](test) | The tests. |

To change it, run `npm install`, `npm test` and `npm run build` inside `src/`. Function names in the code are Turkish, comments are English.

## License

© 2026 Yağız Tüylü. Free to use, change and share for noncommercial purposes under the [PolyForm Noncommercial License 1.0.0](LICENSE). Keep the [author lines](NOTICE) with every copy. **Commercial use, including at a company, needs permission:** [ask here](https://github.com/Yagiz-Tyl/agent-caravan/issues).

The 3D models have [their own terms](world/model/LICENSE.txt) and may not be sold or used in another project. Other notices: [NOTICE](NOTICE), [THIRD_PARTY.txt](THIRD_PARTY.txt). Not affiliated with Anthropic.

Contact: yagizztuylu@gmail.com
