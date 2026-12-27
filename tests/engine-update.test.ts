import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';

const script = path.resolve(import.meta.dirname, '../scripts/engine-update.ts');

// Isolate the temporary repositories from the user's git configuration and hooks.
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.test',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.test',
};

function git(cwd: string, ...args: string[]) {
  return execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
}

async function write(root: string, files: Record<string, string | null>) {
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, name);
    if (content === null) {
      await rm(file, { force: true });
    } else {
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, content);
    }
  }
}

function read(root: string, name: string) {
  return readFile(path.join(root, name), 'utf8');
}

function commit(root: string, message: string) {
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '--no-verify', '-m', message);
  return git(root, 'rev-parse', 'HEAD');
}

const ENGINE_V1 = {
  'src/engine.ts': 'export const version = 1;\n\nexport const name = "engine";\n',
  'package.json': '{\n  "name": "spaceship",\n  "dependencies": {\n    "astro": "1.0.0"\n  }\n}\n',
  'pnpm-lock.yaml': 'lock: v1\n',
  'site/config.ts': 'export const SITE = { title: "Demo" };\n',
  'site/content/posts/demo.md': 'Demo post v1\n',
};

/** An upstream engine repository and a site that started from its first version and does not track it. */
async function setup(t: TestContext) {
  const root = await mkdtemp(path.join(tmpdir(), 'spaceship-update-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const upstream = path.join(root, 'upstream');
  const site = path.join(root, 'site');
  await mkdir(upstream);
  await mkdir(site);
  git(upstream, 'init', '-q', '-b', 'master');
  await write(upstream, ENGINE_V1);
  const v1 = commit(upstream, 'v1');

  git(site, 'init', '-q', '-b', 'master');
  await write(site, {
    ...ENGINE_V1,
    'site/config.ts': 'export const SITE = { title: "Mine" };\n',
    'site/content/posts/demo.md': null,
    'site/content/posts/mine.md': 'My post\n',
    'site/engine.json': `{ "ref": "${v1}" }\n`,
  });
  commit(site, 'my site');

  return {
    upstream,
    site,
    v1,
    async release(files: Record<string, string | null>, message = 'v2') {
      await write(upstream, files);
      return commit(upstream, message);
    },
    update(...args: string[]) {
      return spawnSync(process.execPath, [script, '--from', upstream, ...args], {
        cwd: site,
        env,
        encoding: 'utf8',
      });
    },
  };
}

test('applies engine changes from upstream and leaves the site content alone', async (t) => {
  const { site, release, update } = await setup(t);
  const v2 = await release({
    'src/engine.ts': 'export const version = 2;\n\nexport const name = "engine";\n',
    'src/added.ts': 'export const added = true;\n',
    'site/content/posts/demo.md': 'Demo post v2\n',
    'site/config.ts': 'export const SITE = { title: "Demo v2" };\n',
  });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.match(await read(site, 'src/engine.ts'), /version = 2/);
  assert.equal(await read(site, 'src/added.ts'), 'export const added = true;\n');
  assert.equal(await read(site, 'site/config.ts'), 'export const SITE = { title: "Mine" };\n');
  await assert.rejects(read(site, 'site/content/posts/demo.md'));
  assert.equal(JSON.parse(await read(site, 'site/engine.json')).ref, v2);
});

test('keeps the site changes to engine files that upstream did not touch', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, {
    'src/engine.ts': 'export const version = 1;\n\nexport const name = "mine";\n',
  });
  commit(site, 'customize the engine');
  await release({
    'src/engine.ts': 'export const version = 2;\n\nexport const name = "engine";\n',
  });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    await read(site, 'src/engine.ts'),
    'export const version = 2;\n\nexport const name = "mine";\n'
  );
});

test('reports conflicting engine changes with their files and a stable code', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, {
    'src/engine.ts': 'export const version = 100;\n\nexport const name = "engine";\n',
  });
  commit(site, 'customize the engine');
  const v2 = await release({
    'src/engine.ts': 'export const version = 2;\n\nexport const name = "engine";\n',
  });

  const result = update();

  assert.equal(result.status, 1);
  assert.match(result.stderr, /^CONFLICTS: /m);
  assert.match(result.stderr, /src\/engine\.ts/);
  assert.match(await read(site, 'src/engine.ts'), /<<<<<<<[\s\S]*version = 100[\s\S]*version = 2/);
  assert.equal(JSON.parse(await read(site, 'site/engine.json')).ref, v2);
});

test('refuses to start while the site has uncommitted changes', async (t) => {
  const { site, v1, release, update } = await setup(t);
  await release({ 'src/engine.ts': 'export const version = 2;\n' });
  await write(site, { 'site/content/posts/draft.md': 'Unsaved work\n' });

  const result = update();

  assert.equal(result.status, 2);
  assert.match(result.stderr, /^DIRTY_WORKTREE: /m);
  assert.match(await read(site, 'src/engine.ts'), /version = 1/);
  assert.equal(JSON.parse(await read(site, 'site/engine.json')).ref, v1);
});

test('asks for the base version when the site has no record and no shared history', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, { 'site/engine.json': null });
  commit(site, 'forget the engine version');
  await release({ 'src/engine.ts': 'export const version = 2;\n' });

  const result = update();

  assert.equal(result.status, 2);
  assert.match(result.stderr, /^ENGINE_BASE_UNKNOWN: .*--base/m);
  assert.match(await read(site, 'src/engine.ts'), /version = 1/);
});

test('updates from the base version given on the command line', async (t) => {
  const { site, v1, release, update } = await setup(t);
  await write(site, { 'site/engine.json': null });
  commit(site, 'forget the engine version');
  const v2 = await release({ 'src/engine.ts': 'export const version = 2;\n' });

  const result = update('--base', v1);

  assert.equal(result.status, 0, result.stderr);
  assert.match(await read(site, 'src/engine.ts'), /version = 2/);
  assert.equal(JSON.parse(await read(site, 'site/engine.json')).ref, v2);
});

test('finds the base version in the history of a site cloned from upstream', async (t) => {
  const { upstream, release } = await setup(t);
  const clone = path.join(path.dirname(upstream), 'clone');
  git(path.dirname(upstream), 'clone', '-q', '-o', 'upstream', upstream, clone);
  await write(clone, { 'site/content/posts/mine.md': 'My post\n' });
  commit(clone, 'my site');
  const v2 = await release({ 'src/engine.ts': 'export const version = 2;\n' });

  const result = spawnSync(process.execPath, [script, '--from', upstream], {
    cwd: clone,
    env,
    encoding: 'utf8',
  });

  assert.equal(result.status, 0, result.stderr);
  assert.match(await read(clone, 'src/engine.ts'), /version = 2/);
  assert.equal(JSON.parse(await read(clone, 'site/engine.json')).ref, v2);
});

test('reports an engine that is already up to date and changes nothing', async (t) => {
  const { site, update } = await setup(t);
  const before = await read(site, 'site/engine.json');

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /up to date/i);
  assert.equal(await read(site, 'site/engine.json'), before);
  assert.equal(git(site, 'status', '--porcelain'), '');
});

test('rejects an unknown version and malformed arguments with stable codes', async (t) => {
  const { update } = await setup(t);
  const unknown = update('upstream/no-such-branch');
  assert.equal(unknown.status, 2);
  assert.match(unknown.stderr, /^UNKNOWN_REF: .*no-such-branch/m);

  for (const args of [['--base'], ['a', 'b'], ['--force'], ['--from'], ['--from', 'x']]) {
    const result = update(...args);
    assert.equal(result.status, 2, args.join(' '));
    assert.match(result.stderr, /^USAGE: /m);
  }
});

const PACKAGE_V2 = '{\n  "name": "spaceship",\n  "dependencies": {\n    "astro": "2.0.0"\n  }\n}\n';

test('takes the upstream lockfile when the site adds no dependencies of its own', async (t) => {
  const { site, release, update } = await setup(t);
  await release({ 'package.json': PACKAGE_V2, 'pnpm-lock.yaml': 'lock: v2\n' });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.equal(await read(site, 'package.json'), PACKAGE_V2);
  assert.equal(await read(site, 'pnpm-lock.yaml'), 'lock: v2\n');
});

test('keeps the dependencies a site added and asks to refresh the lockfile', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, {
    'package.json':
      '{\n  "name": "spaceship",\n  "dependencies": {\n    "astro": "1.0.0",\n    "sharp": "1.0.0"\n  }\n}\n',
    'pnpm-lock.yaml': 'lock: mine\n',
  });
  commit(site, 'add sharp');
  await release({ 'package.json': PACKAGE_V2, 'pnpm-lock.yaml': 'lock: v2\n' });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    await read(site, 'package.json'),
    '{\n  "name": "spaceship",\n  "dependencies": {\n    "astro": "2.0.0",\n    "sharp": "1.0.0"\n  }\n}\n'
  );
  assert.equal(await read(site, 'pnpm-lock.yaml'), 'lock: mine\n');
  assert.match(result.stdout, /pnpm install/);
});

test('names package settings that both the site and upstream changed differently', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, {
    'package.json':
      '{\n  "name": "spaceship",\n  "dependencies": {\n    "astro": "1.5.0"\n  }\n}\n',
  });
  commit(site, 'pin astro');
  await release({ 'package.json': PACKAGE_V2, 'pnpm-lock.yaml': 'lock: v2\n' });

  const result = update();

  assert.equal(result.status, 1);
  assert.match(result.stderr, /^CONFLICTS: .*package\.json dependencies\.astro/m);
  assert.equal(await read(site, 'package.json'), PACKAGE_V2);
});

test('runs only when the site calls it explicitly', async () => {
  const project = path.resolve(import.meta.dirname, '..');
  const { scripts } = JSON.parse(await readFile(path.join(project, 'package.json'), 'utf8'));
  assert.equal(scripts['engine:update'], 'node scripts/engine-update.ts');
  for (const [name, command] of Object.entries<string>(scripts)) {
    if (name === 'engine:update') continue;
    assert.doesNotMatch(command, /engine-update|engine:update/, `${name} runs the update`);
  }
});

test('lists the updated files and the next steps', async (t) => {
  const { release, update, v1 } = await setup(t);
  const v2 = await release({ 'src/added.ts': 'export const added = true;\n' });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, new RegExp(`${v1.slice(0, 12)}.*${v2.slice(0, 12)}`));
  assert.match(result.stdout, /src\/added\.ts/);
  assert.match(result.stdout, /pnpm install[\s\S]*pnpm check[\s\S]*pnpm test/);
});

test('records a release tag when it updates the site to one', async (t) => {
  const { upstream, site, v1, release, update } = await setup(t);
  git(upstream, 'tag', 'v1.0.0', v1);
  await write(site, { 'site/engine.json': '{ "ref": "v1.0.0" }\n' });
  commit(site, 'record the release');
  await release({ 'src/engine.ts': 'export const version = 2;\n' });
  git(upstream, 'tag', 'v2.0.0');

  const result = update('v2.0.0');

  assert.equal(result.status, 0, result.stderr);
  assert.match(await read(site, 'src/engine.ts'), /version = 2/);
  assert.equal(JSON.parse(await read(site, 'site/engine.json')).ref, 'v2.0.0');
});

test('records the release of the engine that the package declares', async () => {
  const project = path.resolve(import.meta.dirname, '..');
  const { version } = JSON.parse(await readFile(path.join(project, 'package.json'), 'utf8'));
  const { ref } = JSON.parse(await readFile(path.join(project, 'site/engine.json'), 'utf8'));
  // A site has no version of its own, and one updated from a branch records a commit:
  // only the engine repository at a release tag must match.
  if (version !== undefined && /^v\d/.test(ref)) assert.equal(ref, `v${version}`);
});

test('skips engine files the site deleted and reports them', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, { 'src/removed.ts': 'export const removed = 1;\n' });
  commit(site, 'add a file that will be removed');
  // The engine ships src/removed.ts, which this site then deletes.
  const shipped = await release(
    { 'src/removed.ts': 'export const removed = 1;\n' },
    'ship removed'
  );
  await write(site, { 'site/engine.json': `{ "ref": "${shipped}" }\n` });
  await write(site, { 'src/removed.ts': null });
  commit(site, 'delete an engine file');
  await release({
    'src/removed.ts': 'export const removed = 2;\n',
    'src/engine.ts': 'export const version = 2;\n',
  });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.match(await read(site, 'src/engine.ts'), /version = 2/);
  await assert.rejects(read(site, 'src/removed.ts'));
  assert.match(result.stdout, /src\/removed\.ts/);
  assert.match(result.stdout, /deleted/i);
});

test('stops with a stable code and changes nothing when git cannot apply the update', async (t) => {
  const { site, v1, release, update } = await setup(t);
  // The site turned an engine file into a folder, so the update cannot be applied to it.
  await write(site, { 'src/engine.ts': null, 'src/engine.ts/index.ts': 'export {};\n' });
  commit(site, 'replace an engine file with a folder');
  await release({
    'src/engine.ts': 'export const version = 2;\n\nexport const name = "engine";\n',
    'package.json':
      '{\n  "name": "spaceship",\n  "dependencies": {\n    "astro": "2.0.0"\n  }\n}\n',
  });

  const result = update();

  assert.equal(result.status, 1);
  assert.match(result.stderr, /^APPLY_FAILED: /m);
  assert.match(result.stderr, /src\/engine\.ts/);
  assert.equal(git(site, 'status', '--porcelain'), '');
  assert.equal(JSON.parse(await read(site, 'site/engine.json')).ref, v1);
});

test('brings the repository automation of the engine along with its code', async (t) => {
  const { site, release, update } = await setup(t);
  await release({
    '.github/dependabot.yml': 'version: 2\n',
    '.github/workflows/dependabot-automerge.yml': 'name: Dependabot auto-merge\n',
    '.github/workflows/deploy.yml': 'name: Upstream deploy\n',
  });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.equal(await read(site, '.github/dependabot.yml'), 'version: 2\n');
  assert.equal(
    await read(site, '.github/workflows/dependabot-automerge.yml'),
    'name: Dependabot auto-merge\n'
  );
  await assert.rejects(read(site, '.github/workflows/deploy.yml'));
});

function refs(root: string) {
  return git(root, 'for-each-ref', '--format=%(refname) %(objectname)');
}

test('leaves no remote, tag, branch or fetch record of the engine in the site', async (t) => {
  const { upstream, site, release, update } = await setup(t);
  await release({ 'src/engine.ts': 'export const version = 2;\n' });
  git(upstream, 'tag', 'v2.0.0');
  const before = refs(site);

  const result = update('v2.0.0');

  assert.equal(result.status, 0, result.stderr);
  assert.match(await read(site, 'src/engine.ts'), /version = 2/);
  assert.equal(refs(site), before);
  assert.equal(git(site, 'remote'), '');
  await assert.rejects(read(site, '.git/FETCH_HEAD'));
});

test('cleans up after itself when the update stops on a conflict', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, { 'src/engine.ts': 'export const version = 100;\n' });
  commit(site, 'customize the engine');
  await release({ 'src/engine.ts': 'export const version = 2;\n' });
  const before = refs(site);

  const result = update();

  assert.equal(result.status, 1);
  assert.equal(refs(site), before);
});

test('reports a source repository it cannot read with a stable code and changes nothing', async (t) => {
  const { site, v1 } = await setup(t);

  const result = spawnSync(process.execPath, [script, '--from', path.join(site, 'nowhere')], {
    cwd: site,
    env,
    encoding: 'utf8',
  });

  assert.equal(result.status, 2);
  assert.match(result.stderr, /^SOURCE_UNREACHABLE: .*nowhere/m);
  assert.equal(git(site, 'status', '--porcelain'), '');
  assert.equal(JSON.parse(await read(site, 'site/engine.json')).ref, v1);
});

test('still takes a version the site already fetched from a remote of its own', async (t) => {
  const { upstream, site, release, update } = await setup(t);
  const v2 = await release({ 'src/engine.ts': 'export const version = 2;\n' });
  git(site, 'remote', 'add', 'upstream', upstream);
  git(site, 'fetch', '-q', 'upstream');

  const result = update('upstream/master');

  assert.equal(result.status, 0, result.stderr);
  assert.match(await read(site, 'src/engine.ts'), /version = 2/);
  assert.equal(JSON.parse(await read(site, 'site/engine.json')).ref, v2);
});

test('never takes a branch of the site itself for the engine', async (t) => {
  const { upstream, site, v1 } = await setup(t);
  git(site, 'fetch', '-q', upstream, `${v1}:refs/heads/engine-base`);
  git(site, 'branch', '-q', '-D', 'engine-base');

  const result = spawnSync(process.execPath, [script, '--from', path.join(site, 'nowhere')], {
    cwd: site,
    env,
    encoding: 'utf8',
  });

  assert.equal(result.status, 2);
  assert.match(result.stderr, /^SOURCE_UNREACHABLE: /m);
  assert.equal(git(site, 'status', '--porcelain'), '');
});

test('keeps the name of the site and gives it no engine version', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, {
    'package.json':
      '{\n  "name": "my-site",\n  "private": true,\n  "dependencies": {\n    "astro": "1.0.0"\n  }\n}\n',
  });
  commit(site, 'name the site');
  await release({
    'package.json':
      '{\n  "name": "spaceship",\n  "version": "2.0.0",\n  "dependencies": {\n    "astro": "2.0.0"\n  }\n}\n',
    'pnpm-lock.yaml': 'lock: v2\n',
  });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(await read(site, 'package.json')), {
    name: 'my-site',
    private: true,
    dependencies: { astro: '2.0.0' },
  });
  assert.equal(await read(site, 'pnpm-lock.yaml'), 'lock: v2\n');
});

test('leaves the engine release notes in the engine repository', async (t) => {
  const { site, release, update } = await setup(t);
  await release({
    'CHANGELOG.md': '# Changelog\n\n## [2.0.0]\n',
    'src/engine.ts': 'export const version = 2;\n',
  });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.match(await read(site, 'src/engine.ts'), /version = 2/);
  await assert.rejects(read(site, 'CHANGELOG.md'));
});

test('keeps the fields of the site package in their order', async (t) => {
  const { site, release, update } = await setup(t);
  await write(site, {
    'package.json':
      '{\n  "name": "my-site",\n  "private": true,\n  "type": "module",\n  "dependencies": {\n    "astro": "1.0.0"\n  }\n}\n',
  });
  commit(site, 'name the site');
  await release({
    'package.json':
      '{\n  "name": "spaceship",\n  "type": "module",\n  "version": "2.0.0",\n  "dependencies": {\n    "astro": "2.0.0"\n  },\n  "engines": {\n    "node": ">=22"\n  }\n}\n',
  });

  const result = update();

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(Object.keys(JSON.parse(await read(site, 'package.json'))), [
    'name',
    'private',
    'type',
    'dependencies',
    'engines',
  ]);
});
