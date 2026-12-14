# Dependencies

Nothing here is required to *read* the skill. The tools below are what the workflow uses when it runs. Install only what you need.

| Tool | Needed for | Required? | Get it |
|---|---|---|---|
| [Claude Code](https://docs.claude.com/en/docs/claude-code) | running the skill | **Yes** | CLI, desktop app or IDE extension |
| Roblox Studio | everything in-game | **Yes** for Roblox work | [create.roblox.com](https://create.roblox.com) |
| A Roblox Studio MCP server | letting Claude read and edit the place, run Play tests, take screenshots | Strongly recommended | Roblox's built-in Studio MCP (Studio settings), or a community server |
| [aftman](https://github.com/LPGhatguy/aftman) | installing the Luau tools below | Recommended | `aftman self-install` |
| [lune](https://github.com/lune-org/lune) | compile-checking Luau on disk | Recommended | `aftman add lune-org/lune` |
| [selene](https://github.com/Kampfkarren/selene) | Luau linting | Optional | `aftman add Kampfkarren/selene` |
| [StyLua](https://github.com/JohnnyMorganz/StyLua) | Luau formatting | Optional | `aftman add JohnnyMorganz/StyLua` |
| [luau-lsp](https://github.com/JohnnyMorganz/luau-lsp) | type checking with Roblox types | Optional | `aftman add JohnnyMorganz/luau-lsp` |
| [Blender](https://www.blender.org) 4.x/5.x | model creation guide | Optional | blender.org |
| A Blender MCP add-on | driving Blender live from Claude | Optional | Blender's official MCP add-on, or a community one |
| [Obsidian](https://obsidian.md) | browsing the companion vaults | Optional | obsidian.md |
| Python 3.10+ | vault checker scripts, small helpers | Optional | python.org |
| [OpenAI Codex CLI](https://github.com/openai/codex) | optional second reviewer / generator | Optional | npm `@openai/codex` |

## Companion repositories

- **Roblox Dev Vault**: an Obsidian knowledge vault of Roblox engine, Luau, networking, UI, performance and monetisation notes. The domain knowledge this workflow looks up.
- **Claude Gamedev Vault**: a curated public copy of the author's Claude memory vault, with technique notes, recipes and a template for using an Obsidian vault as Claude Code's long-term memory.

Links are in the README.
