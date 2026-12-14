# Roblox Claude Workflow Skills

**A Claude Code skill bundle for building Roblox games with an AI team.** It holds the workflow, the agent setup and the review habits one developer actually used to build a published city tycoon and a stack of prototypes with Claude Code, written down so you can reuse them.

> One main skill, eight guides, an orchestrator skill with worker agents, 29 bundled Roblox domain skills, and installers for Windows, macOS and Linux.

## What it does

When you ask Claude Code to work on a Roblox game, this skill makes it work like a small studio:

- **Plans first, prototypes second.** New features land in a Studio-only lab behind a toggle and wait for your yes before they touch the real game.
- **Keeps code on disk and checks it.** Luau is written to files, linted and compile-checked with `lune`, then pushed into Studio.
- **Runs a swarm, with one judge.** Independent tasks go to cheap parallel worker agents: builders, researchers, reviewers, verifiers and playtesters. Exactly **one Opus reviewer** scores the result at the end.
- **Play-tests like players.** Studio Play tests over MCP, real error catching through debug hooks, and AI tester personas for young, teen and older players.
- **Reviews in scored rounds** aiming for 9/10, with a stop rule, and reports scores honestly (many real loops ended at 7.5-8.5).
- **Knows the visual rules.** It gets a style reference first, builds VFX from layered particles rather than part shapes, makes models in scripted Blender with a QA gate, and fixes UI with small patches instead of restyles.
- **Designs progression with guard rails.** Covers rebirth, tiers, offline income and time rewards. Currency stays server-authoritative, and paid random items sit behind PolicyService checks with the odds shown.

## Who it is for

- Roblox developers who use **Claude Code** (CLI, desktop app or IDE) with a **Roblox Studio MCP** connection.
- Solo devs and small teams who want Claude to plan, delegate, test and review instead of writing one script at a time.
- Anyone curious how to run a multi-agent workflow with cheap workers and a single expensive reviewer.

## What is tested and what is not

Every technique in the guides is tagged:

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, Play test, screenshot, score) at least once. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. A suggestion, not a proven step. |

Tested, for example: disk-first Luau with lune checks, pushing scripts into Studio, labs behind toggles, the orchestrator with Haiku builder/reviewer/verifier, debug-hook Play tests, scored review loops, the policy gate.
Used but unverified, for example: three-client playtests with age-group AI testers, the single-Opus final gate, Codex as a second reviewer.
Idea, for example: real-phone test automation, Rokit toolchain.

## Download and install

**Option A — ZIP (no git needed)**
1. On this page click **Code → Download ZIP**, then unzip it.
2. Open a terminal in the unzipped folder.
3. Windows: `powershell -ExecutionPolicy Bypass -File .\install.ps1`
   macOS / Linux: `sh install.sh`
4. Restart Claude Code.

**Option B — git**
```sh
git clone https://github.com/zawarudoovaheaven/roblox-claude-workflow-skills.git
cd roblox-claude-workflow-skills
sh install.sh            # or: powershell -ExecutionPolicy Bypass -File .\install.ps1
```

The installer copies the skills to `~/.claude/skills/`, the agents to `~/.claude/agents/` and the `/master` command to `~/.claude/commands/`. Add `-Project` (PowerShell) or `--project` (sh) to install into the current project's `.claude/` folder instead. Existing skills with the same name are moved to `skills-backup/`, not deleted. Existing agents and commands are left alone.

**Manual install:** copy any folder from `skills/` or `vendor/` into `~/.claude/skills/`.

## Use it

Inside Claude Code, in your Roblox project folder:

```
Use the roblox-claude-workflow skill. Goal: add a daily reward chest to my tycoon. Prototype it in a lab first.
```
```
Use orchestration-loop. Goal: fix the five bugs in docs/bugs.md, with builder, reviewer and verifier agents and one Opus review at the end.
```
```
Run an AI playtest round: young, teen and older personas, on the first ten minutes of the game.
```
```
/master redesign the shop window for phones
```

## What is inside

```
skills/
  roblox-claude-workflow/   main skill: SKILL.md + guides/01-08
  orchestration-loop/       orchestrator procedure (goal, plan, delegate, verify, checkpoint)
  steam-study/              study public Steam store data and reviews for design lessons
vendor/roblox-*/            29 Roblox domain skills (MIT, TabooHarmony/roblox-brain)
examples/
  orchestration/            builder / reviewer / verifier agents, context-checkpoint hook, launchers
  workflow/                 compile_check.luau (lune) and make_rbxmx.py (pack scripts for Studio)
commands/master.md          /master: plan, aim high, self-review to 9/10
DEPENDENCIES.md             tools the workflow uses (all optional except Claude Code + Studio)
THIRD_PARTY.md              what is bundled, what is linked, and why
```

| Guide | Topic |
|---|---|
| 01 | Roblox dev workflow: disk-first Luau, lint, lune, pushing code, labs, backups |
| 02 | Agent orchestration: swarm layout, briefs, one Opus gate, goal files, checkpoints |
| 03 | Playtesting: MCP Play tests, debug hooks, AI personas, multi-client, devices |
| 04 | Review process: scored rounds, reviewer briefs, stop rules |
| 05 | Visual design and VFX |
| 06 | Model creation in Blender |
| 07 | UI improvements |
| 08 | Progression systems |

## Companion vaults

- **[roblox-dev-vault](https://github.com/zawarudoovaheaven/roblox-dev-vault)**: 211-note Obsidian vault of Roblox engine and Luau knowledge, with a link checker.
- **[claude-gamedev-vault](https://github.com/zawarudoovaheaven/claude-gamedev-vault)**: technique notes and recipes, plus a template for using Obsidian as Claude Code's long-term memory.

## Credits and licence

The author's own skills, guides and scripts are under the **MIT licence** (`LICENSE`). The bundled `roblox-*` skills are MIT, © 2026 TabooHarmony, from [roblox-brain](https://github.com/TabooHarmony/roblox-brain). Other recommended skills are linked, not copied. See [THIRD_PARTY.md](THIRD_PARTY.md).

Not affiliated with Roblox Corporation or Anthropic.
