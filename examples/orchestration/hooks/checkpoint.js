'use strict';
// checkpoint.js: one script for three Claude Code hooks.
// Usage: node checkpoint.js <meter|pre-compact|post-compact>, hook JSON on stdin.
// Never fails the hook: every error is swallowed, exit code is always 0.

const fs = require('fs');
const os = require('os');
const path = require('path');

const TAIL_BYTES = 1024 * 1024;
const HANDOFF_MAX = 8000;
const DEFAULT_WINDOW = 200000;
// Measured on Claude Code 2.1.312 (see the owner setup log, tests T12-T13):
// CLAUDE_AUTOCOMPACT_PCT_OVERRIDE is a percent of (window - RESERVE), and with no override
// compaction starts near (window - RESERVE - DEFAULT_MARGIN).
const RESERVE = 20000;
const DEFAULT_MARGIN = 13000;
const TOKEN_KEYS = ['input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens'];

const PRE_COMPACT_TEXT =
  'Keep in the summary: the active goal in docs/goal.md, the task ids in progress, files changed since the last handoff, and checks not yet run. Tell the resumed session to read CLAUDE.md and docs/handoff.md first.';
const POST_COMPACT_LINE1 =
  'Context was compacted. Before anything else, read CLAUDE.md and resume from docs/handoff.md (below). Do not redo finished tasks.';

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function nonEmptyString(v) {
  return typeof v === 'string' && v.length > 0 ? v : null;
}

function envInt(name) {
  const raw = process.env[name];
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  const n = Number(raw.trim());
  return Number.isInteger(n) ? n : null;
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
  } catch (e) {
    return null;
  }
}

function readStdin() {
  try {
    const parsed = JSON.parse(fs.readFileSync(0, 'utf8'));
    return isPlainObject(parsed) ? parsed : {};
  } catch (e) {
    return {};
  }
}

function projectDirOf(input) {
  return nonEmptyString(process.env.CLAUDE_PROJECT_DIR) || nonEmptyString(input.cwd) || process.cwd();
}

// Reads docs/goal.md once (without a leading UTF-8 BOM); returns null when it is missing.
function readGoal(projectDir) {
  try {
    return fs.readFileSync(path.join(projectDir, 'docs', 'goal.md'), 'utf8').replace(/^﻿/, '');
  } catch (e) {
    return null;
  }
}

function goalActiveIn(text) {
  return text !== null && /^Status:\s*active\b/mi.test(text);
}

function goalSessionIn(text) {
  if (text === null) return null;
  const m = /^Session:[ \t]*([A-Za-z0-9_-]+)[ \t]*$/mi.exec(text);
  return m ? m[1] : null;
}

// The hooks are project-wide; only the session that owns the goal gets output.
function ownership(projectDir, input) {
  const text = readGoal(projectDir);
  const active = goalActiveIn(text);
  const goalSession = goalSessionIn(text);
  const isOwner =
    active && !!goalSession && typeof input.session_id === 'string' && input.session_id === goalSession;
  return { active, isOwner };
}

function handoffAgeMin(projectDir) {
  try {
    const st = fs.statSync(path.join(projectDir, 'docs', 'handoff.md'));
    return String(Math.max(0, Math.floor((Date.now() - st.mtimeMs) / 60000)));
  } catch (e) {
    return 'missing';
  }
}

function appendLog(projectDir, line) {
  const dir = path.join(projectDir, '.claude');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  fs.appendFileSync(path.join(dir, 'compactions.log'), line + '\n');
}

// The session's compaction percent from its environment (set by orchestrate.cmd), or null.
function pctOverride() {
  const n = envInt('CLAUDE_AUTOCOMPACT_PCT_OVERRIDE');
  return n !== null && n >= 1 && n <= 100 ? n : null;
}

// Token count where auto-compaction is expected to start. The override can only lower it.
function compactAt(window, override) {
  const effective = Math.max(1, window - RESERVE);
  const byDefault = Math.max(1, effective - DEFAULT_MARGIN);
  return override === null ? byDefault : Math.min(byDefault, Math.max(1, Math.round((effective * override) / 100)));
}

function autoCompactWindow(projectDir, model) {
  const fromEnv = envInt('CLAUDE_CODE_AUTO_COMPACT_WINDOW');
  if (fromEnv !== null && fromEnv >= 100000) return fromEnv;

  const files = [
    path.join(projectDir, '.claude', 'settings.local.json'),
    path.join(projectDir, '.claude', 'settings.json'),
    path.join(os.homedir(), '.claude', 'settings.json'),
  ];
  for (const file of files) {
    const cfg = readJson(file);
    if (!isPlainObject(cfg)) continue;
    const candidates = [];
    if (model && isPlainObject(cfg.modelSettings) && isPlainObject(cfg.modelSettings[model])) {
      candidates.push(cfg.modelSettings[model].autoCompactWindow);
    }
    candidates.push(cfg.autoCompactWindow);
    for (const c of candidates) {
      if (typeof c === 'number' && Number.isFinite(c) && c > 0) return c;
    }
  }
  return DEFAULT_WINDOW;
}

// Reads at most the last TAIL_BYTES of the file. If the read starts mid-file,
// the first partial line is dropped.
function readTail(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const size = fs.fstatSync(fd).size;
    const len = Math.min(size, TAIL_BYTES);
    const buf = Buffer.alloc(len);
    const n = fs.readSync(fd, buf, 0, len, size - len);
    let data = buf.subarray(0, n);
    if (size > len) {
      const nl = data.indexOf(0x0a);
      data = nl === -1 ? data.subarray(data.length) : data.subarray(nl + 1);
    }
    return data.toString('utf8');
  } finally {
    fs.closeSync(fd);
  }
}

// Walks lines from the end and returns the first usable assistant entry.
function lastAssistantUsage(text) {
  const lines = text.split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (!line.trim()) continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch (e) {
      continue;
    }
    if (!isPlainObject(obj) || obj.type !== 'assistant' || obj.isSidechain === true) continue;
    const msg = obj.message;
    if (isPlainObject(msg) && isPlainObject(msg.usage)) {
      return { usage: msg.usage, model: nonEmptyString(msg.model) };
    }
  }
  return null;
}

function stateFileFor(sessionId) {
  const safe = String(sessionId || '').replace(/[^A-Za-z0-9_-]/g, '');
  return path.join(os.tmpdir(), `claude-checkpoint-${safe}.json`);
}

function meter(input) {
  const projectDir = projectDirOf(input);
  if (!ownership(projectDir, input).isOwner) return;
  // Hooks also fire inside subagents; workers must not be told to edit the handoff.
  if (nonEmptyString(input.agent_id)) return;

  const transcript = nonEmptyString(input.transcript_path);
  if (!transcript) return;
  const found = lastAssistantUsage(readTail(transcript));
  if (!found) return;

  const used = TOKEN_KEYS.reduce((sum, k) => {
    const v = found.usage[k];
    return sum + (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  }, 0);
  const window = autoCompactWindow(projectDir, found.model);
  const override = pctOverride();
  const startTokens = compactAt(window, override);
  const atPct = Math.round((startTokens / window) * 1000) / 10;
  const warnAt = Math.max(1, Math.round((atPct - 5) * 10) / 10);
  const pct = Math.round((used / window) * 1000) / 10;

  const stateFile = stateFileFor(input.session_id);
  const prev = readJson(stateFile);
  let warned = isPlainObject(prev) && prev.warned === true;

  if (pct >= warnAt && !warned) {
    const source = override === null ? 'default: no CLAUDE_AUTOCOMPACT_PCT_OVERRIDE' : `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=${override}`;
    const msg =
      `Context is about ${pct}% of the ${window / 1000}K auto-compact window; compaction starts near ${atPct}% (${source}). ` +
      'Update docs/handoff.md now (state, changed files, verification, next steps), then continue.';
    process.stdout.write(
      JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: msg } }) + '\n'
    );
    warned = true;
  }
  if (pct < warnAt - 10) warned = false;

  fs.writeFileSync(
    stateFile,
    JSON.stringify({ warned, pct, used, window, threshold: override, compactAt: startTokens, at: new Date().toISOString() })
  );
}

function preCompact(input) {
  const projectDir = projectDirOf(input);
  const { active, isOwner } = ownership(projectDir, input);
  const line =
    `${new Date().toISOString()} pre-compact trigger=${nonEmptyString(input.trigger) || '?'} ` +
    `session=${nonEmptyString(input.session_id) || '?'} goal=${active ? 'active' : 'inactive'} ` +
    `handoff_age_min=${handoffAgeMin(projectDir)} owner=${isOwner ? 'yes' : 'no'}`;
  try {
    appendLog(projectDir, line);
  } catch (e) {
    // logging must not block the hook
  }
  if (isOwner) process.stdout.write(PRE_COMPACT_TEXT + '\n');
}

function postCompact(input) {
  const projectDir = projectDirOf(input);
  const { active, isOwner } = ownership(projectDir, input);
  const age = handoffAgeMin(projectDir);
  try {
    appendLog(
      projectDir,
      `${new Date().toISOString()} post-compact session=${nonEmptyString(input.session_id) || '?'} ` +
        `goal=${active ? 'active' : 'inactive'} handoff_age_min=${age} owner=${isOwner ? 'yes' : 'no'}`
    );
  } catch (e) {
    // logging must not block the hook
  }
  if (!isOwner) return;

  let handoff = null;
  try {
    handoff = fs.readFileSync(path.join(projectDir, 'docs', 'handoff.md'), 'utf8');
  } catch (e) {
    handoff = null;
  }
  if (handoff === null) {
    process.stdout.write(POST_COMPACT_LINE1 + '\ndocs/handoff.md is missing.\n');
    return;
  }

  const body = handoff.length > HANDOFF_MAX ? handoff.slice(0, HANDOFF_MAX) + '\n[handoff truncated]' : handoff;
  const out =
    POST_COMPACT_LINE1 + '\n' + `--- docs/handoff.md (updated ${age} min ago) ---` + '\n' + body;
  process.stdout.write(out.endsWith('\n') ? out : out + '\n');
}

function main() {
  const mode = process.argv[2];
  if (mode !== 'meter' && mode !== 'pre-compact' && mode !== 'post-compact') return;
  const input = readStdin();
  if (mode === 'meter') meter(input);
  else if (mode === 'pre-compact') preCompact(input);
  else postCompact(input);
}

try {
  main();
} catch (e) {
  // never fail the hook
}
process.exitCode = 0;
