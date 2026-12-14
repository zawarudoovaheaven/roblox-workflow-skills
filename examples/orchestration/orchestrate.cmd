@echo off
rem Starts Claude Code for an orchestrated goal: auto-compaction at 40% of the window.
rem Usage: orchestrate.cmd [any claude arguments]. Larger tasks: orchestrate-larger.cmd (60%).
setlocal
cd /d "%~dp0"
set CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40
claude %*
