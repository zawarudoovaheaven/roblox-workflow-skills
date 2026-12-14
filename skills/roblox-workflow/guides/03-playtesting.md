# 03. Playtesting with the assistant: Studio Play, debug hooks, fake players

How to test a Roblox game from a coding assistant through a Studio MCP server, and how to use AI "fake players" to find what a code read cannot.

## Status legend

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, a Play test, a screenshot, a score) at least once. Evidence is named. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. |

Tool names differ between Studio MCP servers. This guide says "the Edit-mode Luau tool", "the Play capture tool" and so on. Map them to what your server offers.

## 0. The honest limit

A Studio Play test with one player on an in-memory data store is **not** real multiplayer and **not** a real phone. Say what you tested. Words like "Play-tested on desktop, single player, memory store" in a report are worth more than "tested".

---

## 1. Studio Play tests through MCP **Tested**

Evidence: dozens of passes across several games; every trap below was met in a real session.

Basic loop:
1. Push the change (guide 01). Start Play from the tool, not by clicking.
2. Wait. The server role can take about 10 seconds to appear after Play starts.
3. Drive the game: run Luau on the Server or Client side, send key and mouse input, read logs, capture screenshots or video.
4. Read the evidence (log lines, numbers, pictures). Stop Play.
5. Write down what you observed, not what you expected.

Tips that saved time:
- Print with a marker (`@@@@ name value`) and filter the log for it. Whole-log reads get cut when large; read the log history on both Client and Server and filter.
- Put the whole action inside **one** tool call when timing matters. The gap between two of your tool calls is 3 to 8 seconds. Input tools can act several seconds late; time a test from a log written in the game.
- A single tool call that waits more than about 45 to 55 seconds can time out and drop the Studio bridge. Run long work in `task.spawn` and poll it in short waits.
- A screenshot can land 2 to 4 seconds late. To look at one moment, hold the scene (freeze the timeline in your module) and capture. A contact sheet of 8 frames on a grid catches sub-second UI motion.
- Studio keeps `_G` helpers only until Play stops. Keep helper source in a scratch file.

## 2. Gotchas (all from real sessions) **Tested**

| Gotcha | What to do |
|---|---|
| **New player scripts**: `PlayerScripts.PlayerModule` does not exist; the engine adds `StarterPlayer.PlayerModule` at run time (absent in Edit). Code that waits for the old path just times out. | Switch controls with `require(game.StarterPlayer.PlayerModule).ControlModule.Enabled = false/true` from a LocalScript. Check this against your Studio version; it changed before. |
| **Camera resets.** A client-side Luau call that changes `CurrentCamera.CameraType` gets it set back at the end of the call. A cutscene started inside such a call leaves a Scriptable camera or snaps back. | Trigger camera work from the server, or change it in `task.delay` so it happens after the call; read the camera in a later call. To frame a shot, bind a RenderStep that sets the camera each frame. |
| **Own module copies.** `require` from the tool gets its own copy of a ModuleScript. State read that way (an `isPlaying` flag, a player profile) is not the game's. | Use debug hooks (section 3) or a temporary LocalScript (section 4). On the server, use the server-runtime eval tool for live state. |
| **Late input.** Mouse and key tools act seconds after the call. | Time by game logs. For "did controls return" use a key press for a fixed time and measure distance moved. |
| **Mouse coordinates.** Input x/y may be GUI space; a point read off a screenshot (viewport space) may need the top-bar inset subtracted from y. | Calibrate with one click on a known button. |
| **Toasts.** One game dropped most kinds, allowed one line for a title and two for a body, and cut longer text silently. | Measure new texts in Play (watch `DescendantAdded`, read `TextFits`). |
| **Background Studio runs at 15 fps** and its automatic graphics level drops after a minute (bloom, shadows vanish). Before/after pictures then do not compare. | Click the Studio window, check 60 fps with a RenderStepped counter, wait about 10 seconds. Tune glows only in a focused Studio. |
| **Minimized Studio draws the 3D view white.** | Restore it without stealing focus, capture, then minimize again. |
| **Particles only simulate near the real camera**, so captures taken with a temporarily moved camera miss leaves and sparks. | Pin the client camera with a test-only RenderStep for about 4 seconds, then capture. |
| **BillboardGui with AlwaysOnTop** did not draw in captures; one parented inside a ScreenGui never draws. | Parent to PlayerGui or the part. |
| **Device simulator can crash Studio** (GPU hang). | Stop the simulation before stopping Play. |
| **After a multiplayer test ends**, the next Edit call can time out and Studio can crash. | Wait a few seconds; check the Studio process is responding before heavy Edit calls. |
| **Client-side `Anchored = true`** on the character stops its position replicating; server hit tests see the old spot. | Teleport unanchored. |
| **`--` comment inside a one-line table** in a multi-line edit comments out the rest of the line. | Check edited scripts with `loadstring(s.Source)` in Edit or use the lune compile check. |
| **Opening menus for screenshots.** Requiring UI modules from the tool in Play can create a second HUD root that destroys the real one. | Fire the game's own open-menu remote from the server. |
| **Don't wipe real data.** A "reset" debug call run on the owner's profile erased real progress once. | Test with an alt profile or the memory store; keep a restore path. |

## 3. Real-catch tests with debug hooks **Tested**

Evidence: a shooter prototype's reveal effect could not be tested by mounting the reveal UI a second time; the client's own `isPlaying` gate changed lane shadows, depth of field and more, so the test lied. Adding a Studio-only hook that spawned a real target let the full real catch run (aim, fire, reveal), and the effect then matched what players would see.

Rule: **test through the real code path**. Add small hooks so the real path can be reached by a script.

Pattern:
- A server-side `BindableFunction` in `ServerStorage` (for example `GameDebug`) with named actions: `spawnTarget`, `setCash`, `grant`, `reset`, `runTests`.
- A client-side object on the player (for example `LocalPlayer.GameDebug`) with `aim`, `lookAt`, `fire`, `openMenu`.
- Gate them: `RunService:IsStudio()` or a flag attribute. Never ship an ungated hook.
- Add a `forceX` argument to the real spawn function instead of a second spawn path.
- Stage test suites as functions callable through the hook (`RunTests`), and run the old suites again after each stage as regression (an economy math check with golden values, a persistence check).

```lua
-- server (Studio only)
if game:GetService("RunService"):IsStudio() then
	local f = Instance.new("BindableFunction")
	f.Name = "GameDebug"
	f.OnInvoke = function(action, player, ...)
		if action == "spawnTarget" then
			return Main.newSpawn(select(1, ...))   -- real function, forced id
		elseif action == "setCash" then
			Profiles.Get(player).Cash = select(1, ...)
		end
	end
	f.Parent = game.ServerStorage
end
```

## 4. Temporary LocalScript for real-context tests **Tested**

Evidence: used to test a client module in the game's real script context, since the tool's `require` makes its own copy.

1. Add a LocalScript in Edit mode that waits for a Workspace attribute (`RunMyTest`) and then runs the test, writing results with a marker.
2. Start Play. Set the attribute from the server.
3. Read the marker lines. Delete the LocalScript afterwards.
4. For a server test needing several players, a temporary Script in ServerScriptService that waits for N profiles and writes its lines to a `StringValue` is easiest. Delete it afterwards.

Hot-testing a changed client script during Play: load it from a packed model on the Client, rename its switch attribute in the source, parent it to PlayerScripts.

## 5. Multi-client playtests

### 5a. Two players in Studio **Tested**
Evidence: a two-player test on one project in November.
- In Studio's Test tab pick the "server and clients" mode and set the player count (type 2), then press Play.
- Each client window appears as a separate Studio instance in your tool's list; the tool state says which one is the Server.
- Stopping Play from the tool may not end the session. Stop from a client window, close leftover windows, and set the mode back to the single-player test, or the human's next Play starts a server.
- Test players have negative user ids and fresh profiles. If your game uses a live data store in Studio, the profiles are written there. Clean up the stores after closing.
- Unfocused clients render at 15 fps: do not read frame times from them.

### 5b. Three clients with AI testers **Used but unverified**
Evidence: one night on a shooter prototype ran three AI testers in a 3-client multiplayer session and found seven concrete problems that were then fixed (see section 7). The persona prompts were not saved, so the templates below are rebuilt from the intent. Treat the template as an **Idea** until you run it yourself.

- Use the multiplayer playtest tool of your Studio MCP, if it has one, or the Studio test mode above.
- One tester per client. One writer to the game at a time; testers drive input and read logs, they do not edit scripts.

## 6. AI "fake player" testers

### 6a. Code-reading fake players **Tested**
Evidence: two rounds on a tycoon-style game. Round 1: four reviewer agents (speedrunner, hacker, kid, bored player) read the scripts, then a live Play run fuzzed all five RemoteFunctions with 408 junk calls and spammed menus; 0 errors. Fourteen scripts were fixed (throttles, a gate on rejoin catch-up, a pcall so a "busy" flag always clears, re-entry guards on buttons, loop tokens on panels). Round 2: four perspectives (speedrunner, exploiter, button masher, bored newcomer) found 4 bugs seen in Play and 6 more from code review, all fixed and retested. This is **single-player Play plus code review, not real multiplayer.**

What these found that normal tests missed:
- Rejoin before a required first step.
- A refused purchase path that could still be reached.
- A race between a welcome-back claim and a boost.
- A "busy" flag that stayed set after an error.
- Duplicate banners from a re-entrant refresh.
- Tutorial steps that could not be completed in an unusual order.

### 6b. Age-group testers (young, teen, older) **Used but unverified**
Evidence: Dec 2026, a shooter prototype, three testers in one 3-client run scored the game 6.5, 6.5 and 6. Fixes that came from them: return to the safe spot after a catch, tap-skip for repeat common rewards, any free gold square counts, odds ladder fix, a details panel that toggled twice, a toast that spammed a "need" message, a shop that suggested items worse than the owned one. No second run measured whether the scores rose.

Why age groups: they differ in reading speed, patience, input style and what confuses them. A code read alone does not see this.

Persona template (copy, fill, paste into the tester's brief):

```text
You are a tester playing <game, one line> for the first time in Roblox Studio Play.

PERSONA: <young | teen | older>
- Young (about 8 to 10): reads little, taps everything, impatient, gets lost without arrows
  and bright cues, spams buttons, ignores text longer than one line, quits after ~2 minutes of confusion.
- Teen (about 13 to 16): skips the tutorial, goes for the fastest progression, looks for
  shortcuts and for the best item, notices grind and unfair-feeling odds, wants to show friends.
- Older (30+, casual): reads everything, slower reflexes, small text and fast timing hurt,
  wants clear goals, dislikes surprise purchases and flashing, expects Escape and back to work.

INPUT: <desktop keyboard+mouse | phone touch (touch-only controls) | gamepad>

SESSION PLAN (about 10 minutes of play, written as steps you will really do):
1. Join, do not read docs. Play like your persona.
2. First 2 minutes: can you tell what to do next without being told? Note the first moment you were confused.
3. Do the core loop 5 times. Note anything slow, unclear or unrewarding.
4. Open every menu once. Try to close each with the normal controls.
5. Try to buy something you cannot afford. Try to leave a mode or a pad.
6. Do 3 things in the wrong order on purpose (persona-appropriate).

REPORT (short):
- Score 1 to 10 for: first minute, clarity, fun, fairness, controls. One line why each.
- Top 5 problems, each with: where, what you did, what happened, what you expected.
- Anything that looked broken (text cut off, overlapping UI, stuck state, error in the log).
- One thing you would tell a friend about, good or bad.
- Do NOT edit any script or file. Do NOT suggest big redesigns before listing bugs.
EVIDENCE: attach log lines or screenshots for every bug you claim.
```

How to run it:
1. Start the multi-client session (section 5). One tester agent per client.
2. Give each tester the persona brief and the debug hooks it may use to speed things up (grant cash, spawn a target). Say which actions are fair for that persona.
3. Collect the three reports. Merge duplicates. Rank by how many personas hit it and how bad it is.
4. Fix as small patches (guide 01). Re-run the same persona on the same steps to see whether the problem is gone.

Honesty notes:
- An AI tester is not a child, a teenager or an older adult. It follows a prompt. Its scores are a rough signal, not a measurement of real players.
- Do not report an AI tester's score as a player score.

### 6c. Fuzzing remotes and menus **Tested**
Evidence: 408 junk calls against five RemoteFunctions and menu spamming in a live Play run; zero errors; the exploiter pass in round 2 also found a purchase that should have been refused.

Steps:
1. List every RemoteEvent and RemoteFunction.
2. From a test LocalScript (so it is a real client), call each with: nothing, nil, wrong types, huge numbers, negative numbers, NaN, very long strings, tables with extra keys, the same call 50 times in one frame.
3. Count errors on the server log. Check that no state changed that should not have (cash, items, flags).
4. Also check throttles: the same prompt or purchase repeated within a few seconds should do nothing extra.
5. Spam open/close on every menu, switch menus fast, tab out of a cutscene, die during a menu.

Things this exercise made us add: throttle before the admin check, a one-prompt-per-item-per-few-seconds rule on purchases, pcall around post-reset steps, re-entry guards on button clicks, token checks on looping panels.

## 7. Phone and device checks

- **Studio device simulator** (**Tested** for layout checks): the tool can set a device and capture. Used on desktop, a modern phone size and an old phone size to verify four UI bug fixes. A text-scaled label with a minimum text size cut text on phones where the HUD was scaled down to about half; measure with `TextFits` / `TextBounds` in the same frame (they update immediately, even while a window is hidden).
- Limits: the simulator is not a phone. Touch input, thumb reach, performance, safe-area cutouts and thermal limits are not tested. Phone and real multiplayer were reported as "untested" on a late prototype; keep saying so until a person tries it.
- Real phone: ask the human to join a test server or published private place and report. **Idea** for automation.
- Checklist: text not cut, buttons at least about 44 px high, no control under the jump button or thumbs, menu closable by touch, no hover-only information, safe area respected, 60 fps goal on a mid phone.

## 8. Evidence to keep from each test

- Date, place, Studio mode (single player, memory store, N clients), flags set.
- The exact steps or the script used.
- Numbers (counts, timings), log excerpts, pictures or a clip.
- What you did **not** test.
- Cleanup done (temporary scripts and folders deleted; test profiles removed).

## 9. Quick test plan for a new feature

1. Compile and lint (guide 01).
2. Push; start Play; read the log for errors first.
3. Run the feature through a debug hook so the real code path runs.
4. Capture evidence for the happy path and one failure path.
5. Run a fuzz pass on any new remote.
6. Run the persona testers if it is a player-facing change.
7. Device simulator for any new UI.
8. Report with the "not tested" list.
