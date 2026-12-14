@echo off
rem Starts Claude Code for an orchestrated goal: auto-compaction at 60% of the window.
rem Usage: orchestrate-larger.cmd [any claude arguments]. Ordinary tasks: orchestrate.cmd (40%).
setlocal
cd /d "%~dp0"
set CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=60
claude %*
