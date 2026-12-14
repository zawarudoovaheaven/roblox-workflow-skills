# Roblox Workflow Skills

Portable guides, prompts and examples for building and testing Roblox games. Follow the guides manually or with a coding assistant of your choice. No assistant account is required to read the guides or copy the files.

The portable edition uses explicit handoffs instead of host-specific automation. Evidence labeled tested in the guides comes from earlier project runs, not from validation on every assistant.

## What it does

When you ask a coding assistant to work on a Roblox game, this skill makes it work like a small studio:

- **Plans first, prototypes second.** New features land in a Studio-only lab behind a toggle and wait for your yes before they touch the real game.
- **Keeps code on disk and checks it.** Luau is written to files, linted and compile-checked with `lune`, then pushed into Studio.
- **Runs a swarm, with one judge.** Independent tasks go to cheap parallel worker agents: builders, researchers, reviewers, verifiers and playtesters. Exactly **one final reviewer** scores the result at the end.
- **Play-tests like players.** Studio Play tests over MCP, real error catching through debug hooks, and AI tester personas for young, teen and older players.
- **Reviews in scored rounds** aiming for 9/10, with a stop rule, and reports scores honestly (many real loops ended at 7.5-8.5).
- **Knows the visual rules.** It gets a style reference first, builds VFX from layered particles rather than part shapes, makes models in scripted Blender with a QA gate, and fixes UI with small patches instead of restyles.
- **Designs progression with guard rails.** Covers rebirth, tiers, offline income and time rewards. Currency stays server-authoritative, and paid random items sit behind PolicyService checks with the odds shown.

## Who it is for

- Roblox developers who use **a coding assistant** (CLI, desktop app or IDE) with a **Roblox Studio MCP** connection.
- Solo devs and small teams who want the assistant to plan, delegate, test and review instead of writing one script at a time.
- Anyone curious how to run a multi-agent workflow with cheap workers and a single expensive reviewer.

## What is tested and what is not

Every technique in the guides is tagged:

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, Play test, screenshot, score) at least once. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. A suggestion, not a proven step. |

Tested, for example: disk-first Luau with lune checks, pushing scripts into Studio, labs behind toggles, the orchestrator with lightweight model builder/reviewer/verifier, debug-hook Play tests, scored review loops, the policy gate.
Used but unverified, for example: three-client playtests with age-group AI testers, the single final-reviewer gate, Codex as a second reviewer.
Idea, for example: real-phone test automation, Rokit toolchain.

## Download and install

Start with [the main workflow](skills/roblox-workflow/SKILL.md). Use it yourself or pass it to your chosen assistant as context. If the assistant cannot delegate tasks, follow the roles in sequence.

The optional installer copies skills, vendor references, prompts, and examples to an explicit destination and skips any existing destination folder. It does not touch assistant settings.

- Windows: `py -3 install.py C:\dev\roblox-workflow`
- macOS/Linux: `python3 install.py "$HOME/roblox-workflow"`

Read [Dependencies](DEPENDENCIES.md) for optional tools. Before switching sessions, save progress and the exact next action in `docs/handoff.md`, then reopen it in the next session.

## Use it

Example: plan a daily reward chest for a Roblox tycoon. Add it behind a toggle in a Studio-only test place, run the acceptance checks, and document results before proposing any move into the live game. See [the main workflow](skills/roblox-workflow/SKILL.md) for the test and review steps.

## What is inside

```
skills/
  roblox-workflow/   main skill: SKILL.md + guides/01-08
  orchestration-loop/       orchestrator procedure (goal, plan, delegate, verify, checkpoint)
  steam-study/              study public Steam store data and reviews for design lessons
vendor/roblox-*/            29 Roblox domain skills (MIT, TabooHarmony/roblox-brain)
examples/
  orchestration/            builder / reviewer / verifier briefs
  workflow/                 compile_check.luau (lune) and make_rbxmx.py (pack scripts for Studio)
commands/master.md          reusable prompt: plan, aim high, self-review to 9/10
DEPENDENCIES.md             optional tools and requirements by task
THIRD_PARTY.md              what is bundled, what is linked, and why
```

| Guide | Topic |
|---|---|
| 01 | Roblox dev workflow: disk-first Luau, lint, lune, pushing code, labs, backups |
| 02 | Agent orchestration: swarm layout, briefs, one final review, goal files, checkpoints |
| 03 | Playtesting: MCP Play tests, debug hooks, AI personas, multi-client, devices |
| 04 | Review process: scored rounds, reviewer briefs, stop rules |
| 05 | Visual design and VFX |
| 06 | Model creation in Blender |
| 07 | UI improvements |
| 08 | Progression systems |

## Companion vaults

- **[roblox-dev-vault](https://github.com/zawarudoovaheaven/roblox-dev-vault)**: 211-note Obsidian vault of Roblox engine and Luau knowledge, with a link checker.
- **[gamedev-vault](https://github.com/zawarudoovaheaven/gamedev-vault)**: technique notes and recipes, plus a template for using Obsidian as a coding assistant's long-term memory.

## Credits and licence

The author's own skills, guides and scripts are under the **MIT licence** (`LICENSE`). The bundled `roblox-*` skills are MIT, © 2026 TabooHarmony, from [roblox-brain](https://github.com/TabooHarmony/roblox-brain). Other recommended skills are linked, not copied. See [THIRD_PARTY.md](THIRD_PARTY.md).

Not affiliated with Roblox Corporation.
