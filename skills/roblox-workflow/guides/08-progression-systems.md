# 08 - Progression systems

Core loops, rebirth, tiers, offline income, play-time rewards, economy tuning, policy gates and testing commands, as built for a city tycoon. Numbers below are **examples**, not recommendations.

## Status legend

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, a Play test, a screenshot, a score) at least once. Evidence is named. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. |

Evidence is in brackets. Never upgrade a tag.

---

## 1. Core loop

**Used but unverified.**

A tycoon loop that worked as a skeleton: **earn -> spend -> something visibly grows -> bigger earn**. In the city tycoon it was: customers pay, cash builds the next building, buildings raise income, a finished city unlocks the next.

- Make the growth visible in the world, not only in a number. **Tested** [a build site that constructs the next real building from cash, plus city cranes and a flight to the lot, was Play-tested].
- Keep keep-playing hooks after the "end": the site kept building in an encore loop after the city was complete. **Used but unverified.**
- Test the first five minutes with a real new profile; fake players found bugs that solo play missed (section 9).

## 2. Tiers and reveals

**Tested** [a five-tier building reveal was prototyped from a short clip, ported into the game on the owner's yes, and tested by swapping a building with an upgrade stamp. It was not tested through a real deposit-finished order].

- Each tier should look different, not just bigger. Make each level add visible layers (windows lit, planters, units, a crown).
- Reveal moment: staggered pop-in of pieces growing from their base, a ground ring, sparkles, a LEVEL UP banner placed away from crowded HUD rows.
- **Server only sets the tier attribute. The client builds and animates every piece.** Cheap, exploit-proof, and replicates for free.
- The ring can be a `UIStroke` on a `SurfaceGui` (no texture, no part shapes).
- Prototype first in a Studio-only lab, then port when the owner says yes. Add sound after the owner rules on style (guide 07).

## 3. Rebirth

**Used but unverified** [rebirth windows existed in several builds; a command to set rebirth count was added for testing].

- A rebirth should reset the progression layer but keep a clear permanent multiplier and the things the player paid for.
- Show current multiplier -> next multiplier, a requirement progress bar, and the exact list of what resets and what is kept.
- A paid "skip the requirement" option must be clearly separated and must not be pushed at the exact moment of frustration.
- Test the reset path with an old save and a new one.

## 4. Offline income

**Used but unverified** [offline earnings were left untouched during economy changes; the numbers were never re-measured].

- Compute on rejoin from `now - lastSeen`, capped (for example a few hours), at a fraction of the live rate.
- Do it on the server from the stored timestamp. Never trust a client time.
- Show a clear "while you were away" summary, with a possible paid multiplier.
- Re-measure when you change the live income rate; offline income is derived from it.

## 5. Rewards for time played

**Tested** [a time-gated reward tile was changed to give a free special unit once a play-time threshold was reached, once per account; Play-tested: an early claim was refused, a claim at the threshold granted, a second claim refused, and the flag survived the daily reset].

Pattern:

- Server tracks seconds played today in the player profile.
- `Claim` is a server function that checks threshold, checks "already claimed", then grants through the same function purchases use, then sets the flag.
- The flag lives in the profile and the daily reset deliberately keeps it for once-per-account rewards.
- If the player is already at the maximum copies of the item, set the flag and return a clear "max copies" result instead of silently doing nothing.
- The client only displays a countdown and sends a claim request. Keep the source of a special reward out of player-facing text if the design needs it.
- Test: not ready, ready, already claimed, new day, claim through the real button, max-copies case. The max-copies and phone layout cases were **not** tested in that build.

Snippet (Luau):

```lua
local FREE_AT_SECONDS = 60 * 60 -- example threshold (play time today)

function RewardService.Claim(player)
	local profile = Profiles[player]
	if not profile then return false, "NoProfile" end
	if profile.Rewards.FreeUnit then return false, "AlreadyClaimed" end
	if profile.PlayedToday < FREE_AT_SECONDS then return false, "NotReady" end
	profile.Rewards.FreeUnit = true -- set first so a second request cannot double grant
	local ok = UnitService.Grant(player, "SpecialUnit")
	if not ok then
		profile.Rewards.FreeUnit = false
		return false, "GrantFailed"
	end
	return true
end
```

## 6. Economy tuning: nerf paid currency, then measure

**Tested** [an economy pass at the owner's request: paid cash grants were cut hard and free cash grants moderately; every grant was then measured in Play against the player's income rate and matched].

Method:

1. Express every cash reward as **minutes of current income**, not a fixed number, where possible. A grant of "3 minutes of income" stays correct when the economy shifts.
2. Write the change as a table before touching code: item, old amount, new amount, reason.
3. Back up every script you will touch.
4. Change the **amounts**, leave prices and product ids unchanged, so the store keeps working.
5. Update every player-facing label that quotes an amount (pack descriptions, quest rewards). Small rewards may need a smaller unit ("+90 SEC").
6. Do not touch offline earnings or unrelated boosts in the same pass.
7. **Measure in Play:** grant each reward and compare to the income rate. Record the result.
8. Picture the changed shop and quest panels.

Direction only (no fixed numbers, tune to your own game): cut paid grants hard and free grants moderately, lower any multiplier cap so late-game purchases do not trivialise the loop, then re-measure every grant in Play.

Notes:

- A promo button that is hidden for owners of a pass or during a tutorial will never be seen by an owner's test account. Test with a fresh account or temporary clone before declaring "not visible".
- Keep a changelog of numbers. The owner will ask "what did it used to be".

## 7. Policy gates: paid random items

**Tested** [built, then verified in Play; the gate was exercised through a Studio-only test attribute].

Roblox requires odds disclosure for paid random items and age/region policy handling for them. The pattern that was built:

- On the server, ask `PolicyService:GetPolicyInfoForPlayerAsync(player)` and read `ArePaidRandomItemsRestricted`. Cache per player; wrap in `pcall` and **fail closed** (treat errors as restricted).
- For restricted players, **hide** paid random features (spins, random packs, even the starter pack if it is random) in the UI **and** refuse the purchase on the server with a clear reason.
- **Show odds**: an ODDS button on each random pack and spin card, listing rarity percentages, pity rules, mutation chances and what each pack can contain. A rarity button on spin cards.
- Odds data should be **sent by the server** from the same table used to roll, so the displayed odds cannot drift from the real ones.
- Provide a Studio-only override (a player attribute) so you can test the restricted path without a restricted account.
- Odds text was small (12 px). Check it on a phone before publishing. **Not tested on a phone.**

Snippet (Luau):

```lua
local PolicyService = game:GetService("PolicyService")
local restricted = {}

local function isRestricted(player)
	if game:GetService("RunService"):IsStudio() and player:GetAttribute("TestRandomRestricted") then
		return true -- Studio-only override for testing
	end
	if restricted[player] ~= nil then return restricted[player] end
	local ok, info = pcall(PolicyService.GetPolicyInfoForPlayerAsync, PolicyService, player)
	restricted[player] = (not ok) or info.ArePaidRandomItemsRestricted
	return restricted[player]
end

function ShopService.BuyPack(player, packId)
	if isRestricted(player) then return false, "Restricted" end
	-- ... roll using the same odds table the UI displays ...
end
```

Check current Roblox docs before relying on this: policy fields and odds rules change.

## 8. Admin and testing commands stay server-side

**Tested** [commands to grant a city, set rebirth count, grant a rare unit, grant admin and remove admin were built; admin roles are scoped, so the most destructive moderation commands stay with the owner].

- Commands live on the server. The client may send a chat string, but the server decides who is allowed. **Never** gate by a client value or a name shown in the UI.
- Identify admins by user id (a stored list or a group rank), not by display name.
- Split permission tiers: grant/test commands vs moderation commands (kick, ban). Not every admin should have moderation.
- Log each admin command (who, what, target).
- Hide admins and testers from public leaderboards.
- Test commands that grant currency or items must be disabled or admin-only in the live place. Make a single `if not IsAdmin(player) then return end` the first line of each handler.
- Studio-only test overrides (attributes) are guarded by `RunService:IsStudio()`.

## 9. Server authority for currency

**Used but unverified** [applied across the city tycoon; a fake-player test pass and a fuzz pass found and fixed bugs in many scripts, none of it a published guarantee].

- The server owns every balance. The client sends a *request* ("buy building 3"), never an amount.
- Validate every remote: type, range, rate limit, ownership, state ("is this lot unlocked").
- Grant purchases through `ProcessReceipt` with idempotence (store the purchase id; never grant twice).
- All rewards go through one `Grant` function so caps, flags and logging live in one place.
- Offline and time rewards read server timestamps.
- Never let the client report "I earned X". Compute earnings on the server from the world state.

**Tested** [multiple fake-player agents plus a fuzz script were pointed at the remotes; they found 4 bugs plus review fixes, with the open items listed afterward]. Do this before launch: have agents act as players who buy, rebirth, disconnect and reconnect, and spam remotes.

## 10. Decision style with the owner

**Used but unverified.**

- Ask the owner short multiple-choice questions for tuning choices ("cut hard / cut moderately") with a recommended option, then record the answer verbatim in your notes.
- New reveals and effects: prototype in a lab, wait for a yes.
- Record "decisions open" explicitly (for example pity and merge-speed rules awaited a ruling) rather than guessing.

## Checklists

**Before changing an economy**
- [ ] Table of old/new values written
- [ ] Backups taken
- [ ] Rewards expressed as minutes of income where possible
- [ ] Labels and descriptions updated
- [ ] Measured in Play, results recorded
- [ ] Offline income and unrelated boosts untouched or re-measured

**Before shipping paid random items**
- [ ] `PolicyService` gate on server, UI hidden for restricted players, fail closed
- [ ] Odds panel generated from the real table
- [ ] Restricted path tested with the Studio override
- [ ] Odds readable on a phone

**Before shipping admin tools**
- [ ] Server-side permission by user id
- [ ] Moderation and test commands separated
- [ ] Disabled or restricted in the live place
- [ ] Logged

**Before shipping rewards**
- [ ] Not ready / ready / already claimed / new day / real button / max-copies tested
- [ ] Idempotent grant
- [ ] Server timestamp used
