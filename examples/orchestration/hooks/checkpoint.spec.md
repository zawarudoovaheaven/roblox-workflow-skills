# checkpoint.js spec

One Node script (CommonJS, Node built-ins only) used by three Claude Code hooks. Invoked as `node checkpoint.js <mode>` with the hook's JSON on stdin. Hook input fields used: `session_id`, `transcript_path`, `cwd`, `trigger` (PreCompact only).

## Hard rules
- Never fail the hook: catch every error, exit code 0 in every mode, print nothing on error. (Exit code 2 would block compaction.)
- Write only to `<projectDir>/.claude/compactions.log` and the state file in `os.tmpdir()`.
- Fast: under 500 ms with a 1 MB transcript tail.

## Common values
- `projectDir` = env `CLAUDE_PROJECT_DIR`, else input `cwd`, else `process.cwd()`.
- `goalActive` = `<projectDir>/docs/goal.md` exists and matches `/^Status:\s*active\b/mi`. goal.md is read as UTF-8 with a leading BOM removed, so `Status:` or `Session:` on line 1 still matches.
- `override` = integer env `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` if 1 to 100, else none. `orchestrate.cmd` sets 40 and `orchestrate-larger.cmd` sets 60; ordinary sessions have none.
- `handoffAgeMin` = whole minutes since `<projectDir>/docs/handoff.md` was modified, or `missing`.
- `goalSession` = the captured id from the first goal.md line matching `/^Session:[ \t]*([A-Za-z0-9_-]+)[ \t]*$/mi`, or none.
- `isOwner` = `goalActive` and `goalSession` exists and input `session_id` is a string equal to it. The hooks are project-wide and fire in every session started in the folder; only the session that owns the goal may get output. (Session ids survive compaction.)

## Mode `meter` (PostToolUse)
1. If not `isOwner`, or input `agent_id` is a non-empty string (the hook fired inside a subagent; workers must not be told to edit the handoff): no output and no state write.
2. Read at most the last 1 MB of `transcript_path` (JSONL). If the read started mid-file, drop the first partial line. Walk lines from the end, skip lines that fail `JSON.parse`, and take the first object with `type === "assistant"`, a `message.usage` object, and `isSidechain !== true`. No such line: no output.
3. `used` = `input_tokens + cache_creation_input_tokens + cache_read_input_tokens + output_tokens` from that usage (missing = 0). `model` = `message.model`.
4. `window`: env `CLAUDE_CODE_AUTO_COMPACT_WINDOW` if an integer >= 100000; else the first positive number found in, in order, `<projectDir>/.claude/settings.local.json`, `<projectDir>/.claude/settings.json`, `<os.homedir()>/.claude/settings.json`, checking `modelSettings[model].autoCompactWindow` then top-level `autoCompactWindow` in each file; else 200000. Unreadable or invalid JSON files are skipped.
5. Compaction start, measured on Claude Code 2.1.312 (evidence in `docs/archive/2026-11-20-orchestration-setup/progress.md`, T12 and T13): `effective` = max(1, window - 20000). `byDefault` = max(1, effective - 13000). `compactAt` = `byDefault` with no override, else min(`byDefault`, max(1, round(effective * override / 100))) (the override can only lower it). `atPct` = compactAt / window * 100 and `pct` = used / window * 100, both rounded to one decimal. `warnAt` = max(1, atPct - 5), rounded to one decimal.
6. State file `os.tmpdir()/claude-checkpoint-<session_id with every char outside [A-Za-z0-9_-] removed>.json`, holding `{ warned, pct, used, window, threshold, compactAt, at }` (`threshold` = override or null, `at` = ISO time). Missing or bad state = `{ warned: false }`.
7. If `pct >= warnAt` and not `warned`: print exactly one JSON object
   `{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":MSG}}` and set `warned = true`.
   If `pct < warnAt - 10`: set `warned = false` (re-arm after a compaction).
   Always write the state file.
8. `MSG` = `Context is about <pct>% of the <window/1000>K auto-compact window; compaction starts near <atPct>% (<source>). Update docs/handoff.md now (state, changed files, verification, next steps), then continue.` `source` = `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=<override>`, or `default: no CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`.

## Mode `pre-compact` (PreCompact)
1. Always append one line to `<projectDir>/.claude/compactions.log` (create the file if needed):
   `<ISO time> pre-compact trigger=<trigger or ?> session=<session_id or ?> goal=<active|inactive> handoff_age_min=<handoffAgeMin> owner=<yes|no>`
2. If `isOwner`, print this plain text (it becomes instructions for the compaction summary):
   `Keep in the summary: the active goal in docs/goal.md, the task ids in progress, files changed since the last handoff, and checks not yet run. Tell the resumed session to read CLAUDE.md and docs/handoff.md first.`

## Mode `post-compact` (SessionStart, matcher `compact`)
1. Always append `<ISO time> post-compact session=<session_id or ?> goal=<active|inactive> handoff_age_min=<handoffAgeMin> owner=<yes|no>` to the same log.
2. If `isOwner`, print plain text:
   - line 1: `Context was compacted. Before anything else, read CLAUDE.md and resume from docs/handoff.md (below). Do not redo finished tasks.`
   - line 2: `--- docs/handoff.md (updated <handoffAgeMin> min ago) ---`
   - then the handoff text, cut to its first 8000 characters, followed by `[handoff truncated]` on its own line when cut. If the handoff is missing, line 2 is `docs/handoff.md is missing.` and nothing follows.

## Unknown or missing mode
No output, exit 0.

## Tests (`checkpoint.test.js`, `node:test` + `node:assert`, no dependencies)
Run the script as a child process (`spawnSync(process.execPath, [script, mode], { input, env })`) against temp project and temp home folders made with `fs.mkdtempSync` (set `CLAUDE_PROJECT_DIR`, `USERPROFILE` and `HOME` to them so real settings are never read), and remove them afterwards. Use a unique `session_id` per test and delete its state file. Cover at least:
1. meter: inactive goal gives no output.
2. meter: active goal, below `warnAt` gives no output; crossing it gives the JSON once (assert stdout is exactly one line and `hookEventName === "PostToolUse"`); a second call does not warn again; after dropping below `warnAt - 10` and crossing again it warns again.
3. meter: window from env, from user `modelSettings`, and project settings winning over user settings.
4. meter: override 60 on a 200K window starts at 108K (54%), warns at 49% and not at 48%; override 40 starts at 72K (36%); no override on a 400K window starts at 367K (91.8%) and names the default; override 95 is capped at the default start; `0`, `101`, `abc`, `40.5` count as no override.
5. meter: sidechain lines and malformed lines are skipped.
6. every mode: missing transcript, empty stdin and bad JSON stdin give exit 0. meter prints nothing; pre-compact and post-compact follow the owner rule, so with no `session_id` in the input they print nothing (they still log).
7. pre-compact: log line format and the active-goal text; inactive goal prints nothing but still logs.
8. post-compact: handoff included; truncation at 8000 with the marker; missing handoff message.
9. meter: input with `agent_id` set prints nothing even above `warnAt`, and writes no state file.
10. meter: a transcript over 1 MB whose tail starts mid-line (and whose earlier lines would give a different usage) still finds the last assistant line.
11. Owner checks. Existing tests put a `Session: <their session_id>` line in their fixture goal.md so they still pass. New: with an active goal and another session's id on the Session line, meter at 90% prints nothing and writes no state file, pre-compact and post-compact print nothing and log `owner=no`; with no Session line, all three print nothing; the matching id logs `owner=yes` and prints as before.
