// Fails when the two catalogs, a plugin's two manifests or its two MCP files disagree.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { join } from 'node:path';

const PLUGINS_DIR = 'plugins';
const CLAUDE_CATALOG = '.claude-plugin/marketplace.json';
const CODEX_CATALOG = '.agents/plugins/marketplace.json';
const CLAUDE_MANIFEST = '.claude-plugin/plugin.json';
const AGENT_MANIFEST = 'plugin.json';
const CLAUDE_MCP = '.mcp.json';
const AGENT_MCP = 'mcp.json';
const AGENT_PLUGIN_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
const AGENT_MCP_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json';
const STDIO = 'stdio';
const SHARED_MANIFEST_FIELDS = ['name', 'version', 'description'];
const SERVER_FIELDS = ['command', 'args', 'env', 'cwd'];

const errors = [];
const fail = (message) => errors.push(message);
const readJson = (path) => {
  if (!existsSync(path)) {
    fail(`${path}: missing`);
    return undefined;
  }
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    fail(`${path}: not valid JSON (${error.message})`);
    return undefined;
  }
};
const pick = (object, fields) => Object.fromEntries(fields.filter((f) => object?.[f] !== undefined).map((f) => [f, object[f]]));

const pluginDirs = readdirSync(PLUGINS_DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

const localPath = (source) => (typeof source === 'string' ? source : source?.path);
const folderOf = (dir) => `./${PLUGINS_DIR}/${dir}`;

function checkCatalogs() {
  const claude = readJson(CLAUDE_CATALOG);
  const codex = readJson(CODEX_CATALOG);
  if (!claude || !codex) return;
  if (claude.name !== codex.name) fail(`catalog names differ: ${CLAUDE_CATALOG} "${claude.name}", ${CODEX_CATALOG} "${codex.name}"`);
  const claudeNames = claude.plugins.map((p) => p.name).sort();
  const codexNames = codex.plugins.map((p) => p.name).sort();
  if (!isDeepStrictEqual(claudeNames, codexNames)) fail(`catalogs list different plugins: ${claudeNames} vs ${codexNames}`);
  [
    [CLAUDE_CATALOG, claude],
    [CODEX_CATALOG, codex],
  ].forEach(([path, catalog]) => {
    pluginDirs
      .filter((dir) => !catalog.plugins.some((p) => p.name === dir && localPath(p.source) === folderOf(dir)))
      .forEach((dir) => fail(`${path}: ${folderOf(dir)} is not listed as plugin "${dir}"`));
    catalog.plugins
      .filter((p) => localPath(p.source)?.startsWith('./'))
      .filter((p) => !pluginDirs.some((dir) => localPath(p.source) === folderOf(dir)))
      .forEach((p) => fail(`${path}: plugin "${p.name}" points at a missing folder ${localPath(p.source)}`));
  });
}

function checkManifests(dir) {
  const claude = readJson(join(dir, CLAUDE_MANIFEST));
  const agent = readJson(join(dir, AGENT_MANIFEST));
  if (!claude || !agent) return;
  if (agent.$schema !== AGENT_PLUGIN_SCHEMA) fail(`${join(dir, AGENT_MANIFEST)}: $schema must be ${AGENT_PLUGIN_SCHEMA}`);
  if (claude.name !== dir.split('/').pop()) fail(`${join(dir, CLAUDE_MANIFEST)}: name "${claude.name}" is not the folder's name`);
  SHARED_MANIFEST_FIELDS.filter((f) => claude[f] !== agent[f]).forEach((f) =>
    fail(`${dir}: manifests differ in ${f}: "${claude[f]}" vs "${agent[f]}"`),
  );
}

function checkMcp(dir) {
  const claude = readJson(join(dir, CLAUDE_MCP));
  const agent = readJson(join(dir, AGENT_MCP));
  if (!claude || !agent) return;
  if (agent.$schema !== AGENT_MCP_SCHEMA) fail(`${join(dir, AGENT_MCP)}: $schema must be ${AGENT_MCP_SCHEMA}`);
  const claudeServers = claude.mcpServers ?? {};
  const agentServers = agent.mcpServers ?? {};
  const names = [...new Set([...Object.keys(claudeServers), ...Object.keys(agentServers)])];
  names.forEach((name) => {
    if (agentServers[name] && agentServers[name].type !== STDIO) fail(`${join(dir, AGENT_MCP)}: server "${name}" must declare "type": "${STDIO}"`);
    if (!isDeepStrictEqual(pick(claudeServers[name], SERVER_FIELDS), pick(agentServers[name], SERVER_FIELDS)))
      fail(`${dir}: MCP files describe server "${name}" differently`);
  });
}

checkCatalogs();
pluginDirs.map((d) => join(PLUGINS_DIR, d)).forEach((dir) => {
  checkManifests(dir);
  checkMcp(dir);
});

if (errors.length > 0) {
  errors.forEach((e) => console.error(`✗ ${e}`));
  process.exit(1);
}
console.log(`✓ ${pluginDirs.length} plugin(s): catalogs, manifests and MCP files agree`);
