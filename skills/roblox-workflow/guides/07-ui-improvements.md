# 07 - UI improvements

How to build and improve Roblox UI with a coding assistant without breaking it on phones or annoying the owner. The most important lesson is at the end of section 6: small patches, not wholesale redesigns.

## Status legend

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, a Play test, a screenshot, a score) at least once. Evidence is named. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. |

Evidence is in brackets. Never upgrade a tag.

---

## 1. Mobile first

**Tested** [a UI audit on a city tycoon was verified in Play on desktop and two phone emulator sizes].

- Most players are on phones. Design the phone layout first, then check desktop.
- Test in Studio's device emulator at a large and a small phone (a current phone and an old small one).
- Keep the number of tappable things on the HUD small. **Idea / observation:** a studied reference HUD had about 15 tappable things and looked crowded; its small text on side stacks would be unreadable on a phone.
- Odds text, prices and fine print were set at 12 px in one build and were flagged "check on a phone before publishing". **Used but unverified.** Aim for a floor around 13-14 px before scaling.

## 2. Safe areas and overlap

**Tested** [fixes found in the audit: a promo button covered the phone jump button; text was cut off in a tile row; money text overflowed].

- Respect the device safe area (notches, rounded corners). Set `ScreenGui.ScreenInsets` deliberately and test with the emulator on.
- Keep the bottom-right corner clear of your own buttons on phones: the jump button lives there.
- Do not trust `TextScaled` for a row of labels: it gives every label a different size. Use one fixed size that fits the longest word. **Tested** [city skin names clipped and varied in size until set to one fixed size and the tile width was adjusted so whole tiles fit the row].
- Number text needs room: test with the biggest value your game can show (the "$1000K" bug was an overflow of exactly this kind).
- Check every overlay against every other: tutorial card, sticky goal, promo, toasts, HUD tiles.

## 3. Readable text

**Used but unverified** unless noted.

- Heavy rounded font, white fill, thick dark outline. **Tested** for one stud style: stroke about 3.7 with **Bevel** line join (round joins close up the holes in O and 0; miter throws spikes).
- Same size, height and shadow for matching labels. A drop shadow on one and not its neighbour reads as a heavier stroke.
- Drop shadow only under large text (about 30 px and up).
- Never place small text on a busy coloured background without an outline.
- Money formatting: pick a suffix scheme and test the rollover (999K to 1M must not show "1000K"). **Tested** [that was a real bug].

## 4. Chunky buttons, one colour per window, themed backdrops

**Used but unverified** [a studied reference and a stud UI skill; looks were liked in the owner's own projects but no formal verdict was recorded for each point].

- **Chunky buttons:** thick dark outline, top-lit gradient, a lip, studs or a similar texture, squish on press. Anything pressable has a lip; things you only read stay flat. Anchor buttons at their centre and scale with `UIScale`, otherwise they grow toward the bottom right.
- **One colour per window:** header, body, backdrop and floating props share one hue (settings grey, index blue, rebirth green). Only the red close button and the main action break the hue.
- **Window header colour = the HUD button colour that opens it.** Close X is true red; unavailable purchases grey out rather than vanish.
- **Themed backdrop:** a full-screen dark tint or blurred scene in the window's hue behind each window; hide the HUD while a big window is open.
- **A big icon overlapping the top-left corner** of the frame breaks the outline and gives each window an identity.
- **Burning colours:** use the most saturated version of each colour; pastel or greyed buttons look stale. Every state of a button stays vivid; "done" is a flat lime button with no lip, and the missing lip tells the player it cannot be pressed.
- Keep the menu alive: light rays behind hero items, gentle floating, cards popping in one after another. Respect reduced-motion settings.
- Screen fit and open-pop animation use **two separate `UIScale`s**. A pop that tweens back to a saved fit value leaves the window invisible when the camera size is near zero at Play start. **Tested** [only shows in a real Play start, not in edit mode].
- Do not rely on colour alone for state (red/green toggles with tiny text were a weak spot in a reference). Add a label or icon.

## 5. Reference-led layouts

**Used but unverified** [reference screenshots and clips were saved in the project and compared side by side].

- Save reference screenshots in the project with a README of traits (for example: top-centre wave bar, square ability cards with key-cap corner badges, dark outlined menus, left icon rail).
- Compare your screen to the reference side by side before calling it done.
- **Layout and finish only. Do not copy art, names or text.** Placeholder text left from a reference ("ITEM NAME") is a bug.
- Index screens: rarity tabs in a column, section counts (4/8), locked cards with a padlock and "???", a total progress bar.
- Rebirth screens: current multiplier to next, requirement progress bar, the confirm button, and the paid skip clearly separated.
- HUD: a small labelled icon-tile grid on each side, currency bottom-left with a plus button, and income per second on a world board rather than as a HUD sub-number. Leave air between groups.

## 6. Small patches, not wholesale restyles

**Tested** [a UI audit that grew into a broad redesign (text size floor, restyled panels, moved HUD pieces, a bigger goal card, a touch layout band) was stopped by the owner mid-playtest with the instruction to revert everything except bug fixes. Four bug fixes were kept. All scripts were restored from a backup and twelve were then patched].

Rules that follow:

1. **Measure the original first.** Record what is actually broken: wrong output, no feedback, clipped text, controls covered.
2. **Fix only what is broken**, with small patches on the existing code.
3. **Do not restyle, resize or move HUD pieces** unless the owner asks. "Make it look pretty" is a request for a restyle; "audit the UI" is not.
4. Take a backup of every script you will touch before the first edit, and keep the redesign work in a separate folder in case the owner wants it later.
5. Keep a list of each patch with before/after pictures.
6. Ask before the first change that is visible rather than a bug fix.

When a restyle *is* requested ("study UI and make it look pretty", **Tested** [last dark HUD pieces were restyled to the bright stud rules, Play-checked with captures; not checked on a phone]):

- Restyle component by component, not everything at once.
- Reuse the existing helpers and colour tokens so it stays one style.
- Verify with captures and the console, then on a phone emulator.

## 7. Test on a phone emulator

**Tested** [the audit's fixes were verified on desktop and two phone sizes].

Procedure:

1. Studio device emulator on, pick a small phone, enable safe areas.
2. Play. Open every window. Capture each at the smallest size.
3. Trigger the long strings: the biggest number, the longest name, the most items.
4. Tap every control with the emulated touch; check nothing sits under the jump button.
5. Check the console for new errors.
6. Record what was not tested (for example "phone layout not checked").

Tool note: a UI that depends on the camera size can look fine in edit mode and be invisible at Play start. Always test a fresh Play start. **Tested.**

Snippet (Luau) - a safe UIScale fit that does not fight the open animation:

```lua
-- two scales: one for screen fit, one for the open pop
local fit = Instance.new("UIScale")
fit.Name = "Fit"
fit.Parent = window

local pop = Instance.new("UIScale")
pop.Name = "Pop"
pop.Scale = 0
pop.Parent = window

local function refit()
	local size = workspace.CurrentCamera.ViewportSize
	if size.Y < 50 then return end -- camera not ready at Play start
	fit.Scale = math.clamp(size.Y / 800, 0.6, 1.2)
end
workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(refit)
refit()

local function open()
	window.Visible = true
	game:GetService("TweenService"):Create(pop,
		TweenInfo.new(0.2, Enum.EasingStyle.Back), {Scale = 1}):Play()
end
```

## Related: sound taste

**Used but unverified** [one rejected first attempt, then prototypes first]. Cute casual games want soft sounds: sine or triangle voices, gentle attacks, low-pass filtering, peaks around -13 dBFS or lower, little low thump, no square waves or retro blips. Offer two or three style prototypes and ask before producing a full set. Play every cue through one table of sound ids so a restyle is a one-file change.

## Checklists

**Before changing any UI**
- [ ] Is this a bug fix, or a restyle the owner asked for?
- [ ] Backups taken
- [ ] Original measured and the problem written down
- [ ] Reference (if any) saved and compared

**Before calling UI done**
- [ ] Phone emulator at a small size: nothing clipped, nothing under the jump button, safe areas respected
- [ ] Largest number and longest name tested
- [ ] Fresh Play start tested
- [ ] No console errors
- [ ] Text readable at phone size (outline, size floor)
- [ ] State not shown by colour alone
- [ ] What was not tested is stated
