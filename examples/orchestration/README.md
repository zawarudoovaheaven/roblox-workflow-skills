# Portable orchestration examples

The files in [agents/](agents/) are reusable briefs, not runtime configuration. Give one brief to each suitable worker or perform the roles sequentially.

1. Write the goal, constraints, and checks in your project.
2. Assign independent, file-bounded work using the builder brief.
3. Use the reviewer and verifier briefs to inspect changes and run real checks.
4. Save completed tasks, failing checks, and the next action in docs/handoff.md before switching sessions.

No launcher, session hooks, or model account is required.
