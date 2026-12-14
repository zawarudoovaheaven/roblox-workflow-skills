# Orchestration examples

Owner-authored, scrubbed copies of the files behind `guides/02-agent-orchestration.md`.

| File | What it is |
|---|---|
| `agents/builder.md` | Haiku worker: one scoped change, runs the named check |
| `agents/reviewer.md` | Read-only Haiku reviewer: defects tied to a line and a failing input |
| `agents/verifier.md` | Haiku verifier: PASS / FAIL / NOT RUN with real output |
| `../../skills/orchestration-loop/SKILL.md` (repo root) | The orchestrator procedure (goal, plan, delegate, verify, record) |
| `hooks/checkpoint.js` + `checkpoint.spec.md` | Context meter, pre-compact and post-compact hook (Node, no dependencies) |
| `orchestrate.cmd`, `orchestrate-larger.cmd` | Windows launchers that set `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` to 40 / 60 |

## Install into a project
1. Copy `agents/*.md` to `<project>/.claude/agents/`.
2. Run `install.ps1 -Project` (or `sh install.sh --project`) from the repo root, or copy `skills/orchestration-loop/` to `<project>/.claude/skills/`.
3. Optional hooks: copy `hooks/checkpoint.js` to `<project>/.claude/hooks/` and add to `<project>/.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [{ "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/checkpoint.js\" meter", "timeout": 10 }] }],
    "PreCompact": [{ "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/checkpoint.js\" pre-compact", "timeout": 10 }] }],
    "SessionStart": [{ "matcher": "compact", "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/checkpoint.js\" post-compact", "timeout": 10 }] }]
  }
}
```
4. Windows: run `orchestrate.cmd` from the project folder. macOS / Linux: `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40 claude` (or a small shell wrapper).

Notes
- The hooks only speak to the session whose id is on the `Session:` line of `docs/goal.md`.
- The agent files use the model alias `haiku`. Change it if your account uses another cheap model.
- The 40 / 60 compaction maths was measured on one Claude Code version. Re-measure after updates.
- The test file `checkpoint.test.js` is not copied; the spec lists what it covered.
