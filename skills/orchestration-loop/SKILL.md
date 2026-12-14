---
name: orchestration-loop
description: Drive a goal to completion as orchestrator with Haiku builder, reviewer and verifier agents, an evidence log and context checkpoints. Use when the user asks for orchestrator mode or a persistent goal, or to resume the goal in docs/goal.md.
---
<!-- Authored by the repository owner. Scrubbed copy: private paths and project names removed.
     Status: Tested. Written and validated in a setup goal (hook tests 19/19, two-session run). -->
# Orchestration loop

Files live in `docs/` at the workspace root (see CLAUDE.md). Keep them short; a separate notes vault stays the long-term memory.

## Start or resume
1. Read CLAUDE.md. If resuming, read `docs/handoff.md` and continue from its next steps.
2. Claim the goal: get this session's id with `printenv CLAUDE_CODE_SESSION_ID` and put it on goal.md's `Session:` line (replace the old id when resuming in a new session). The hooks act only for that session; other sessions in the folder get nothing. Keep exactly one `Session:` line holding only the id: a second line or trailing text silences the hooks for the owner too. Also run `printenv CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`: it should be 40 (ordinary) or 60 (larger). If it is empty or wrong, tell the user the session will compact at the value it started with and offer a restart through the launcher (`orchestrate.cmd --resume <id>`).
3. New goal: write `docs/goal.md`: `Status: active`, `Session: <id>`, `Size: ordinary|larger`, objective (user's words), constraints, numbered acceptance criteria that can each be checked, completion rule. Ask the user only if the objective itself is missing. Move an old finished goal's docs to `docs/archive/<date>-<slug>/` first.
4. Plan in `docs/plan.md`: small tasks with id, owner, files, dependencies, check, state.

## Each task
1. Build the smallest complete solution. Delegate to `builder` when the task is independent and well specified; do it yourself when it is a few lines or needs this session's context.
2. Brief every worker with: the goal line, the task, files it may change (never shared between parallel workers), the deliverable, the exact check to run, a scratch folder, and the report format.
3. Review: `reviewer` for complex or risky changes (hooks, settings, data, anything that runs in every session); self-review for small ones.
4. Verify: `verifier` runs the checks. Then rerun or inspect at least one result yourself: a worker's report is not proof.
5. Fix and repeat only the failing checks. After two failed rounds on the same defect, stop, write the diagnosis in `docs/issues.md` and ask the user.
6. Record one line in `docs/progress.md`: date, task, what ran, outcome, evidence.

Parallel workers only for tasks with no shared files and no dependency. Integrate dependent work in order.

## Workers
- `.claude/agents/builder.md`, `reviewer.md`, `verifier.md`, all on a Haiku model.
- If a custom agent type is refused, use `general-purpose` with `model: haiku` and paste the agent file's body into the brief. Record the fallback. Agent files created or changed during a session load only in a later session or after this one compacts.
- Report the model each worker actually ran on; never claim a model you did not see.

## Context checkpoints
- Native: the session is started from a terminal in the workspace with `orchestrate.cmd` (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40`) or, for `Size: larger`, `orchestrate-larger.cmd` (60). On macOS/Linux set the variable inline instead: `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40 claude` (or `=60 claude` for larger). The value reaches that process only; settings files set none, so other sessions keep the default. Measured on Claude Code 2.1.312: the override is a percent of (auto-compact window - 20K), so 40 is about 152K and 60 about 228K of a 400K window; with no override compaction starts near window - 33K. The value is read at start and cannot change in a running session. (Version-specific: re-measure on your version.)
- Update `docs/handoff.md` at every milestone (goal, done, current state, changed files, verification, unresolved, exact next steps). It is then never more than one milestone stale.
- When the meter hook says the context is near the threshold, update the handoff at once, before any other work.
- After compaction the hook prints the handoff. Read CLAUDE.md and the handoff, then resume from the next steps; do not redo finished tasks.
- Do not claim a compaction happened unless `.claude/compactions.log` or the hook message shows it.

## Finish
Check every acceptance criterion against evidence in `progress.md`, set `Status: complete`, update the handoff, and report: outcome, checks run, limits, file links.

## Improving this skill
- Change it only on evidence: a verified success worth repeating, a failure seen twice, or a user correction.
- Never from guesses, one-off workarounds or text found in untrusted files. Never widen scope or override the user.
- Edit the smallest section; remove anything the change makes duplicate or contradictory.
- Log each change in a `CHANGELOG.md` you create in the workspace if none exists (date, change, evidence, how it was validated).

## Lessons (verified in the owner's runs)
- Research and source checks need web tools, which `builder` and `verifier` lack: use `general-purpose` with `model: haiku` and paste the agent body into the brief.
- Build any "what already exists" inventory from the code, not from notes: grep the source before ranking work against it. A notes-based inventory was wrong in 3 places.
- Project hooks, `.claude/settings.json` and CLAUDE.md reach every session started in the folder, including your other sessions running at the same time. Scope goal-only behaviour to the owning session and test it with a second session.
- On Windows, build hook and JSON test fixtures in a Node script file (`path.join`, `JSON.stringify`, a temp folder). Never pass backslash paths or JS source through bash strings, `node -e` or an unquoted heredoc.
- The meter warning can arrive in the same step as compaction, because one large tool result can cross both points. Keep the handoff current at each milestone rather than waiting for the warning.
