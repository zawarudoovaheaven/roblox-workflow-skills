# Third-party skills: what is bundled, what is linked

The author's own work in this repository is MIT licensed (see `LICENSE`). Every third-party skill the workflow uses was checked for a licence before release.

- **Bundled:** copied here unchanged, with its licence and credit, because the licence allows redistribution.
- **Linked:** not copied. Install it from upstream. Either it has its own installer, its licence is unclear, or it was simply not needed here.
- **Not included:** no licence, a commercial licence, or content that belongs to others.

## Bundled

| What | Where in this repo | Licence | Credit |
|---|---|---|---|
| 29 `roblox-*` domain skills (analytics, animation-vfx, architecture, audio, building, camera, cloud, collaboration-mode, data, game-design, growth-design, gui, input, lighting, localization, luau-core, luau-patterns, luau-types, monetization, networking, npc-ai, performance, physics, player-psychology, publish-checklist, security, server-data, studio-mcp, tooling) | `vendor/roblox-*` | MIT, Copyright (c) 2026 TabooHarmony (a `LICENSE` file is in each folder) | [TabooHarmony/roblox-brain](https://github.com/TabooHarmony/roblox-brain) |

## Linked (recommended companions)

| What | Why you might want it | Licence | Get it |
|---|---|---|---|
| Superpowers | brainstorming, plans, TDD, subagent-driven development | MIT | [obra/superpowers](https://github.com/obra/superpowers) |
| Blender skills (blender-core, asset-qa, rigging, texturing and others) | scripted Blender modelling and QA | MIT (per skill frontmatter) | [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) |
| Xyzin R6 Animation | R6 character animation with QA gates | MIT | [XyzinNyan/Xyzins-R6-Animation-skill](https://github.com/XyzinNyan/Xyzins-R6-Animation-skill) |
| awesome-gamedev-agent-skills (router + disciplines) | engine-neutral game-feel, UI/UX, level design, save systems | Apache-2.0 | [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) |
| Impeccable | front-end and visual design discipline | Apache-2.0 (per frontmatter) | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| UI UX Pro Max | UI style and palette reference | MIT | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) |
| Codex plugin for Claude Code | optional second reviewer | Apache-2.0 | [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc) |
| context-mode | keeps large tool output out of the context window | Elastic License 2.0 (link only) | [mksglu/context-mode](https://github.com/mksglu/context-mode) |
| youtube-transcript | optional companion of `steam-study`: transcripts of devlog and review videos | MIT (per plugin.json) | [glebis/claude-skills](https://github.com/glebis/claude-skills) |
| Obsidian skills (defuddle, vault skills) | optional companions of `steam-study`: clean page text, notes in a vault | licence not checked here (link only) | [kepano/obsidian-skills](https://github.com/kepano/obsidian-skills) |
| graphify | turns a codebase or notes into a knowledge graph | Apache-2.0 | [safishamsi/graphify](https://github.com/safishamsi/graphify) |
| Pixel Art Studio | sprite and icon work | MIT | [Gamezxz/pixel-art-studio](https://github.com/Gamezxz/pixel-art-studio) |
| Marketing skills (ab-testing, ad-creative) | thumbnail/ad A/B thinking | MIT | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) |
| LihFolk plugin | Roblox systems, UI, VFX and worldbuilding skills | skills and notes CC BY 4.0, asset pack all rights reserved | from its own plugin marketplace |

## Not included

- Skills with no licence or unknown authorship, even when useful locally (some camera and render recipes, a stud-style UI skill that ships screenshots and asset ids from other games, a story-video pipeline whose author could not be confirmed).
- Commercial asset packs (model, icon and VFX packs) and anything marked "do not share".
- Licensed-product skills (Copilot Plus helpers) and Claude's built-in skills.
- Theme and backdrop plugins (non-commercial or unrelated licences).

If you are the author of something listed here and want a credit changed, please open an issue.
