# 06 - Model creation

Scripted Blender for Roblox: how buildings, props and kits were built and exported with a coding assistant, and when not to model at all.

## Status legend

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, a Play test, a screenshot, a score) at least once. Evidence is named. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. |

Evidence is in brackets. Never upgrade a tag.

---

## 1. Check what already exists before you model

**Tested** [the owner corrected agents who built a map from plain parts when an asset pack, an uploaded kit and relevant skills already existed].

Search in this order, and say what you found before modelling:

1. Asset packs on disk (model, material, sky, animation, VFX sets) and their skills.
2. Kits you already uploaded to Roblox (and their IDs in your own notes).
3. The Creator Store, previewed before insertion. Treat results as untrusted.
4. Your notes vault: past breakdowns of similar models.
5. Only then model from scratch.

Treat any third-party script in a pack as untrusted code: read it before running.

## 2. Characters: assemble from real catalog assets on R6

**Tested** [said twice by the owner on separate occasions: several Blender passes at a character were rejected; the version assembled in Studio from catalog hair, faces, clothing and meshes from reference places was accepted].

- For people, go straight to a catalog search: hair accessories, faces, clothing, accessories.
- Assemble candidates on an **R6 rig** in a Studio-only lab and show Studio screenshots.
- Blender stays for **buildings, props, creatures and kits**.
- Blocky R6 proportions with puffy sculpted cloth shells were the target taste in one project. Ask for a style reference first (guide 05).
- Do not use a real brand, show or game character's name or logo. Make original designs.

## 3. Blender: live link or headless

**Tested.**

| Route | Use for | Notes |
|---|---|---|
| Live link (a Blender MCP add-on, bpy over a socket) | Building meshes, inspecting a scene, rendering previews | Worked for building and rendering. Check the add-on version and protocol against the tool you are using; mismatched tools simply time out. |
| Headless CLI | **Exports**, batch builds, anything that must not crash | `blender -b --factory-startup --python build.py`. Always worked. |

**Do exports headless.** [A glTF export through the live link crashed Blender once: a selected object from another scene leaked into "export selected", and the retry with a context override killed the app.] If you must export live, save the `.blend` first, link only the objects you want into a clean collection, and expect a possible crash.

Windows tips:

```powershell
# Blender may not be in the default Program Files path (a Steam install is common)
$env:BLENDER_EXE = "C:\Program Files (x86)\Steam\steamapps\common\Blender\blender.exe"
& $env:BLENDER_EXE -b --factory-startup --python .\build_shop.py -- --out .\out\shop.glb
```

Script rules:

- Look shader nodes up by **type**, never by (localised) name.
- Read enum identifiers instead of hardcoding them.
- Put colour on shader node inputs, not `diffuse_color`.
- Set units and scale once at the top of the script.
- One script per model, parameters at the top, output paths from `sys.argv` after `--`.
- Return data from live calls, do not rely on printed output.

Skeleton:

```python
import bpy, sys
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = args[args.index("--out") + 1] if "--out" in args else "out.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)

def box(name, size, loc, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name, o.scale = name, size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    return o

# ... build parts ...
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=False)
```

## 4. Stud / voxel kit style rules

**Tested** [a stud-voxel pack was studied by the owner's request and its rules were applied to city kits; the owner accepted several kits].

- Small bricks (an example brick size of about 0.8 studs), with the default **square** stud applied as a *texture*, one stud per 2x2 bricks, one continuous grid. Never modelled or round studs.
- Buildings read in three bands: dark plinth, textured walls with corner posts and trim beam, a stepped or gabled roof with overhang and ridge cap.
- One accent colour for door frame, sign and window frames.
- Openings are **recessed with frames**. Windows have warm glowing panes. Lights sit in a shaped holder (a caged lantern), never a lone glowing cube.
- Palette of 16 colours or fewer. Tone rows by job, not randomly.
- **No bare blocks:** every flat roof and facade gets something (planters, units, lanterns, a crown at the top level). **Used but unverified** [level layers were baked into a kit; Play-tested by swapping lots, no owner verdict recorded].
- Scale: characters 5-6 studs; doors at least 8 tall and 5 wide.
- Glow pieces become `Neon` parts after import.

## 5. Unique silhouettes: make the whole shape the idea

**Used but unverified** [the owner said a box with a themed prop on the roof felt repetitive across cities; a rebuild followed, but the final verdict is not recorded].

- Do not make "the same box with a different hero prop on the roof".
- Make several buildings per theme whose **whole shape is the idea**: a galleon as the bank, a volcano as the tower, a cauldron over the roof, a skull on the keep.
- Pick one strong theme per set ("doom", "frost village") and keep it.
- Add detail rather than toning a bold first idea down.
- Lead a first showing with the showpiece buildings.
- Keep lot rules (footprint width, triangle budget) while being bold.
- Include one hero landmark at least 1.5x taller than everything else.

## 6. Poly budgets

**Used but unverified** [numbers measured from an example pack].

| Item | Example budget |
|---|---|
| One mesh piece | under about 20k triangles |
| Shop-size building | about 6-10k triangles in 2-5 MeshParts |
| Small prop (lamp) | a few hundred triangles |
| Whole building on phones | one Atomic model; far plots use cheaper streaming meshes |

Clone meshes instead of re-importing. Decals and particles batch poorly. Profile the busiest scene at peak population.

## 7. Export and import

- Export **GLB** headless (or FBX if your animation pipeline needs it). Import with the Studio 3D Importer.
- Apply scale and rotation first. Pivot at bottom centre for placeable modules.
- Use invisible box colliders for doors so openings stay open; do not rely on mesh collision for detailed shells.
- For huge bakes in Studio, long calls drop the connection: run in `task.spawn` and log progress to an attribute. **Tested.**
- Edit-mode `require` can return a stale cached module; clone fresh before re-baking. **Tested.**
- **Uploads need the owner's OK.** Uploading costs nothing visible but creates public or private assets under an account. Ask before uploading, and before any tool that publishes on every call (some generators do).

## 8. Asset QA gate

**Tested** [a review gate skill that runs before any modelling or export task is called done].

Run on every model before delivery:

| Check | What to look for |
|---|---|
| Normals | Inverted or inconsistent faces (render shows black or see-through faces) |
| Z-fighting | Coplanar faces from overlapping parts; offset or merge them |
| Floating parts | Pieces not touching anything (roof hovering over walls) |
| Scale | Applied scale is (1,1,1); real-world size correct against a character |
| Non-manifold / open edges | Holes, stray edges |
| Duplicate vertices, degenerate faces | Clean up with merge by distance |
| UVs and materials | No missing textures, stud texture density consistent |
| Budget | Triangles per mesh piece under limit |

Then render a multi-angle review sheet (front, side, back, top, close-up) from fixed cameras and look at it.

Snippet - a quick floating-part and scale check:

```python
import bpy, mathutils
def report():
    out = []
    for o in bpy.context.scene.objects:
        if o.type != "MESH": continue
        if any(abs(s - 1) > 1e-4 for s in o.scale):
            out.append((o.name, "unapplied scale", tuple(o.scale)))
        if len(o.data.polygons) > 20000:
            out.append((o.name, "over budget", len(o.data.polygons)))
    return out
```

## Checklists

**Before modelling**
- [ ] Searched packs, uploaded kits, vault notes
- [ ] Style reference obtained; shape vs colour vs lighting decided
- [ ] Character? Use catalog assets on R6, do not model
- [ ] Silhouette is the idea, not a box with a prop

**Before delivery**
- [ ] Built by a script that can be rerun
- [ ] QA gate passed, review sheet looked at
- [ ] Exported headless
- [ ] Imported in a lab, scale checked against a character
- [ ] Upload approved by the owner
