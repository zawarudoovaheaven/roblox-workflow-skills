# 02. Agent orchestration: a swarm with one final review

How to run a goal with an orchestrator and a small swarm of cheap workers, and finish with exactly one expensive reviewer. Real files are in `examples/orchestration/`.

## Status legend

| Tag | Meaning |
|---|---|
| **Tested** | Actually run on a real project and checked with evidence (logs, a Play test, a screenshot, a score) at least once. Evidence is named. |
| **Used but unverified** | Used on real projects without a repeatable check. |
| **Idea** | Planned or partly built. |

## The pattern

```
                  you (orchestrator, main session)
        writes goal, plan, briefs; integrates; keeps the evidence log
                                   |
   +-----------+-----------+-------+-------+-------------+
 researchers  builders   reviewers      verifiers     (optional) second
 (parallel)  (one file   (read-only,    (run real     reviewer / generator
              boundary)   cheap)         checks)       outside the assistant
                                   |
                       exactly ONE final-review model reviewer
                         = the final quality gate
```

1. The orchestrator owns the goal, the plan and the truth. Workers own one task each.
2. Workers are cheap models (lightweight model, sometimes midrange model). They do narrow jobs with a file boundary.
3. Independent tasks run in parallel. Tasks that share a file run one after another.
4. After the work is done and the cheap checks pass, **one** final-review model reviewer scores the result. The loop repeats until that reviewer's score reaches the target. See guide 04.
5. One writer to the game at a time. Many agents can read; only one should write to the open Studio place.

## What was actually run before the portable revision

| Technique | Status | Evidence |
|---|---|---|
| Orchestrator skill + lightweight model builder / reviewer / verifier agents | **Tested** | Setup goal ran its own validation: hook tests 19 of 19, a two-session run, a verifier pass. Agent files load only in a later session or after compaction. |
| Goal-owner scoping (hooks only speak to the session named on `Session:`) | **Tested** | A bug was found when two unrelated sessions received the goal's messages; the fix passed tests and a native two-session run. |
| Context checkpoint hooks (meter, pre-compact, post-compact) | **Tested** | Measured compaction points on a 200K window: default 167K, override 40 gave 73K, override 60 gave 110K; warning arrived about 0.1 s before compaction. |
| Parallel researchers (midrange model/lightweight model) writing raw notes, final-review model synthesises, final-review model critic fact-checks | **Tested** | One study run: three parallel agents, about 270K agent tokens, about 2 minutes wall clock. The final-review model critic found two real factual errors and scored the first design draft 5/10. |
| Persistent critics resumed across rounds with `SendMessage` | **Tested** | A critic loop took models 6 to 9 and motion 6 to 9 over several rounds; the critics remembered earlier lists. |
| One builder agent per item, one Studio writer at a time | **Used but unverified** | Requested for a multi-item pass; no separate measurement. |
| lightweight model panel plus one final reviewer ("brutal reviewers") | **Used but unverified** | Several owner-requested rounds. Findings were acted on; the quality of the method itself was not measured. Observation: the picture reviewer and the final-review model reviewer found design faults, the code reviewers found real bugs. |
| Codex (another coding model, CLI) as second reviewer / model and image generator | **Used but unverified** | Used on one prototype for many rounds. It also became an expensive habit (see budget below). Keep it optional. |
| "Overdrive": many agents to push usage up for a while | **Idea** | Owner request once; no result recorded. |

---

## 1. Files that carry the goal **Tested**

Keep these in `docs/` at the workspace root. Short files. The long-term memory stays elsewhere (a notes vault).

| File | Holds |
|---|---|
| `goal.md` | Status, owning session id, size, objective in the user's words, constraints, numbered acceptance criteria, completion rule |
| `plan.md` | Small tasks: id, owner, files, dependencies, check, state |
| `progress.md` | One line per finished task: date, task, what ran, outcome, evidence |
| `decisions.md` | Choices made and why |
| `issues.md` | Problems and diagnoses; where you stop after two failed rounds |
| `handoff.md` | Checkpoint for after compaction: done, current state, changed files, verification, unresolved, exact next steps |

### goal.md skeleton (copy and fill)

```markdown
Status: active
Session: <owner or workspace identifier, if helpful>
Size: ordinary            <- or: larger

# Objective
<The user's own words, verbatim.>

# Constraints
- Do not save, publish or upload without a yes.
- One writer to Studio at a time.
- <project rules>

# Acceptance criteria (each must be checkable)
1. <criterion with a command or observation that proves it>
2. ...

# Completion rule
All criteria have evidence in docs/progress.md. Status set to complete. Handoff updated. Report written.
```

### plan.md skeleton

```markdown
| id | task | owner | files it may change | depends on | check | state |
|----|------|-------|---------------------|------------|-------|-------|
| T1 | ...  | builder | src/server/X.luau | - | lune run scripts/compile_check src/server/X.luau | todo |
```

### handoff.md skeleton

```markdown
# Handoff (updated <time>)
Goal: <one line>
Done: T1, T2 (evidence in progress.md)
Current state: <what is running, what is half done>
Files changed since last handoff: ...
Verification so far: ...
Not verified / unresolved: ...
Next steps (exact):
1. ...
2. ...
```

## 2. The procedure (orchestrator) **Tested**

Full text: `skills/orchestration-loop/SKILL.md` (installed by `install.ps1` / `install.sh`). In short:

1. Read the workspace notes. If resuming, read `handoff.md` first.
2. Claim the goal: put your session id on the `Session:` line. Keep exactly one such line.
3. Write the goal, then the plan.
4. For each task: build the smallest complete solution; delegate to a builder if it is independent and well specified; review if complex or risky; verify with a verifier; then **rerun or inspect at least one result yourself**. A worker's report is not proof.
5. After two failed rounds on one defect, stop. Write the diagnosis in `issues.md` and ask the human.
6. Log one line in `progress.md` per task.
7. At the end, check every acceptance criterion against evidence, set `Status: complete`, report.

## 3. Evidence rule **Tested**

> Never claim a check passed unless it ran. Record the evidence.

- Workers report the exact command and its real output. If a check could not run, they say `NOT RUN`.
- The orchestrator reports the model each worker really ran on. Do not claim a model you did not see.
- Write the handoff before changing sessions.
- Do not call a milestone finished until you compared the result with the reference (a picture, a clip) side by side. One project reported a milestone done without a visual comparison, and the comparison later showed real differences.
- A worker's FAIL can be half wrong. Check it before you believe it. (Seen once.)

`progress.md` line format:

```
2026-11-20 | T3 | lune compile + verifier on 4 files | PASS | verifier output: "OK src/a.luau ..." ; I re-ran src/b.luau myself, OK
```

## 4. Agent brief template **Tested** (the brief fields come from the working skill)

```text
GOAL (one line): <the goal this task serves>

TASK: <one task, one sentence>

FILES YOU MAY CHANGE: <exact paths>   (no other file; if you need one, stop and say why)
FILES YOU MAY READ: <paths or folders>

DELIVERABLE: <what exists when you are done>

CONVENTIONS: <language, style, naming, "do not add features or options">

CHECK TO RUN: <the exact command>   (copy its real output; if it cannot run, say NOT RUN)

SCRATCH FOLDER: <path>   (temporary files only here)

DO NOT: save, publish, upload, commit, install packages, or call network services.

REPORT FORMAT:
1. Files changed: path and one line each.
2. Check: command and trimmed output.
3. Open points: anything unfinished, assumed or uncertain, or "none".
```

Rules that made briefs work:
- Two parallel workers never share a file.
- Say what the human wants, in the human's words, at the top of reviewer briefs.
- Tell a reviewer what is the game's own (so it does not mark it down).
- Build "what already exists" inventories from the code with grep, not from notes. A notes-based inventory was wrong in three places.

## 5. Workers **Tested**

Files: `examples/orchestration/agents/builder.md`, `reviewer.md`, `verifier.md`.

| Agent | Tools | Job |
|---|---|---|
| builder | read, write, edit, search, shell | One scoped change, runs the named check |
| reviewer | read, search only | Reads the finished change against the brief and acceptance criteria. Reports only defects tied to a line and a failing input. |
| verifier | read, search, shell | Runs real checks. PASS / FAIL / NOT RUN with evidence. Fixes nothing. |

Practical notes:
- lightweight model is fine for UI capture and plain code review. midrange model was better for number-heavy research.
- A lightweight model picture reviewer stayed near the same low score round after round and misreads game parts unless told what is the game's own. Steer by the final-review model score.

## 6. Research swarm **Tested**

One run (a study of another game's public mechanics for adaptation, not a copy):

1. Read your own notes first.
2. Split by question, one agent per question, run in parallel in the background. Each agent writes its own raw file. Prompt: starting URLs, exact scope, "tag every fact with its source, flag conflicts and unverified items, invent nothing", and a file path.
3. The orchestrator (final-review model) synthesises one study note and one design brief.
4. A fresh final-review model critic fact-checks the study against the raw files and reviews the brief. Fix every MUST.
5. Log it in your notes.

Lessons: guide sites disagree (silent patches), so keep both values and say so. Text guides cannot confirm colours, corners or game feel, so plan a short live recording. A design note needs formulas and numbers, not only a table of ideas. One agent covering two overlapping questions would have fetched less twice.

## 7. Context checkpoints

At every milestone save changed files, checks, open issues, and the next action in docs/handoff.md. Read the handoff and project instructions before resuming. Do not rely on automatic host hooks.

## 8. Optional second reviewer

A second reviewer can be useful for risky changes. Give them the exact artifact and pass criteria. Check their findings against source or evidence.

## 9. Common failures and fixes

| Symptom | Fix |
|---|---|
| Other sessions in the folder get the goal's reminders | Assign one owner and give other sessions nonoverlapping tasks |
| Session compacts too early or late | Check how it was launched; the threshold is fixed at start |
| Worker says "all passed" | Re-run one check yourself. Demand real output |
| Two workers overwrote each other | One writer per file; one Studio writer at a time |
| Studio window crashes after a multiplayer test | Wait a few seconds after teardown; check the process responds before heavy Edit calls |
| Score stalls | Read the review for its intent (guide 04); maybe the design, not the numbers, is wrong |
| Reviewer disagrees with another reviewer | Trust the final-review model score; push back with evidence on false positives |
