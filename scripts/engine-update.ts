import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { ENGINE_PATHS, ENGINE_VERSION_FILE } from './engine-files.ts';
import { mergeJson } from './json-merge.ts';

const SOURCE = 'https://github.com/alec-c4/spaceship.git';
const USAGE =
  'pnpm engine:update [<version>] [--base <version>] [--from <repository>]; ' +
  `<version> defaults to master, <repository> to ${SOURCE}`;
const SITE_PACKAGE_FIELDS = ['name', 'version', 'private'];

function withoutSiteFields(manifest: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(manifest).filter(([key]) => !SITE_PACKAGE_FIELDS.includes(key))
  );
}

// Fetched versions live here only while the update runs, so the site keeps no engine refs.
const SCRATCH = 'refs/engine-update';

function git(...args: string[]) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
}

function fail(code: string, message: string, status: number): never {
  console.error(`${code}: ${message}`);
  process.exit(status);
}

function localCommit(ref: string) {
  const result = spawnSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], {
    encoding: 'utf8',
  });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

process.on('exit', () => {
  const scratch = git('for-each-ref', '--format=%(refname)', SCRATCH).trim();
  for (const ref of scratch.split('\n').filter(Boolean)) git('update-ref', '-d', ref);
});

let fetches = 0;

/** A version of the engine: a tag, branch or full commit of the source, or a ref the site has. */
function resolve(source: string, version: string) {
  const known = /^[0-9a-f]{40}$/.test(version) ? localCommit(version) : undefined;
  if (known) return { commit: known, tag: false };
  const wanted = /^[0-9a-f]{40}$/.test(version)
    ? [version]
    : [`refs/tags/${version}`, `refs/heads/${version}`];
  for (const ref of wanted) {
    const into = `${SCRATCH}/${fetches++}`;
    const fetched = spawnSync(
      'git',
      ['fetch', '-q', '--no-tags', '--no-write-fetch-head', source, `+${ref}:${into}`],
      { encoding: 'utf8' }
    );
    if (fetched.status === 0) {
      return {
        commit: git('rev-parse', `${into}^{commit}`).trim(),
        tag: ref.startsWith('refs/tags/'),
      };
    }
  }
  if (spawnSync('git', ['ls-remote', '-q', source, 'HEAD']).status !== 0) {
    fail('SOURCE_UNREACHABLE', `could not read the engine repository ${source}.`, 2);
  }
  // A site that still fetches the engine through a remote of its own may name its refs and
  // tags, never its own branches.
  const remote = localCommit(`refs/remotes/${version}`);
  if (remote) return { commit: remote, tag: false };
  const tagged = localCommit(`refs/tags/${version}`);
  if (tagged) return { commit: tagged, tag: true };
  fail('UNKNOWN_REF', `${source} has no version "${version}".`, 2);
}

function parseArgs(args: string[]) {
  let target: string | undefined;
  let base: string | undefined;
  let from: string | undefined;
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    const value = args[index + 1];
    const hasValue = value !== undefined && !value.startsWith('-');
    if (arg === '--base' && hasValue && !base) base = args[++index];
    else if (arg === '--from' && hasValue && !from) from = args[++index];
    else if (!arg.startsWith('-') && !target) target = arg;
    else fail('USAGE', USAGE, 2);
  }
  return { target: target ?? 'master', base, from: from ?? SOURCE };
}

/** The engine commit the site runs: recorded, given, or shared with the engine in git history. */
function findBase(source: string, target: string, given: string | undefined) {
  if (given) return resolve(source, given).commit;
  if (existsSync(ENGINE_VERSION_FILE)) {
    return resolve(source, JSON.parse(readFileSync(ENGINE_VERSION_FILE, 'utf8')).ref).commit;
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

const resolved = resolve(args.from, args.target);
const target = resolved.commit;
const base = findBase(args.from, target, args.base);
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
) as Record<string, unknown>;
// The name, version and private flag describe the project itself: a site keeps its own, and its engine
// version lives in site/engine.json.
for (const key of SITE_PACKAGE_FIELDS) {
  if (key in ourPackage) mergedPackage[key] = ourPackage[key];
  else delete mergedPackage[key];
}
conflicts.push(
  ...packageConflicts
    .filter((key) => !SITE_PACKAGE_FIELDS.includes(key))
    .map((key) => `package.json ${key}`)
);
// The fields keep the site's order; fields new to the site follow in the engine's order.
const orderedPackage = Object.fromEntries(
  [...Object.keys(ourPackage), ...Object.keys(mergedPackage)]
    .filter((key, index, keys) => key in mergedPackage && keys.indexOf(key) === index)
    .map((key) => [key, mergedPackage[key]])
);
writeFileSync('package.json', `${JSON.stringify(orderedPackage, null, 2)}\n`);
let refreshLockfile = false;
if (isDeepStrictEqual(withoutSiteFields(mergedPackage), withoutSiteFields(theirPackage))) {
  writeFileSync('pnpm-lock.yaml', git('show', `${target}:pnpm-lock.yaml`));
} else {
  refreshLockfile = true;
}

// The applied changes, conflicts included, now belong to the target version.
// A release tag stays readable and lets a template ship its own version; anything else is
// recorded as the commit it points to.
const ref = resolved.tag ? args.target : target;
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
