# 04. Review process: scored loops that aim for 9/10, with a stop rule

How to review work with agents so that quality actually rises, the human's taste is respected, and scores are honest.

## Status legend

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, a Play test, a screenshot, a score) at least once. Evidence is named. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. |

## 1. The loop **Tested**

Evidence: an effects prototype went 4, 5, 6, 6.5, 7, 7.5, 8, 8, 8, 8.5, 8.5, 9 (8.8), 9 (8.9) over about 13 rounds. A voxel-style art and motion critic loop took models 6, 7.5, 8, 9 and motion 6, 7.5, 8.5, 9. An egg-opening effect went from 3 to 9.5 over about 11 rounds with a second model as reviewer. A UI-heavy pass with a single final-review model reviewer was asked for 9/10 "supported by playtesting and concrete checks".

```
build or fix  ->  check (compile, Play, captures)  ->  review (scored)  ->  fix ranked list
      ^                                                                       |
      +------------------------- repeat until target or a human decision -----+
```

Steps:
1. Write one **brief file** the reviewers read (section 3).
2. Build. Collect evidence: Play captures, a clip, numbers, logs.
3. Ask for a score and a ranked fix list.
4. Fix every MUST. Do cheap NICEs too.
5. Re-capture. Tell the reviewer what you did against its list and what you did not do, and why.
6. Ask for the score next to the last round.
7. Stop by the rules in section 7.

## 2. Who reviews

| Reviewer | Model | Use |
|---|---|---|
| Picture / clip reviewers | lightweight model | Look at captures. Cheap. Tend to stay near the same score and to misread game parts. |
| Code reviewers (one per area) | lightweight model | Read files. Found real bugs, not design faults. |
| **One final reviewer** | **final-review model** | Reads everything. Its score is the one to steer by. The final gate. |
| Optional outside model | Any | Second opinion on video or models, if you have the budget (guide 02). |

**Status: Used but unverified** for the combination "a few lightweight model plus one final-review model". Evidence: owner-requested rounds. What worked: the picture reviewer and the final-review model reviewer found the design faults; the code reviewers found real bugs. Reviewers pulled in opposite directions at times (soft halo vs thin rings).

**Exactly one final reviewer**, as the final gate:
- It avoids two expensive reviewers disagreeing and stalling the loop.
- Resume the **same** final-review model reviewer each round if your tool supports resuming a worker so it remembers its earlier lists. **Tested**: critics kept their lists across rounds.
- If the final-review model reviewer says the rest needs a decision only the human can make, stop and report that decision.

Keep reviewers **read-only**. They look and score. Builders fix. A reviewer who edits the work loses its independence.

## 3. Briefing reviewers **Tested**

Evidence: one shared brief file with the human's wishes in their own words, the reference pack path, the files to view and the return format drove a multi-round critic loop (models and motion), and a later set of rounds on city effects.

Put the human's wishes **at the top** of every brief, in their words. Examples of what such wishes look like: "each item its own idea, repeats feel samey"; "effects from particles, beams and textures, never plain blocks"; "readable at once from player height and from above"; "soft animation".

### Reviewer brief template

```text
YOU ARE: a brutal but fair reviewer. You do not edit anything. You only look and report.

WHAT THE HUMAN WANTS (their words):
- "<quote 1>"
- "<quote 2>"
- <reference pictures or clips: paths>

WHAT WE ARE REVIEWING: <one paragraph, plus the exact files / captures / clips to open>
CAPTURE CONDITIONS: <focused Studio, 60 fps, eye view and top view, device, time of day>
THE GAME'S OWN THINGS (do not mark these down): <list: existing HUD, placeholder art, known limits>

LAST ROUND: <score and list>  /  WHAT WE DID AGAINST YOUR LIST: <done>  /  NOT DONE AND WHY: <reasons>

RETURN, in this order:
1. Overall score out of 10, and one line on what a 9 would look like.
2. Scores per area (art, motion, clarity, code ...) next to last round's scores.
3. Ranked fix list: MUST / NICE, with concrete numbers (sizes, seconds, colours, line ranges).
4. A starred top three.
5. What must NOT be lost (what already works).
6. "Owner decisions": things only the human can decide.
7. Evidence you used: which file, which frame, which time.
Separate art findings from code findings: a "ruin" in a picture can turn out to be a bug (shared mesh data).
```

### Brief the human's intent, not only the list **Tested**
See section 5.

## 4. Scores: be honest **Tested**

Evidence: a reviewer refused to score motion from stills (stills hid empty stretches) and asked for 28-second clips at 60 fps from eye view and top view. Another loop ended at 7 when the reviewer said 9 needs human decisions.

- Report the score the reviewer gave, with its model name and the round number. Do not round up. Do not average away a bad score.
- Report the full history of the loop, including the drops.
- Put the evidence next to the score (clip names, check outputs).
- If you did not run a check, say "not run", and do not let the score imply it.
- A lightweight model score and an final-review model score are different instruments. Report the final-review model score as the gate and the lightweight model scores as hints.
- Score the **result**, not the effort: do not write "9/10 after 13 rounds" in a way that hides that round 1 was 4.
- Typical gains: about half a point to one point per round. Plateaus are normal at 7 to 7.5; they usually mean a design decision, not another polish pass.
- Late rounds needed the checks the reviewer asked for (a lite settings set, an opposite-side test), not only new looks.
- Ask: "Is this score supported by Play captures and concrete checks?" before you accept it.

Score history line format:

```
R1 4 | R2 5 | R3 6 | R4 6.5 | R5 7 | ... | R13 9 (8.9)   reviewer: final-review model, resumed each round   evidence: clips r1..r13
```

## 5. Read reviews broadly: intent over the literal list **Tested** (as a lesson)

Evidence: an egg-opening effect crawled from 3 to 7 over many rounds of point fixes (timestamps, sizes). The human said to think beyond the output and about the bigger idea behind the review. Later rounds that looked at the intent (pacing, the sense of triumph, what great games do) moved faster, and the reviewer's own broader note ("the reward still leans on typography") became the next idea.

For each review ask:
1. What is the reviewer really reacting to (pacing, clarity, reward feel, fairness)?
2. What would a great version look like beyond these five fixes? How do top games solve the same thing?
3. Is there a redesign hiding behind the list?

Then brief the next agents on the intent, not only on the numbers. This applies equally to:
- agent reviews,
- an outside model's reviews,
- player or user feedback (including AI testers, guide 03),
- the human's own comments.

Also: two reviewers sometimes want opposite things on one item. Decide by the human's wishes and by the final-review model gate. Push back with evidence on false positives (for example, "reads as a roof that changes shape" turned out to be a deliberate shape).

## 6. Loops for several items **Used but unverified**

Owner's request: use a subagent for each thing individually, then rate the work and keep fixing, aiming for 9/10 with a stop rule. Pattern:
1. One builder agent per item. One Studio writer at a time.
2. A review loop per item, with the same final-review model reviewer or a fresh one per item.
3. Cheap models where you can (lightweight model, or low-effort final-review model) to save tokens.
4. Do not ask the human between rounds. Keep going round after round. Stop at the target, or when a human decision is required.

## 7. Stop rules **Tested**

Stop when any of these is true:
1. **Target met**: the final-review model gate scores the target (9/10 here), supported by checks.
2. **Human decision needed**: the reviewer says the next gain needs a choice only the human can make. Report that choice and stop.
3. **Two failed rounds on the same defect**: write the diagnosis in `docs/issues.md` and ask. (Orchestrator rule.)
4. **Budget**: the outside model's quota or your own token budget is low. Say so and offer the options.
5. **Revert signal**: the human says to undo. Restore from the backup and keep only bug fixes (guide 01, section 6).
6. **Scope creep**: the loop has turned into a redesign nobody asked for.

Do not stop because the reviewer was nice once, and do not keep going because a lightweight model reviewer is still at 6.

## 8. After the gate

1. Fix, re-test in Play, and report: fixed, dropped, left, and why.
2. Optional final pass by an outside model **after** the loop ends (guide 02, section 8).
3. Ask the human to look. The human's verdict beats every agent score.
4. Log the result and the score history in your notes.

## 9. The final report (copy)

```markdown
## Result
<what was built or fixed, one paragraph>

## Scores
Gate reviewer: final-review model, resumed each round. History: R1 .. Rn. Final: <x>/10 (<sub-scores>).
Cheaper reviewers (hints only): <list>

## Evidence
- Checks run: <command -> result>
- Play captures / clips: <names>
- Not run: <list>

## Fixed / dropped / left
- Fixed: ...
- Dropped (and why): ...
- Left (and why): ...

## Decisions only you can make
1. ...

## State
Unsaved in Studio / saved by you at <time>. Backups: <names>.
```

## 10. Common mistakes

| Mistake | Fix |
|---|---|
| Reviewer briefed without the human's wishes | Put the wishes, in their words, at the top |
| Reviewer sees only stills for a motion effect | Give it clips at the real frame rate, from two views |
| Reviewer marks down the game's own things | List them in the brief |
| Ten rounds of polishing a flawed design | Read the review for intent; consider a redesign |
| Two final-review model reviewers with different taste | One final-review model gate |
| Reviewer edits files | Read-only tools |
| Score reported without the history | Report all rounds |
| "Passed" with no output | Evidence or "not run" |
