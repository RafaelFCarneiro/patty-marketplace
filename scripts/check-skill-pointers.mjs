// Fails when a skill is not a pointer: it must name the tool to call and carry no guide content. The one exception is
// SERVER_DOWN_SECTION, which every SKILL.md ends with byte for byte: it covers the case where no PATTY tool exists.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PLUGINS_DIR = 'plugins';
const SKILLS_DIR = 'skills';
const SKILL_FILE = 'SKILL.md';
const SKILL_POINTER_MARKER = '<!-- patty:skill-pointer -->';
const TOOL_NAME = /`[a-z]+(?:_[a-z]+)+`/;
const MAX_POINTER_LINES = 20;
const SERVER_DOWN_SECTION = [
  "## If PATTY's tools aren't available",
  '',
  'The PATTY server did not start. The usual cause is Node.js missing or older than 26: PATTY runs with',
  '`npx -y @rfc0/patty@latest`.',
  '',
  "- If you can run shell commands, run `node -v` (and `npx -v`) to confirm. Don't install anything yourself.",
  '- Ask the person to install Node.js 26 LTS from https://nodejs.org with the regular installer, then fully quit and',
  '  reopen this app, and ask again.',
  "- If Node 26+ is already there, the server's own error is in this app's MCP or plugin settings or logs; ask the",
  '  person to open them and share what it says.',
  '',
].join('\n');
const nonBlankLines = (text) => text.split('\n').filter((line) => line.trim() !== '');
const MAX_SKILL_LINES = MAX_POINTER_LINES + nonBlankLines(SERVER_DOWN_SECTION).length;
const NO_GUIDE = 'a pointer carries no guide content, the tool does';
const SCRIPT = 'scripts/check-skill-pointers.mjs';
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;

const errors = [];
const fail = (message) => errors.push(message);
const subdirs = (path) =>
  existsSync(path) ? readdirSync(path, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];

function checkSkill(dir, skill) {
  const path = join(dir, SKILLS_DIR, skill, SKILL_FILE);
  if (!existsSync(path)) return fail(`${path}: missing`);
  const text = readFileSync(path, 'utf8');
  const frontmatter = text.match(FRONTMATTER);
  if (!frontmatter) return fail(`${path}: no frontmatter`);
  if (!new RegExp(`^name: ${skill}$`, 'm').test(frontmatter[1])) fail(`${path}: name must be "${skill}", the folder's name`);
  const body = text.slice(frontmatter[0].length);
  const lines = nonBlankLines(body);
  if (lines.length > MAX_SKILL_LINES) fail(`${path}: ${lines.length} lines; at most ${MAX_SKILL_LINES} allowed; ${NO_GUIDE}`);
  if (!body.endsWith(`\n\n${SERVER_DOWN_SECTION}`)) fail(`${path}: must end with the shared section, byte for byte, as in ${SCRIPT}`);
  const pointer = body.endsWith(SERVER_DOWN_SECTION) ? body.slice(0, -SERVER_DOWN_SECTION.length) : body;
  if (!pointer.includes(SKILL_POINTER_MARKER)) fail(`${path}: not marked as a pointer (${SKILL_POINTER_MARKER})`);
  if (!TOOL_NAME.test(pointer)) fail(`${path}: names no tool to call`);
  if (pointer.includes('```')) fail(`${path}: carries a code block; ${NO_GUIDE}`);
  if (nonBlankLines(pointer).filter((line) => line.startsWith('#')).length > 1) fail(`${path}: more than one heading; ${NO_GUIDE}`);
}

function checkSkills(dir) {
  const skillsDir = join(dir, SKILLS_DIR);
  subdirs(skillsDir).forEach((skill) => checkSkill(dir, skill));
}

const pluginDirs = subdirs(PLUGINS_DIR).map((d) => join(PLUGINS_DIR, d));
pluginDirs.forEach(checkSkills);

if (errors.length > 0) {
  errors.forEach((e) => console.error(`✗ ${e}`));
  process.exit(1);
}
console.log('✓ every SKILL.md is a pointer, plus the shared section');
