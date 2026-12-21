#!/usr/bin/env node
// Keeps skills/ in step with the imejis agent skills.
//
// The skills are written once, in the imejis monorepo, and served at
// https://api.imejis.io/.well-known/agent-skills/. This repository ships a copy
// so the Claude Code plugin and `npx skills add` can install them. Never edit
// skills/ by hand: change the skill upstream, then run this script.
//
//   node scripts/sync-skills.mjs                     copy from the live index
//   node scripts/sync-skills.mjs --check             exit 1 if skills/ differs
//   node scripts/sync-skills.mjs --from <dir>        copy from a local
//                                                    agent-skills/skills folder
//   node scripts/sync-skills.mjs --prune             also delete skills the
//                                                    source no longer has
//
// Without --prune a skill missing from the source stops the sync instead of
// being deleted, so a stale or partial index can never drop skills silently.
//
// Requires Node 18 or later. No dependencies.

import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const INDEX_URL = 'https://api.imejis.io/.well-known/agent-skills/index.json';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_DIR = join(ROOT, 'skills');
const PREFIX = 'imejis-';

const args = process.argv.slice(2);
const check = args.includes('--check');
const prune = args.includes('--prune');
const fromIndex = args.indexOf('--from');
const fromDir = fromIndex === -1 ? null : args[fromIndex + 1];
if (fromIndex !== -1 && !fromDir) fail('--from needs a folder');

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

function fail(message) {
  console.error(`sync-skills: ${message}`);
  process.exit(1);
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { accept: 'text/markdown, application/json' } });
  if (!res.ok) fail(`${url} answered ${res.status}`);
  return res.text();
}

async function fromLive() {
  const index = JSON.parse(await fetchText(INDEX_URL));
  const skills = new Map();
  for (const entry of index.skills ?? []) {
    if (entry.type !== 'skill-md' || !entry.name?.startsWith(PREFIX)) continue;
    const text = await fetchText(entry.url);
    const want = String(entry.digest ?? '').replace(/^sha256:/, '');
    if (want && sha256(text) !== want) fail(`${entry.name}: digest does not match the index`);
    skills.set(entry.name, text);
  }
  return skills;
}

async function fromLocal(dir) {
  const skills = new Map();
  for (const name of await readdir(dir)) {
    if (!name.startsWith(PREFIX)) continue;
    skills.set(name, await readFile(join(dir, name, 'SKILL.md'), 'utf8'));
  }
  return skills;
}

async function current() {
  const skills = new Map();
  let names = [];
  try {
    names = await readdir(SKILLS_DIR);
  } catch {
    return skills;
  }
  for (const name of names) {
    if (!name.startsWith(PREFIX)) continue;
    try {
      skills.set(name, await readFile(join(SKILLS_DIR, name, 'SKILL.md'), 'utf8'));
    } catch {
      skills.set(name, null);
    }
  }
  return skills;
}

function checkFrontmatter(name, text) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) fail(`${name}: no frontmatter`);
  const declared = /^name:\s*(.+)$/m.exec(match[1])?.[1]?.trim();
  if (declared !== name) fail(`${name}: frontmatter names "${declared}"`);
  if (!/^description:\s*\S/m.test(match[1])) fail(`${name}: no description`);
}

const wanted = fromDir ? await fromLocal(resolve(fromDir)) : await fromLive();
if (wanted.size === 0) fail('found no skills to sync');
if (!wanted.has('imejis-api')) fail('the entry skill imejis-api is missing');
for (const [name, text] of wanted) checkFrontmatter(name, text);

const have = await current();
const added = [...wanted.keys()].filter((n) => !have.has(n));
const changed = [...wanted.keys()].filter((n) => have.has(n) && have.get(n) !== wanted.get(n));
const removed = [...have.keys()].filter((n) => !wanted.has(n));
const drift = added.length + changed.length + removed.length;

const report = (label, list) => list.length && console.log(`${label}: ${list.join(', ')}`);
report('added', added);
report('changed', changed);
report('removed', removed);

if (check) {
  if (drift) fail(`skills/ is out of date (${drift} skill(s)). Run node scripts/sync-skills.mjs`);
  console.log(`skills/ is up to date (${wanted.size} skills)`);
  process.exit(0);
}

if (removed.length && !prune) {
  fail(`the source no longer has ${removed.join(', ')}. Re-run with --prune to delete them`);
}
for (const name of removed) await rm(join(SKILLS_DIR, name), { recursive: true, force: true });
for (const name of [...added, ...changed]) {
  await mkdir(join(SKILLS_DIR, name), { recursive: true });
  await writeFile(join(SKILLS_DIR, name, 'SKILL.md'), wanted.get(name));
}
console.log(drift ? `synced ${wanted.size} skills` : `skills/ was already up to date (${wanted.size} skills)`);
