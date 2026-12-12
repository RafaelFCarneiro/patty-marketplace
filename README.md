# patty-marketplace

The plugin marketplace for [PATTY](https://github.com/RafaelFCarneiro/patty), the AI-first personal finance MCP. The
marketplace is named `patty`. Its one plugin, `patty` (install id `patty@patty`), brings PATTY's MCP server
(`npx -y @rfc0/patty@latest`) and two pointer skills, `patty-dashboard` and `patty-tour`, to Claude Code, Claude
Desktop (Code and Cowork), GitHub Copilot (CLI and VS Code) and Codex. Sign-in, the key and the database are PATTY's
own, so switching from a config-file setup keeps your data.

## Install

| Client | Add the marketplace, then install `patty` |
|---|---|
| Claude Code | `claude plugin marketplace add RafaelFCarneiro/patty-marketplace`, then `claude plugin install patty@patty` (or `/plugin marketplace add …` and `/plugin install patty@patty` in a session) |
| Claude Desktop, Code and Cowork | **Customize → Plugins → Add marketplace**: `RafaelFCarneiro/patty-marketplace`, then **Install** on `patty` |
| Copilot CLI | `copilot plugin marketplace add RafaelFCarneiro/patty-marketplace`, then `copilot plugin install patty@patty` |
| VS Code | Settings: `"chat.plugins.enabled": true` and `"chat.plugins.marketplaces": ["RafaelFCarneiro/patty-marketplace"]`; then **Agent Customizations → Browse → patty → Install** |
| Codex | `codex plugin marketplace add RafaelFCarneiro/patty-marketplace`, then `/plugins` in `codex` → **PATTY** → `patty` → install |

Start a new session after installing. The first PATTY tool call asks you to sign in (PATTY's
[`docs/mcp-clients.md`](https://github.com/RafaelFCarneiro/patty/blob/main/docs/mcp-clients.md)).

**Already set PATTY up with `setup`?** Run `npx @rfc0/patty@latest setup <client> --remove-config` first, or the
client runs two PATTY servers and lists every tool twice. It removes only PATTY's own entry and skills.

## Clients that use `setup` instead

Claude Desktop's chat doesn't run a plugin's local MCP server, OpenCode has no plugin format, and Antigravity's
marketplace takes only its official catalog. For them, and wherever plugins are turned off:

```bash
npx @rfc0/patty@latest setup claude-desktop   # or opencode, antigravity; any client with --config
```

## Add a plugin

1. Add `plugins/<name>/` with both manifests (`.claude-plugin/plugin.json` and the Agent Plugins `plugin.json`), both
   MCP files (`.mcp.json` and `mcp.json`, same servers) and `skills/<skill>/SKILL.md` pointers, if any.
2. List it in `.claude-plugin/marketplace.json` and `.agents/plugins/marketplace.json`.
3. Run the checks in `.github/workflows/ci.yml`; CI runs them on every pull request.

A plugin can also live in its own repository: give both catalog entries a remote source (Claude: `github`; Codex:
`url` or `git-subdir`) instead of a folder.
