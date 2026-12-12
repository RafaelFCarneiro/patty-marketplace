// Fails when a skill is not a pointer: it must name the tool to call and carry no guide content.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PLUGINS_DIR = 'plugins';
const SKILLS_DIR = 'skills';
const SKILL_FILE = 'SKILL.md';
const SKILL_POINTER_MARKER = '<!-- patty:skill-pointer -->';
const TOOL_NAME = /`[a-z]+(?:_[a-z]+)+`/;
const MAX_POINTER_LINES = 20;
const NO_GUIDE = 'a pointer carries no guide content, the tool does';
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
  const lines = body.split('\n').filter((line) => line.trim() !== '');
  if (!body.includes(SKILL_POINTER_MARKER)) fail(`${path}: not marked as a pointer (${SKILL_POINTER_MARKER})`);
  if (!TOOL_NAME.test(body)) fail(`${path}: names no tool to call`);
  if (lines.length > MAX_POINTER_LINES) fail(`${path}: ${lines.length} lines; at most ${MAX_POINTER_LINES} allowed; ${NO_GUIDE}`);
  if (body.includes('```')) fail(`${path}: carries a code block; ${NO_GUIDE}`);
  if (lines.filter((line) => line.startsWith('#')).length > 1) fail(`${path}: more than one heading; ${NO_GUIDE}`);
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
console.log('✓ every SKILL.md is a pointer');
