---
name: roblox-workflow
description: End-to-end workflow for building Roblox games with a coding assistant - disk-first Luau with compile checks, prototype labs behind toggles, a swarm of cheap worker agents with one final reviewer, AI playtesters, scored review loops, visual design and VFX rules, Blender model creation, UI polish and progression systems. Use when starting or continuing any Roblox game task, planning multi-agent work, running a playtest or review round, or designing visuals, models, UI or progression for a Roblox experience.
---

# Roblox + a coding assistant workflow

This skill packs up what one Roblox developer learned building Roblox experiences with a coding assistant: one published city tycoon, plus many prototypes and test places (a shooter, a horde crawler, battleground test places, cutscenes). It tells you **how to work**. Domain facts (APIs, Luau rules) come from the Roblox docs, the Roblox Studio MCP skills and the companion knowledge vault.

Every technique below carries a status:

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, Play test, screenshot, score) at least once. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. Treat it as a suggestion. |

## The ten rules

1. **Plan, then build a prototype first.** New features go into a lab that only exists in Studio, behind a toggle (a Workspace attribute or a flag module), and wait for the owner's yes before they are hooked into the game. *Tested.*
2. **Source lives on disk.** Write Luau in files and compile-check it with `lune` (plus selene/StyLua when installed) before it goes near Studio. Push it into Studio as a packed `.rbxm`/`.rbxmx` or through ScriptEditorService. *Tested.*
3. **Never claim what you did not check.** "Saved", "tested" or "passed" needs evidence: a log line, a Play-test result, a screenshot. Record it in `docs/progress.md`. *Tested.*
4. **Use a swarm for the work, one final reviewer for the verdict.** Split independent tasks across cheap worker agents (lightweight model or midrange model builders, reviewers, verifiers, researchers) running in parallel. Use exactly **one** final-review model reviewer as the final quality gate. Worker swarm *Tested*; the single-final-review model gate *Used but unverified*.
5. **Review in scored rounds.** Brief reviewers with the owner's own wishes, score out of 10, fix and repeat, aiming for 9/10, until the stop rule fires. Act on the intent behind a review, not only its literal list. *Tested.*
6. **Play-test like players.** Run solo and multi-client Play tests, and AI tester personas by age group (young, teen, older) with their own checklists. Catch real errors through debug hooks, not only by reading code. Solo Play tests and debug hooks *Tested*; AI personas and multi-client *Used but unverified*.
7. **Get a style reference before detailing anything visual.** A style reference is about **shapes**. Keep the palette and lighting unless told to change them. *Tested.*
8. **Build effects from particles, beams, trails and textures, never from part shapes.** Layer core, glow, sparks, smoke and light. Get the motion right before adding VFX. *Tested.*
9. **Look for assets before you build.** Check asset packs, uploaded kits and skills before modelling from plain parts. Build characters from real catalog items on R6 rather than modelling them. *Tested.*
10. **Prefer small patches over restyles.** When asked to fix UI, fix the bugs. A full redesign needs its own approval. *Tested* (one audit redesign was reverted at the owner's request).

## Session loop

```
1. Read the vault Home note (long-term memory) and the project's handoff, if there is one.
2. Load the skills that fit (roblox-* domain skills, this skill's guides).
3. Plan: goal, acceptance criteria, task list -> docs/goal.md + docs/plan.md
4. Fan out: one worker agent per independent task (file boundaries never overlap).
5. Each worker: build -> lint/compile check -> report with evidence.
6. Cheap reviewers check each change against its brief. A verifier runs the checks.
7. Play-test (solo, then AI personas, then multi-client when networking changed).
8. One final reviewer scores the whole result against the owner's wishes.
9. Fix the top issues, re-score. Stop at 9/10, or when two rounds gain less than 0.3 (many real loops stopped at 7.5-8.5).
10. Log the session in the vault, update Home "Now", write docs/handoff.md.
```

## Guides

Read the guide for the task at hand. Each one starts with its own status legend.

| Guide | Use it for |
|---|---|
| [guides/01-roblox-dev-workflow.md](guides/01-roblox-dev-workflow.md) | disk-first Luau, lint and compile checks, pushing code into Studio, labs and toggles, backups |
| [guides/02-agent-orchestration.md](guides/02-agent-orchestration.md) | swarm layout, worker briefs, the single final-review model gate, goal/plan/progress files, context checkpoints |
| [guides/03-playtesting.md](guides/03-playtesting.md) | Studio Play tests over MCP, debug-hook error catching, AI tester personas, multi-client, device checks |
| [guides/04-review-process.md](guides/04-review-process.md) | scored review rounds, reviewer briefs, stop rules, honest score reporting |
| [guides/05-visual-design-and-vfx.md](guides/05-visual-design-and-vfx.md) | style references, layered VFX, lighting, review cameras |
| [guides/06-model-creation.md](guides/06-model-creation.md) | scripted Blender, kit style rules, silhouettes, budgets, export, asset QA |
| [guides/07-ui-improvements.md](guides/07-ui-improvements.md) | mobile-first UI, safe areas, one-colour windows, reference layouts, patch-not-restyle |
| [guides/08-progression-systems.md](guides/08-progression-systems.md) | core loop, rebirth, tiers and reveals, offline income, time rewards, economy tuning, policy gates |

Templates (agent briefs, reviewer brief, tester personas, `goal.md` skeleton) live in the guides. Helper scripts are in `scripts/`. Reusable worker briefs are in `examples/` in the repository (keep the downloaded repo for those).

## Swarm quick reference

| Role | Model | Does | Never does |
|---|---|---|---|
| Orchestrator | your main session | plans, splits work, merges results, talks to the owner | edits files a worker owns |
| Builder | lightweight model (midrange model for design-heavy work) | one scoped change inside a file boundary, runs the named check | widen scope, claim untested results |
| Researcher | lightweight model / midrange model | reads docs, vaults or code and returns a short answer | write project files |
| Reviewer | lightweight model | checks one change against its brief | fix things |
| Verifier | lightweight model | runs the real checks, reports PASS / FAIL / NOT RUN with evidence | fix things |
| Playtester | lightweight model / midrange model | plays as a persona, logs friction and bugs | change code |
| **Final reviewer** | **final-review model, one per round** | scores the whole result against the owner's wishes, ranks the fixes | build |

## Safety rails (always)

- Never put API keys, cookies, webhook URLs or Open Cloud keys in scripts or notes.
- Never insert free-model scripts without reading them: loggers with pre-filled webhooks and `require(<id>)` backdoors are common.
- Uploads (meshes, images, animations) and publishing happen only after the owner says yes. Some generators publish automatically, so check before you call them.
- Keep paid random items behind PolicyService checks and show the odds.
