import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const project = path.resolve(import.meta.dirname, '..');
const cli = path.join(project, 'scripts/theme.ts');

async function emptyProject(t: TestContext) {
  const root = await mkdtemp(path.join(tmpdir(), 'spaceship-theme-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

async function snapshot(root: string) {
  const files: Record<string, string> = {};
  for (const name of await readdir(root, { recursive: true })) {
    const file = path.join(root, name);
    try {
      files[name] = (await readFile(file)).toString('base64');
    } catch {
      files[name] = 'directory';
    }
  }
  return files;
}

async function run(cwd: string, ...args: string[]) {
  try {
    const { stdout, stderr } = await exec(process.execPath, [cli, ...args], { cwd });
    return { code: 0, stdout, stderr };
  } catch (error) {
    const { code, stdout, stderr } = error as { code: number; stdout: string; stderr: string };
    return { code, stdout, stderr };
  }
}

test('init creates the starter home page, layout and theme from engine templates', async (t) => {
  const root = await emptyProject(t);
  const result = await run(root, 'init');
  assert.equal(result.code, 0, result.stderr);
  for (const [target, source] of [
    ['site/components/HomePage.astro', 'src/components/HomePage.astro'],
    ['site/layouts/Home.astro', 'src/layouts/Home.astro'],
    ['site/theme.css', 'src/styles/theme.css'],
  ]) {
    assert.deepEqual(
      await readFile(path.join(root, target)),
      await readFile(path.join(project, source)),
      target
    );
    assert.match(result.stdout, new RegExp(`^created\\s+${target}$`, 'm'));
  }
});

test('generate creates each documented template by name', async (t) => {
  const root = await emptyProject(t);
  for (const [name, target, source] of [
    ['home', 'site/components/HomePage.astro', 'src/components/HomePage.astro'],
    ['header', 'site/components/Header.astro', 'src/components/Header.astro'],
    ['footer', 'site/components/Footer.astro', 'src/components/Footer.astro'],
    ['post-card', 'site/components/PostCard.astro', 'src/components/PostCard.astro'],
    ['layout', 'site/layouts/Home.astro', 'src/layouts/Home.astro'],
    ['styles', 'site/theme.css', 'src/styles/theme.css'],
  ]) {
    const result = await run(root, 'generate', name);
    assert.equal(result.code, 0, result.stderr);
    assert.match(result.stdout, new RegExp(`^created\\s+${target}$`, 'm'));
    assert.deepEqual(
      await readFile(path.join(root, target)),
      await readFile(path.join(project, source))
    );
  }
  assert.deepEqual((await readdir(path.join(root, 'site/components'))).sort(), [
    'Footer.astro',
    'Header.astro',
    'HomePage.astro',
    'PostCard.astro',
  ]);
});

test('keeps existing files byte for byte and reports them', async (t) => {
  const root = await emptyProject(t);
  const personal = Buffer.from([0xef, 0xbb, 0xbf, 0x3c, 0x70, 0x3e, 0x0d, 0x0a, 0xff, 0x00]);
  await mkdir(path.join(root, 'site/components'), { recursive: true });
  await writeFile(path.join(root, 'site/components/HomePage.astro'), personal);
  const result = await run(root, 'init');
  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(await readFile(path.join(root, 'site/components/HomePage.astro')), personal);
  assert.match(result.stdout, /^exists\s+site\/components\/HomePage\.astro \(kept\)$/m);
  assert.match(result.stdout, /^created\s+site\/layouts\/Home\.astro$/m);
  assert.match(result.stdout, /^created\s+site\/theme\.css$/m);
});

test('running again changes nothing and reports every file as existing', async (t) => {
  const root = await emptyProject(t);
  await run(root, 'init');
  await writeFile(path.join(root, 'site/theme.css'), ':root { --color-primary: red; }\n');
  const before = await snapshot(root);
  const result = await run(root, 'init');
  assert.equal(result.code, 0, result.stderr);
  assert.doesNotMatch(result.stdout, /created/);
  assert.equal(result.stdout.match(/^exists/gm)?.length, 3);
  assert.deepEqual(await snapshot(root), before);
  const generated = await run(root, 'generate', 'home');
  assert.match(generated.stdout, /^exists\s+site\/components\/HomePage\.astro \(kept\)$/m);
  assert.deepEqual(await snapshot(root), before);
});

test('rejects an unknown template with a stable code and the valid names', async (t) => {
  const root = await emptyProject(t);
  const result = await run(root, 'generate', 'home', 'sidebar');
  assert.equal(result.code, 2);
  assert.match(result.stderr, /^UNKNOWN_TEMPLATE: /);
  assert.match(result.stderr, /"sidebar"/);
  assert.match(result.stderr, /home, header, footer, post-card, layout, styles/);
  assert.deepEqual(await readdir(root), []);
});

test('rejects a missing template name or an unknown command', async (t) => {
  const root = await emptyProject(t);
  for (const args of [['generate'], ['init', 'home'], ['--force'], []]) {
    const result = await run(root, ...args);
    assert.equal(result.code, 2, args.join(' '));
    assert.match(result.stderr, /^USAGE: /);
  }
  assert.deepEqual(await readdir(root), []);
});

test('fails with a clear message when a file cannot be written', async (t) => {
  const root = await emptyProject(t);
  await writeFile(path.join(root, 'site'), 'not a directory');
  const result = await run(root, 'generate', 'styles');
  assert.equal(result.code, 1);
  assert.match(result.stderr, /^WRITE_FAILED: could not write site\/theme\.css: /);
  assert.equal(await readFile(path.join(root, 'site'), 'utf8'), 'not a directory');
});

test('exposes the generator only through explicit package scripts', async () => {
  const { scripts } = JSON.parse(await readFile(path.join(project, 'package.json'), 'utf8'));
  assert.equal(scripts['theme:init'], 'node scripts/theme.ts init');
  assert.equal(scripts['theme:generate'], 'node scripts/theme.ts generate');
  for (const [name, command] of Object.entries<string>(scripts)) {
    if (name.startsWith('theme:')) continue;
    assert.doesNotMatch(
      command,
      /scripts\/theme|theme:(init|generate)/,
      `${name} runs the generator`
    );
  }
  const config = await readFile(path.join(project, 'astro.config.mjs'), 'utf8');
  assert.doesNotMatch(config, /scripts\/theme/);
});

test('diff reports which site design files differ from the engine defaults without changing them', async (t) => {
  const root = await emptyProject(t);
  await run(root, 'generate', 'header', 'footer');
  const header = path.join(root, 'site/components/Header.astro');
  await writeFile(header, `${await readFile(header, 'utf8')}<!-- personal -->\n`);
  const before = await snapshot(root);

  const result = await run(root, 'diff');

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /^differs {2}site\/components\/Header\.astro$/m);
  assert.match(result.stdout, /^\+<!-- personal -->$/m);
  assert.match(result.stdout, /^same {5}site\/components\/Footer\.astro$/m);
  assert.doesNotMatch(result.stdout, /PostCard/);
  assert.deepEqual(await snapshot(root), before);
});
