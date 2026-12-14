# 05 - Visual design and VFX

How to get a look right with a coding assistant on a Roblox game: references, layered effects, animation order, lighting, and review shots. Everything here came from real sessions on a city tycoon and an anime horde game, plus a library of effect breakdowns studied along the way.

## Status legend

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, a Play test, a screenshot, a score) at least once. Evidence is named. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. |

Evidence is given in brackets after each item. Never upgrade a tag when you copy a technique into your own project.

---

## 1. Get a style reference before you detail anything

**Tested.** [A character was rebuilt five times in Blender and rejected each time. The mismatch was the whole style (tall slim anime figure vs the blocky R6 body with sculpted cloth the owner had in mind), not the amount of detail. Two reference place files settled it in one round.]

- At the start of any look-heavy task, ask once for a reference: a screenshot, a clip, a model, a place file. If there is none, show two quick mock-ups in different directions and let the owner pick.
- Words like "detailed", "cool" or "looks like X" are relative to a picture in the owner's head. Do not guess the picture.
- After two misses in a row, stop guessing. Ask a multiple-choice question: "walls too plain / signs wrong / not enough glow / shapes samey". **Tested** [a neon city kit was rejected three times, then a four-option question plus reference pictures fixed the direction].
- Give the references to every subagent that works on the look. Reviewers who never saw the references score the wrong thing.
- Save references in the project (`docs/reference/...`) with a short README listing the traits you read from them, and link it in every brief. **Used but unverified.**

## 2. A style reference is about shapes, not palette or lighting

**Tested.** [A picture of a bright green stud island was sent as "this is the style". The whole map was repainted in its colours. The reply: the lighting was fine before, the picture was about the modelling.]

Default reading of a style picture:

1. Change the **modelling** (silhouettes, layering, proportions, edge treatment).
2. **Keep the existing colours and lighting** unless told otherwise.
3. If unclear, ask one question: "shape, colour or lighting?"

Reference packs set a minimum quality, not a copy target. Write the traits as a checklist (for example: chunky bevelled blocks, base / top / accent material zones, detail at two scales, a glow-accent telegraph) and score a side-by-side render against it. Layout and finish only. Copy the construction, never the art or names. **Used but unverified** [a crab-boss clip was turned into a 7-point model bar and linked in every model brief; the loop was run, the final verdict is not recorded].

## 3. Effects come from particles, beams, trails and textures, not part shapes

**Tested.** [A set of mutation auras built from wedge diamonds, part drums and block spikes was rejected: it read as toy props, not magic. Reviewers scored the blocks fine, so scores did not catch it.]

Rules:

- Build with `ParticleEmitter`, `Beam`, `Trail`, flipbook textures and `UIStroke` or `SurfaceGui` rings.
- Parts are **invisible hosts** for attachments, or tiny neon accents.
- Never chase a reviewer's score by adding more geometry. If the owner's complaint is that the result looks blocky, more blocks is the wrong direction.
- Exception: a game whose whole art style is voxel can use cube particles (about 40 alive per object, pause when far, halve on low graphics). **Idea** [from a voxel art guide; not built].

## 4. Layered effects

**Tested.** [A single-layer effect from built-in sprites looked pale on a bright map. The layered rebuild read clearly in Play.]

An effect is a stack, not an emitter. A reliable stack, back to front:

| Layer | Job | Typical setting |
|---|---|---|
| Dark twin | Readable on bright maps | Same sprite, `Color` black, `Brightness` 0, `LightEmission` 0, lowest `ZOffset` |
| Body | The shape of the effect | Main colour, normal blend or modest `LightEmission` |
| Hot core | Where the eye lands | Small, white-ish, `LightEmission` high, short life |
| Glow | Soft halo | Large, low alpha, bell transparency |
| Sparks | Energy and motion | Many small, fast, short life, stretched along velocity |
| Smoke / dust | Weight and lingering | Slow, dark or tinted, 1-2.5 s |
| Shockwave ring | Marks the moment of impact | Flat sprite or mesh ring, fast size curve |
| Light | Lights the scene | `PointLight` brightness 1.5-2.5, tween to 0 in about 0.3 s |

Workflow:

1. Brief every effects agent with your effect notes, the effects skill, and any reference files you own.
2. Open reference `.rbxm` / `.rbxl` files by **dumping** them with a script (Lune or Python), never by running their scripts. Reference files from the internet can contain backdoors. **Tested** [one reference place was found to require a remote module id in a lighting config, so it was look-only].
3. Build a Studio-only lab first, take pictures, wait for a yes, then hook into the game. **Tested** [the owner explicitly asked for a prototype before a lava-crack effect was wired in].

## 5. Value tricks that make effects readable

Measured from studying many professional Roblox effects. **Used but unverified** unless noted (they were applied in labs; a few were checked in Play).

- **Dark twin:** see above. Bright layer plus dark twin reads on any background. **Tested** (layered rebuild).
- `Color = white` with `Brightness = 0` renders **black**: Brightness multiplies the colour.
- **Negative `LightEmission`** on a saturated colour gives a deep, darker-than-background tint instead of a glow.
- **`LightEmission` above 1** pushes additive glow further; pair it with Bloom for hot cores. Washes out on bright grass and sky, so use normal-blend layers there.
- **Brightness is the mixer:** balance layers with Brightness first, colour second.
- **Short layers for punch:** lifetime 0.04-0.1 s flashes, mixed with 1-2.5 s floor stains.
- **Negative start size:** the particle is invisible until the size crosses zero, a free sub-frame delay.
- **Bell transparency (1 -> 0 -> 1)** on looping layers so overlaps crossfade and nothing pops.
- **`ZOffset` ladder:** dark layers lowest, rings in the middle, flashes on top.
- **Scale one kit to any size:** multiply Size, Speed and Acceleration by the same factor and keep Lifetime, Drag and Spread. One pop serves a small pickup and a big slam.
- **Stagger one effect across a shape** with different `EmitDelay` per group (rows of windows lighting, a ring of plot unlocks).
- **Recolour = new tier:** one stack, one palette per rarity.
- **Pinch pillar:** a neon mesh tweened wide-and-short to thin-and-tall while fading reads as a level-up light column with no beam.
- **Camera shake:** a spike to full amplitude, then a decay. Use about a third of the amplitude you first think of, and ask before adding it. **Idea.**

Phone budget **Used but unverified**: about 100 particles per emitter, overdraw is the main cost, pool effect parts, keep effect lights low (four or more bright lights tinted a whole close-up), only about 31 `Highlight` instances render at once.

Snippet (Luau) - one reusable stack with a dark twin:

```lua
local function layer(parent, props)
	local e = Instance.new("ParticleEmitter")
	for k, v in pairs(props) do e[k] = v end
	e.Parent = parent
	return e
end

local function glowStack(att, tex, color)
	-- dark twin first, lowest ZOffset, so the bright layer reads on any ground
	layer(att, {Texture = tex, Color = ColorSequence.new(Color3.new()), Brightness = 0,
		LightEmission = 0, ZOffset = -1, Lifetime = NumberRange.new(0.6),
		Size = NumberSequence.new(4, 6), Rate = 0, Enabled = false})
	layer(att, {Texture = tex, Color = ColorSequence.new(color), Brightness = 2,
		LightEmission = 0.6, ZOffset = 0, Lifetime = NumberRange.new(0.6),
		Size = NumberSequence.new(3, 5), Rate = 0, Enabled = false})
end
-- fire with emitter:Emit(count) per layer; keep counts low on phones
```

## 6. Moves and animation before VFX

**Used but unverified** [the order was stated by the owner during an anime game build; the final results are not recorded].

1. Make the move work without effects: the animation, timing, hit frame.
2. Get approval on the motion.
3. Only then add VFX, keyed to named animation markers (name each marker after its effect folder and fire by name).

Animation lessons that carry over:

- **Waves, not poses (Tested for one rated clip set).** A quality idle and run were measured: nearly every channel was one sine per loop. Author clips as `base pose + per-joint sine (amplitude, phase)`, stagger phases 5-15% between body parts, give chain joints (tails, hair) a fixed lag with growing amplitude toward the tip, use 2x frequency for bounce in gaits, keep the head counter-moving against the torso, first frame equals last frame, never animate the root.
- **Generated animation** (a Studio generator or a third-party connector): one move per prompt, short body description. Studio's built-in generator targets R15 and may publish an asset on every call, so ask before using it. A third-party R6 generator read less stiff than hand-keyed poses in one project. **Used but unverified.** Convert its output to your own data format, strip root travel, and fix spins to whole turns.
- "Too slow" usually means dead time (holds, long returns), not slow strikes. The strike is the fastest moment.
- Snap, then hold: a 2-3 frame snap followed by 6+ held frames reads as impact. React on the contact frame, not after.
- For R6: the leg block reads as the shin, the arm block as the forearm; never carry a limb away from the body; planted soles stay flat.

Snippet (Python) - sample a sine channel for baking:

```python
import math
def channel(mean, amp, phase, harmonic, t, loop):
    return mean + amp * math.cos(2 * math.pi * (harmonic * t / loop - phase))
# last sample at t == loop must equal the first; bake at 30-60 fps, linear easing
```

## 7. Lighting lessons: a "Night City" look

**Tested** [a neon city skin went through three rejections and then a four-round reviewer loop that moved the score 6.5 -> 7.5 -> 8.5 -> 9.0; the owner accepted it. The look is original, with made-up glyphs, not a copy of any show or game].

What the reference pictures showed, and what finally worked:

- Near-black towers, **a different near-black hue per building**.
- Facade-sized lit screens and **frameless lit boxes** in stacked columns; bare tube lettering; never a framed black board with a giant glyph.
- Many tiny lit windows, **clustered**, with a different window shape per building. Mostly dark walls with lit clusters beat a uniform grid.
- **Two colours plus warm white per building**; avoid yellow.
- **Fake light spill** by tinting wall and pavement bricks near signs.
- Signs on every side and the back, half dark framed boards and half lightboxes.
- Not a neat outline on every edge ("tron lines" read as generic).
- Small-sign marks: one solid shape a brick clear of the frame. Two lit squares side by side read as eyes; two boards level on both sides of a tower read as a cross. Check made-up glyphs against real scripts and symbols before rendering, or abstract marks drift into real letters.
- Send both a daylight and a dusk lineup. A dusk render shows neon far better.

General lighting notes **Used but unverified**: warm low sun with long soft shadows suits a cheerful tycoon; keep bloom low and use neon only on small accents; per-effect lights at 1.5-2.5 brightness.

## 8. Review shots from fixed cameras

**Tested** [reviewer loops in several projects used the same shots each round so changes were comparable].

- Define the camera set once and reuse it: one hero three-quarter, one side, one top-down or plan view, one phone-distance view (what a player sees at typical game camera zoom), plus a dusk or night version if lighting matters.
- Save shots as `round01_hero.png`, `round02_hero.png`... so you can compare side by side.
- Do the **squint test**: blur or greyscale the shot. If the hero landmark does not stand out, the composition is wrong.
- A landmark at least 1.5x taller than its neighbours answers "this does not look like a city".
- Use **one final reviewer** as the final gate and cheaper workers for the earlier rounds. Brief every reviewer with the owner's references and wishes, and ask for a score plus a numbered fix list. Stop at the agreed target (for example 9/10) or after a fixed number of rounds. A reviewer score is not the owner's verdict: show the owner.

## Checklists

**Before building a look**
- [ ] Reference obtained (or two mock-ups offered)
- [ ] Is the reference about shape, colour or lighting? Decided or asked
- [ ] References saved in the project and linked in each agent brief
- [ ] Existing assets, kits and effect libraries searched first

**Before calling an effect done**
- [ ] Built from particles, beams, trails, textures, not part shapes
- [ ] At least body, core, sparks and one ground or ring layer, with a dark twin if the map is bright
- [ ] Reads at phone distance and on both a bright and a dark ground
- [ ] Cleans up (no leaked emitters or lights after 30 s)
- [ ] Particle and light budget checked
- [ ] Pictures from the fixed camera set attached
- [ ] Prototype approved before game hook-up

**Before calling an animation done**
- [ ] Loop seam matches; root untouched
- [ ] Plays on a stock rig through the real animator
- [ ] Approved without VFX first
