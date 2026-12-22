import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { ENGINE_PATHS, ENGINE_VERSION_FILE } from './engine-files.ts';
import { mergeJson } from './json-merge.ts';

const USAGE = 'pnpm engine:update [<ref>] [--base <ref>]; <ref> defaults to upstream/master';

function git(...args: string[]) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
}

function fail(code: string, message: string, status: number): never {
  console.error(`${code}: ${message}`);
  process.exit(status);
}

function commitOf(ref: string) {
  const result = spawnSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], {
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    fail('UNKNOWN_REF', `no commit "${ref}"; run git fetch upstream first.`, 2);
  }
  return result.stdout.trim();
}

function parseArgs(args: string[]) {
  let target: string | undefined;
  let base: string | undefined;
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === '--base' && args[index + 1] && !base) base = args[++index];
    else if (!arg.startsWith('-') && !target) target = arg;
    else fail('USAGE', USAGE, 2);
  }
  return { target: target ?? 'upstream/master', base };
}

/** The engine commit the site runs: recorded, given, or shared with upstream in git history. */
function findBase(target: string, given: string | undefined) {
  if (given) return commitOf(given);
  if (existsSync(ENGINE_VERSION_FILE)) {
    return commitOf(JSON.parse(readFileSync(ENGINE_VERSION_FILE, 'utf8')).ref);
  }
  const shared = spawnSync('git', ['merge-base', 'HEAD', target], { encoding: 'utf8' });
  if (shared.status === 0) return shared.stdout.trim();
  fail(
    'ENGINE_BASE_UNKNOWN',
    `${ENGINE_VERSION_FILE} is missing and the site shares no history with ${target}. ` +
      'Pass the engine commit your site started from with --base <ref>.',
    2
  );
}

const args = parseArgs(process.argv.slice(2));

if (git('status', '--porcelain').trim()) {
  fail(
    'DIRTY_WORKTREE',
    'commit or stash your changes first, so the update can be reviewed alone.',
    2
  );
}

const target = commitOf(args.target);
const base = findBase(target, args.base);
if (base === target) {
  console.log(`The engine is up to date at ${target.slice(0, 12)}.`);
  process.exit(0);
}
// package.json is merged by key below: a line-based merge conflicts whenever a site adds a
// dependency next to one that upstream changes.
const scope = ['--', ...ENGINE_PATHS, ':!package.json'];

// An engine file the site deleted stays deleted: its upstream changes are skipped and reported.
const deleted: string[] = [];
const alreadyGone: string[] = [];
const changes = git('diff', '--name-status', '--no-renames', '-z', base, target, ...scope).split(
  '\0'
);
for (let index = 0; index + 1 < changes.length; index += 2) {
  const [status, file] = [changes[index], changes[index + 1]];
  if (status !== 'A' && !existsSync(file)) (status === 'D' ? alreadyGone : deleted).push(file);
}

const patch = git(
  'diff',
  '--binary',
  base,
  target,
  ...scope,
  ...[...deleted, ...alreadyGone].map((file) => `:!${file}`)
);
const applied = patch
  ? spawnSync('git', ['apply', '--3way', '--whitespace=nowarn'], {
      input: patch,
      encoding: 'utf8',
    })
  : { status: 0, stderr: '' };
const conflicted = git('diff', '--name-only', '--diff-filter=U').trim().split('\n').filter(Boolean);
// git apply changes nothing unless every file applies, with or without conflicts.
if (applied.status !== 0 && conflicted.length === 0) {
  fail('APPLY_FAILED', `git could not apply the engine changes:\n${applied.stderr}`, 1);
}

const conflicts: string[] = [];
const ourPackage = JSON.parse(readFileSync('package.json', 'utf8'));
const theirPackage = JSON.parse(git('show', `${target}:package.json`));
const packageConflicts: string[] = [];
const mergedPackage = mergeJson(
  JSON.parse(git('show', `${base}:package.json`)),
  ourPackage,
  theirPackage,
  packageConflicts
);
conflicts.push(...packageConflicts.map((key) => `package.json ${key}`));
writeFileSync('package.json', `${JSON.stringify(mergedPackage, null, 2)}\n`);
let refreshLockfile = false;
if (isDeepStrictEqual(mergedPackage, theirPackage)) {
  writeFileSync('pnpm-lock.yaml', git('show', `${target}:pnpm-lock.yaml`));
} else {
  refreshLockfile = true;
}

// The applied changes, conflicts included, now belong to the target version.
// A release tag stays readable and lets a template ship its own version; anything else is
// recorded as the commit it points to.
const isTag =
  spawnSync('git', ['rev-parse', '--verify', '--quiet', `refs/tags/${args.target}`]).status === 0;
const ref = isTag ? args.target : target;
writeFileSync(ENGINE_VERSION_FILE, `${JSON.stringify({ ref }, null, 2)}\n`);

const changed = git('status', '--porcelain', '--untracked-files=all').trim();
console.log(`Updated the engine from ${base.slice(0, 12)} to ${target.slice(0, 12)}:\n${changed}`);
console.log(
  'Review the changes with git diff, then run pnpm install, pnpm check and pnpm test before committing.'
);
if (refreshLockfile) {
  console.log(
    'Your package.json keeps dependencies of its own: run pnpm install to refresh pnpm-lock.yaml.'
  );
}
for (const file of deleted) {
  console.log(`skipped  ${file} (deleted in your site; upstream changed it)`);
}
conflicts.push(...conflicted);
if (conflicts.length > 0) {
  fail(
    'CONFLICTS',
    `your changes and the engine update overlap in ${conflicts.join(', ')}.\n` +
      'Resolve the marked sections in these files and check the listed package.json values, then run pnpm check and pnpm test.',
    1
  );
}
