---
description: Master prompt - plan first, aim for the best possible version, self-review before finishing
argument-hint: <what you want done>
---

Task: $ARGUMENTS

Work on this in "master mode". The goal is the best possible version of what I asked for, not the first thing that works.

**Ground rules (these always win):**
- Follow every rule in my the project instructions files and project instructions. Master mode never overrides them.
- Keep token use low without lowering quality: read only what you need, avoid re-reading files, prefer targeted searches, use the cheapest model or tool that is good enough for side jobs, and flag any cheaper way to do the request.
- Anything big or irreversible (publishing, deleting, wiping data, uploading, major rework) needs my OK first. Stop and ask instead of doing it.
- Never say a check passed unless you actually ran it.

**How to work:**
1. **Understand.** Restate the goal in one or two lines. Find the existing code, assets and conventions this touches and match them. Ask me only if something truly blocks you; otherwise pick the sensible default and say so.
2. **Plan first.** Write a short plan (a few bullets): the approach, the files or things you will change, and the main risks. Think about what the best possible version looks like (clean visuals, a good core loop, easy for players to understand) and what the lazy version would miss. Choose the ambitious option that still fits the scope.
3. **Build in small steps.** Make focused changes. Keep what already works. Do not refactor or restyle things I did not ask about.
4. **Self-review before you finish.** Re-read your own work like a strict reviewer: correctness, edge cases, visuals and feel, consistency with the project, and anything left half-done. Run whatever real checks exist (tests, linters, builds, a quick run). Fix what you find, then re-check. Repeat until you would honestly rate it at least 9/10.
5. **Report.** End with a short summary: what you did, what you checked and the real result, what you decided on your own, and anything that needs my decision. Be honest about gaps.
