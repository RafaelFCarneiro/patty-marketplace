# Copilot instructions

> **`CLAUDE.md` is the source of truth.** This file mirrors it for Copilot; if the two diverge, `CLAUDE.md` wins, and they are changed together in the same change.

Guidance for AI agents working in this repository: the `patty` plugin marketplace for PATTY
(`RafaelFCarneiro/patty`). What it holds and how to install: `README.md`.

## Rules

- `main` is protected: never commit or push to it. Branch off the latest `main` (`type/short-description`), commit
  with Conventional Commits (`type(scope): description`), push the branch; the maintainer opens the PR. PRs are
  squash-merged, and the squash title decides the release note.
- Every plugin under `plugins/<name>/` has both manifests (`.claude-plugin/plugin.json` and the Agent Plugins 1.0
  `plugin.json`) and both MCP files (`.mcp.json` and `mcp.json` with `"type"`), kept in agreement, and an entry in
  both catalogs (`.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`).
- Skills are pointers to PATTY tools, plus the one shared "If PATTY's tools aren't available" section: a few lines
  that name the tool to call, never guide content. The guide lives in PATTY and arrives through the tool. The shared
  section is one constant in `scripts/check-skill-pointers.mjs`, byte for byte at the end of every `SKILL.md`.
- A plugin's `version` (both manifests) moves on every change to that plugin.
- Docs are brief.
- This file mirrors `CLAUDE.md`; change both together.

## Gate (before every push)

The CI checks, run locally:

```bash
claude plugin validate --strict . && for p in plugins/*/; do claude plugin validate --strict "$p"; done
node scripts/check-agreement.mjs && node scripts/check-skill-pointers.mjs
```
