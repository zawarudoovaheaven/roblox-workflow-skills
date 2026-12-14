#!/usr/bin/env sh
# Installs the skills in this bundle into your Claude Code skills folder.
# Usage: sh install.sh            (user-wide: ~/.claude/skills)
#        sh install.sh --project  (this folder: ./.claude/skills)
set -e
here="$(cd "$(dirname "$0")" && pwd)"
if [ "$1" = "--project" ]; then target="$(pwd)/.claude/skills"; else target="$HOME/.claude/skills"; fi
mkdir -p "$target"
for src in "$here"/skills/*/ "$here"/vendor/*/; do
  [ -d "$src" ] || continue
  name="$(basename "$src")"
  if [ -e "$target/$name" ]; then
    mkdir -p "$(dirname "$target")/skills-backup"; mv "$target/$name" "$(dirname "$target")/skills-backup/${name}_$(date +%Y%m%d-%H%M%S)"
    echo "Existing $name backed up"
  fi
  cp -R "$src" "$target/$name"
  echo "Installed $name -> $target/$name"
done
root="$(dirname "$target")"
for pair in "examples/orchestration/agents:agents" "commands:commands"; do
  src="$here/${pair%%:*}"; dst="$root/${pair##*:}"
  [ -d "$src" ] || continue
  mkdir -p "$dst"
  for f in "$src"/*.md; do
    n="$(basename "$f")"
    if [ -e "$dst/$n" ]; then echo "Skipped $n: already exists in $dst"; else cp "$f" "$dst/$n"; echo "Installed $n -> $dst"; fi
  done
done
echo "Done. Restart Claude Code, then ask: 'use the roblox-claude-workflow skill'."
