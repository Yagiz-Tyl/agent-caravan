# Agent Caravan

**Watch your Claude Code agents live in a 3D world.** Every project is a city on the back of a giant animal, and the whole caravan walks toward a paradise on the horizon.

![A giant tortoise and a whale carry small cities toward a sunset with floating gardens](media/horizon.gif)

Start Claude Code in a project and its giant rises from the sea. Agents take a seat in the workshop that fits their job, raise a hand when they need your approval, and leave when they are done.

## Install

You need [Claude Code](https://code.claude.com/docs) 2.1.139 or newer and [Node.js](https://nodejs.org) 18 or newer. In Claude Code, type:

```
/plugin marketplace add Yagiz-Tyl/agent-caravan
/plugin install agent-caravan@agent-caravan
```

Restart Claude Code. Then open the world whenever you like:

```
/agent-caravan:caravan
```

It opens in your browser from an address on your own computer. The address holds a private key, so other accounts on the same computer cannot look in; don't share it. To see a full world before your own agents arrive, press **Watch the sample team**.

The small server behind the page closes by itself half an hour after you close the last tab.

## What you can see

| | |
|---|---|
| ![Two project cities on a tortoise and a whale](media/world.jpg) | **The world.** One giant per project. A yellow label means someone there is waiting for you. |
| ![The caravan under the moon, with glowing jellyfish in the sea](media/night.jpg) | **Your own hour.** The sky follows your computer's clock: sunrise, day, sunset, and a night with lit lanterns. You can also pick one hour and keep it. |
| ![Cats editing a video at their desks](media/workshop.jpg) | **The workshops.** Agents sit by profession: foxes research, beavers code, rabbits test. Leads have a gold pennant. |
| ![A round table in a hot-air balloon](media/decision-centre.jpg) | **The decision centre.** Say you are here and a mascot takes your chair. |

The giants blink, look at you when you come close, and now and then do a small trick: the elephant showers, the whale blows. Dolphins and a humpback pass by day, glowing jellyfish by night. A switch in the side panel turns all of this off.

These pictures show the sample team. With your own agents you see who is working, thinking, waiting or finished, which model each one uses, and who hired whom.

## What stays private

Claude Code tells the plugin when something happens. The plugin keeps only this, in `~/.agent-caravan` on your computer:

- the time, and the kind of action, such as "reading files" or "running a command"
- scrambled ids that tell sessions, agents and actions apart; the random salt behind them stays on your computer
- the agent's type and the model's name
- the name of the project's folder, not its path
- total tokens used

Prompts, commands, file paths, file contents and results are never saved. The page is served to your own computer only and sends nothing out. A log is deleted once it is a day old, the next time you start Claude Code or open the world. The filter is one short file, [`lib/events.mjs`](lib/events.mjs), and [the tests](test/core.test.mjs) check that no secret gets through it.

## If something is off

- **The world stays empty.** Restart Claude Code after installing, then give it a task. If it is still empty, run `node --version` in the terminal where you start Claude Code. Without Node.js the plugin has no way to tell the world anything, and it stays quiet about it.
- **"Open Agent Caravan from Claude Code".** The page needs its key. Open it with `/agent-caravan:caravan` once and your browser remembers it.
- **A note about `interrupt.json` in `/plugin`.** Your Claude Code is too old to report the Esc key. Everything else works, but an agent you stop with Esc looks busy until your next message.

## Remove it

```
/plugin uninstall agent-caravan@agent-caravan
```

Then delete the `.agent-caravan` folder in your home folder. Nothing else is left behind.

## Not there yet

- After you approve something, the raised hand stays up until that task is done. Claude Code does not report the moment of approval.

- You approve in Claude Code. Approving from inside the world is planned.
- The Deputy and the Auditor act only in the sample world.
- Teams that run in Claude's cloud do not show up.
- The live view has been tried on Linux. If something breaks on Windows or macOS, please open an issue.

## Work on it

```
cd src
npm install
npm test
npm run build
```

There is no framework: the scene is plain [three.js](https://threejs.org). `src/dunya.js` is the entry point, `src/canli.js` seats real agents, `src/hikaye.js` runs the sample team, and `src/en.js` holds the English text. Names in the code are Turkish.

## License

© 2026 Yağız Tüylü. The source is open to read, and the program is offered under the [PolyForm Noncommercial License 1.0.0](LICENSE). You may use it, change it and share it for anything noncommercial, as long as the license and the [author lines](NOTICE) travel with every copy.

**Commercial use needs permission,** and that includes using it in a company's work. [Open an issue](https://github.com/Yagiz-Tyl/agent-caravan/issues) to ask.

The 3D models have terms of their own. They stay with the author under [their own terms](office/model/LICENSE.txt): you can use and share them as part of Agent Caravan, but not sell them or use them in another project. They were made with [Meshy](https://www.meshy.ai). Third-party notices are in [THIRD_PARTY.txt](THIRD_PARTY.txt). This project is not affiliated with Anthropic. Claude is a trademark of Anthropic, and the visitor in the owner's chair is drawn after the Claude Code mascot.
