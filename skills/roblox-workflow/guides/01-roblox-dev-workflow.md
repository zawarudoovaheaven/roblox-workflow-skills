# 01. Roblox dev workflow: disk first, labs first, small patches

How to work on a Roblox game with a coding assistant so that nothing is lost, nothing is guessed, and the owner stays in control. Written from many months of real sessions on tycoon, simulator, shooter and cutscene prototypes.

## Status legend

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, a Play test, a screenshot, a score) at least once. Evidence is named. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. |

Versions that were in use: aftman tools luau-lsp 1.70.1, selene 0.33.0, StyLua 2.6.0, lune 0.11.1. Studio updates often, so treat paths and flags as "check again".

## The loop at a glance

1. Edit Luau on disk (`src/`). Disk is the source of truth.
2. Check on disk: lint, format check, compile check.
3. Push into Studio with a packed model file or `ScriptEditorService`.
4. Play-test in Studio (see guide 03).
5. Take a backup before any big pass. Save only when the human saves.
6. Never say "saved" or "passed" unless it was and it did.

---

## 1. Keep source on disk **Tested**

Evidence: a 7-script set pushed to Studio matched the disk copy byte for byte after a crash recovery; pasting a 40,000-character script through a tool call was tried and found slow and prone to drift from the disk copy.

- Keep each game script as a `.luau` file in `src/` next to the place file. Mirror the Studio tree in folder names (`server/`, `client/`, `shared/`, `ui/`).
- Edit the disk file first. Push to Studio second. If you hot-patch something in Studio during a test, copy the final text back to disk straight away.
- Reading a big script back out of Studio is poor: tool output gets cut. If you must, print it line by line with a tag (`TAG|12|<line>`) and pull it out of the Studio log file with a small script that checks the character count.

## 2. Install the lint tools with aftman **Tested**

Evidence: installed on one machine; all three tools ran on a real script and produced real findings (2 type errors from luau-lsp, 3 `if_same_then_else` warnings from selene).

Windows (PowerShell), macOS and Linux are the same except for paths. [Rokit](https://github.com/rojo-rbx/rokit) is the newer replacement for aftman and works the same way (**Idea**: not tried by us).

```powershell
aftman self-install            # once
aftman add JohnnyMorganz/luau-lsp
aftman add Kampfkarren/selene
aftman add JohnnyMorganz/StyLua
aftman add lune-org/lune
```

Gotchas we hit:
- Aftman refuses non-interactive installs until the tool is in `~/.aftman/trusted.txt`, with exact capital letters (for example `JohnnyMorganz/StyLua`). Tell the human; it is a trust decision.
- In `aftman.toml` the key must be lowercase `stylua`, or the shim says "no aftman.toml lists this tool".
- Shims land in `~/.aftman/bin`. Put that folder on `PATH` (Windows: user environment variables; macOS/Linux: your shell profile).

Support files (one folder, for example `~/.luau-tools/`):
- `globalTypes.d.luau`: Roblox API types, from the luau-lsp repository.
- `selene.toml` and `roblox.yml`: made with `selene generate-roblox-std`. Selene looks for them in the current folder, so run it from there.

### Commands that worked

```powershell
# type check with Roblox types
luau-lsp analyze --platform=roblox --definitions=$HOME\.luau-tools\globalTypes.d.luau src\server\Main.server.luau

# lint (run from the folder that holds selene.toml, pass an absolute file path)
Set-Location $HOME\.luau-tools
selene --display-style=quiet C:\path\to\game\src\server\Main.server.luau

# format check only
stylua --check src\server\Main.server.luau
```

macOS / Linux: same commands, `$HOME/.luau-tools/globalTypes.d.luau`, forward slashes.

Rules we follow:
- `stylua --check` only. Exit code 1 means "would reformat". **Never reformat the owner's files without asking**; a format pass makes a noisy diff and hides real changes.
- Lint findings are advice. Fixing them is a separate, small change. Do not mix it into a feature patch.
- luau-lsp and selene do not replace a Play test. They never saw your game's runtime.

## 3. Compile-check with lune **Tested**

Evidence: used before nearly every push for several weeks. The included script (`scripts/compile_check.luau`) was run with lune 0.11.1 against one good and one bad file: it printed `OK` and `FAIL ... syntax error`, and exited 1.

```powershell
lune run scripts/compile_check src\client\Reveal.luau src\server\Main.server.luau
```

- It checks syntax only, not Roblox API use or types.
- A literal `--` argument is passed through by lune 0.11.1; the script skips it.
- The earlier, original version of this script is not in this repository; the included one was rewritten from its description and then run as above.

## 4. Push scripts into Studio

### 4a. Packed model plus `ScriptEditorService` **Tested**

Evidence: the standard push method on a shooter prototype during one long night (many rounds); afterwards seven key scripts matched `src/` byte for byte. Requires a Studio MCP server that can import a model file and run Luau in Edit mode.

Steps:
1. Compile-check the changed files with lune.
2. Pack each file as a model (a `.rbxm`, or the XML `.rbxmx` from `scripts/make_rbxmx.py`). Put each script's target path in the instance Name or a `StringValue`.
3. Import the model into a temporary folder in Studio (for example under `ServerStorage`) with your MCP's import tool.
4. In Edit mode run a Luau loop that copies each source into the real script:

```lua
local ScriptEditorService = game:GetService("ScriptEditorService")
for _, item in ipairs(game.ServerStorage.Push:GetChildren()) do
	local target = game
	for _, part in ipairs(string.split(item.Name, "/")) do
		target = target:FindFirstChild(part)
		if not target then break end
	end
	if target and target:IsA("LuaSourceContainer") then
		ScriptEditorService:UpdateSourceAsync(target, function() return item.Source end)
	else
		warn("no target for", item.Name)
	end
end
game.ServerStorage.Push:Destroy()
```

Why `UpdateSourceAsync`: it edits the open script document properly, so you do not end up with an out-of-date editor tab. For small text edits, a helper that does `string.find(src, old, 1, true)` and swaps in `new` (plain find, no patterns) and then calls `UpdateSourceAsync` is the cheapest push (**Used but unverified**: used in a long build session, no separate check).

### 4b. Temporary `.rbxmx` in Studio's `content` folder **Used but unverified** (worked, then broke after a Studio update)

Evidence: worked on 2026-11-16 for a 40,000-character script; broke on 2026-11-18 after a Studio update (see gotcha). Prefer 4a when your MCP has an import tool.

1. Wrap the file: `python scripts/make_rbxmx.py in.luau out.rbxmx MyScript ModuleScript`.
2. Copy it into a temp folder under the **running** Studio's `content` folder, for example `...\Versions\version-xxxx\content\workflow_tmp\`.
3. In Edit mode: `local obj = game:GetObjects("rbxasset://workflow_tmp/out.rbxmx")[1]`, then parent it or copy `obj.Source`.
4. Delete the temp folder.

Gotchas:
- The version folder changes with every Studio update. Find the running one each time:
  - Windows: `Get-Process RobloxStudioBeta | Select -Expand Path`
  - macOS: look inside the running app bundle's `Contents/Resources/content`.
  - Linux: Studio is not officially supported (**Idea**).
- `HttpService:GetAsync("http://127.0.0.1:...")` from the Studio assistant tool was **blocked** ("not in the allowlist"). Do not plan on a local HTTP server.
- The Studio ids that tools list change each time Studio is reopened. Re-list before each session.

### 4c. Retyping a script through the tool call **Used but unverified**
Works for small files. For large ones it is slow and the Studio copy can drift from disk. Avoid.

## 5. Prototype first: labs behind toggles **Tested**

Evidence: repeated owner rule (a visual effect was about to be hooked straight into the game; the owner asked for a prototype before any hook-in); later labs followed this and were accepted or rejected before any hook-in. A concert-show prototype lived behind a Workspace attribute and was Play-tested with real catches.

The pattern:
1. Build the new thing as a **Studio-only lab**: its own module copy, its own key press, guarded by `RunService:IsStudio()`.
2. Or ship it **behind a flag**: `workspace:SetAttribute("MyFeatureProto", false)`. Code checks the attribute; default is off.
3. Play-test the lab. Capture pictures or a short video.
4. Show the human. Wait for an explicit yes.
5. Only then hook it into the real scripts. Keep the flag for one more round so it can be switched off.

What is not covered by "prototype first": bug fixes and things the human said to put into the game now.

```lua
-- client script
if not game:GetService("RunService"):IsStudio() then return end   -- lab: Studio only
if not workspace:GetAttribute("MyFeatureProto") then return end   -- flag: off by default
```

Test-only hooks are fine and useful (see guide 03, "debug hooks"). Mark them clearly and strip or gate them before release.

## 6. Small patches over restyles **Tested**

Evidence: during a UI audit the work grew into a redesign (bigger text floor, moved HUD parts, restyled panels). The owner stopped it and asked to keep only the bug fixes. All 26 scripts were restored from the backup; only 12 small bug patches were reapplied and Play-verified on desktop and two phone sizes.

Rules:
- Fix what is broken (wrong output, no feedback, clipped text, covered controls). Do not restyle, resize or move things unless asked.
- Measure the original first. Fix only what is broken in it.
- Keep a redesign in a separate folder for reference. Do not mix it into the bug-fix patch.
- If you cannot say in one line what the patch changes, it is too big.

## 7. Backups before big passes **Tested**

Evidence: the revert above worked only because a pre-pass backup existed; many later passes used the same habit.

- Before a pass that touches many scripts, copy them into a folder in the place itself, for example `ServerStorage.Backups.PreMyPass_20261120`, and mirror the disk `src/` to a dated folder.
- Name backups `Pre<Pass>_<date>`. Say the name in your report.
- When you remove things (props, labs), keep the removed folder in the backups too.

## 8. Saving: never claim what did not happen **Tested**

Evidence: Studio crashed and reopened an auto-recovery copy; the Studio MCP "save place" call answered "needs user action" because the place had never been saved to a file path.

- Edits made through MCP live only in the open Studio session until a human saves (File > Save, or Save to File As for a new file).
- Say "unsaved" in every report until the human confirms a save. Ask once for the save; do not nag.
- Do not infer "saved" from logs. A "Publish succeeded" line proves a cloud save. The absence of one proves nothing: a session without it still saved on close. To know what survived, open the place and read script sizes and the Backups folder.
- Data that exists only in the edit DataModel (moved trees, tuned lighting) is lost if the place is not saved. Say so.
- Do not publish or upload assets without a clear yes.

## 9. Look for existing assets and skills before building **Tested (as a lesson)**

Evidence: one session hand-built about 7,700 parts for a map without searching; the owner objected that the vault and the skills had not been checked first. Afterwards the rule was: search first.

Before you build geometry or UI from plain parts:
1. Search the asset packs you have (catalogue files, kits already uploaded for other projects).
2. Search your notes vault for the same topic.
3. Load the matching Roblox skills (building, GUI, lighting, animation).
4. Ask the human before uploading any asset.

## 10. Checklist before you say "done"

- [ ] File compiles with lune; luau-lsp shows no new errors.
- [ ] Pushed to Studio; the Studio copy matches disk (compare length or a hash).
- [ ] Play-tested; evidence kept (log lines, screenshot, numbers).
- [ ] Backup name given.
- [ ] Report says "unsaved" unless the human saved.
- [ ] Open decisions listed for the human.
