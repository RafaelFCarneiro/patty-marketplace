# patty-marketplace

The plugin marketplace for [PATTY](https://github.com/RafaelFCarneiro/patty), the AI-first personal finance MCP. The
marketplace is named `patty`. Its one plugin, `patty` (install id `patty@patty`), brings PATTY's MCP server
(`npx -y @rfc0/patty@latest`) and two pointer skills, `patty-dashboard` and `patty-tour`, to Claude Code, Claude
Desktop (Code and Cowork), GitHub Copilot (CLI and VS Code) and Codex. Sign-in, the key and the database are PATTY's
own, so switching from a config-file setup keeps your data.

## Install

Each client adds the marketplace, then installs `patty`.

### Claude Code

```bash
claude plugin marketplace add RafaelFCarneiro/patty-marketplace
claude plugin install patty@patty
```

Inside a session, the same two steps are `/plugin marketplace add RafaelFCarneiro/patty-marketplace` and
`/plugin install patty@patty`.

### Claude Desktop

#### Cowork

1. Open **Customize → Plugins → Add marketplace**.
2. Enter `RafaelFCarneiro/patty-marketplace`.
3. Select **Install** on `patty`.

#### Code

Plugins installed from **Customize** (the Cowork steps above) also reach Code. Or, in a Code session:

```text
/plugin marketplace add RafaelFCarneiro/patty-marketplace
/plugin install patty@patty
```

> [!NOTE]
> **Chat** doesn't run a plugin's local MCP server. Connect it with `setup` instead: see
> [Clients that use `setup` instead](#clients-that-use-setup-instead).

### Copilot CLI

```bash
copilot plugin marketplace add RafaelFCarneiro/patty-marketplace
copilot plugin install patty@patty
```

### VS Code

1. Add to your settings:

   ```json
   "chat.plugins.enabled": true,
   "chat.plugins.marketplaces": ["RafaelFCarneiro/patty-marketplace"]
   ```

2. Open **Agent Customizations → Browse**, pick `patty` and select **Install**.

### Codex

1. Add the marketplace:

   ```bash
   codex plugin marketplace add RafaelFCarneiro/patty-marketplace
   ```

2. In `codex`, type `/plugins`, open the **PATTY** tab, pick `patty` and install it.

### After installing

Start a new session. The first PATTY tool call asks you to sign in (PATTY's
[`docs/mcp-clients.md`](https://github.com/RafaelFCarneiro/patty/blob/main/docs/mcp-clients.md)).

> [!NOTE]
> **Already set PATTY up with `setup`?** Remove that setup first, or the client runs two PATTY servers and lists
> every tool twice. This removes only PATTY's own config entry and skills:
>
> ```bash
> npx @rfc0/patty@latest setup <client> --remove-config
> ```

## If PATTY doesn't respond

When PATTY's tools are missing, its server did not start, and the plugin's skills tell the agent so. The usual cause
is Node.js missing or older than 26 (PATTY runs with `npx -y @rfc0/patty@latest`): check with `node -v`, install
Node.js 26 LTS from [nodejs.org](https://nodejs.org), then fully quit and reopen the app. If Node 26+ is there, the
server's own error is in the app's MCP or plugin settings or logs.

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
