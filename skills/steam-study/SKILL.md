---
name: steam-study
description: Pull and study public Steam data for a game - store page, tags, owner estimates and player reviews - then turn it into design notes. Use when asked to study, research, analyse or tear down a Steam game, read its reviews, or find what players love or hate about it.
---

# Steam study

Status: **Used** (not formally tested). When last tried, the Steam reviews endpoint was failing; store data and SteamSpy worked.

Optional companion skills (the data pull works without them, only sections 3 and 4 use them): `youtube-transcript` and `defuddle` (third-party skills, install them from their own repositories as listed in THIRD_PARTY.md), an Obsidian vault skill such as `obsidian:claude-vault` (or just write plain notes in any folder), and the context-mode plugin's `ctx_execute` (or use a short Python script instead).

Gather public data about a Steam game and turn it into design lessons. Study only: never recreate a specific existing game (its name, characters, art, music, levels or look). Borrow principles, not content.

## 1. Pull the data

```
python ~/.claude/skills/steam-study/scripts/steam_fetch.py "<game name or appid>" --out "<folder>" --reviews 500
```

- Reads only public endpoints (store.steampowered.com, steamspy.com). No key, no cookies. Sleeps 1 s between review pages.
- Check the printed matches: the first search hit is used. Pass the appid if it picked the wrong game.
- Output: `details.json` (store page incl. `detailed_description` HTML), `steamspy.json` (tags, owner estimate), `reviews.jsonl` (one review per line: up, helpful, hours, hours_at_review, date, text), `summary.md`.
- Put the folder in scratch, not the vault: raw reviews are bulky and are other people's writing. Only distilled notes go in the vault.

If it prints "reviews unavailable": Steam was redirecting `appreviews` to its home page (seen on 2026-12-01 for every game tried). Do not work around it with fake age-gate cookies. Fallback: open `https://steamcommunity.com/app/<appid>/reviews/?browsefilter=toprated` in the built-in browser and read it with `get_page_text`, or retry the script another day.

## 2. Read the reviews without flooding context

Use `ctx_execute` (context-mode) or a short Python script over `reviews.jsonl`. Print counts and short quotes only:
- up vs down split, and split by hours played (<2 h, 2-10 h, 10-50 h, 50 h+): early refunds vs long-term fans say different things
- most-helpful positive and negative reviews (top 10 each, trimmed to ~300 chars)
- recurring words/themes in negative reviews (balance, grind, RNG, length, price, bugs, controls)
Quote players sparingly and briefly in notes; paraphrase the rest.

## 3. Add other sources

- YouTube gameplay and dev talks: the optional `youtube-transcript` skill (saves to the vault's `05 Reference/Transcripts`).
- Wiki, SteamDB, dev blog, patch notes: the optional `defuddle` skill for clean page text.
- Patch notes show what the developer had to fix: a strong signal of what didn't work.

## 4. Write the study into the vault

Follow your vault skill's rules (for example the optional `obsidian:claude-vault`), or plain Markdown notes if you have none. One hub note for the game plus one short note per mechanic or lesson, linked from the hub. Keep three things apart in every note:
- **Facts** (with source: store page, review, video timestamp, patch note)
- **Inferences** (why it works, marked as a guess)
- **For our games** (what principle could transfer to a Roblox game, and what to avoid)

Hub sections: core loop in one sentence; session length and run structure; meta-progression; economy and item/upgrade synergies; randomness and how it is made to feel fair; juice and feedback; what players praise; what players complain about; open questions.
